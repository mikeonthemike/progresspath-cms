/**
 * Publish and Send Automation
 * 
 * Queries Payload for scheduled content and:
 * - Publishes content (updates status to 'published')
 * - Sends newsletter emails if enabled
 * 
 * This function is called by Supabase cron job via API endpoint.
 */

import { getPayload, Payload } from 'payload'
import type { Config } from '../payload-types'
import config from '../payload.config'
import { getCollectionConfig, getScheduledCollections } from '../utils/automationConfig'
import {
  sendNewsletterEmail,
  sendTransactionalEmail,
  richTextToHtml,
} from '../utils/emailService'

type CollectionSlug = keyof Config['collections']

export interface PublishResult {
  collection: string
  documentId: string | number
  success: boolean
  error?: string
  emailSent?: boolean
  emailError?: string
}

export interface AutomationResult {
  success: boolean
  processed: number
  published: number
  failed: number
  emailSent: number
  emailFailed: number
  results: PublishResult[]
}

let payloadInstance: Payload | null = null

/**
 * Get or initialize Payload instance
 */
async function getPayloadInstance(): Promise<Payload> {
  if (!payloadInstance) {
    const payloadConfig = await config
    payloadInstance = await getPayload({ config: payloadConfig })
  }
  return payloadInstance
}

/**
 * Publish scheduled content and send emails
 * 
 * @returns Automation result with statistics
 */
export async function publishAndSend(): Promise<AutomationResult> {
  const result: AutomationResult = {
    success: true,
    processed: 0,
    published: 0,
    failed: 0,
    emailSent: 0,
    emailFailed: 0,
    results: [],
  }

  try {
    const payload = await getPayloadInstance()
    const scheduledCollections = getScheduledCollections()
    const now = new Date()

    // Process each collection that supports scheduling
    for (const collectionSlug of scheduledCollections) {
      const collectionConfig = getCollectionConfig(collectionSlug)

      if (!collectionConfig) {
        continue
      }

      // Type assertion for collection slug
      const slug = collectionSlug as CollectionSlug

      // Query for scheduled content with publishDate <= now
      // Build where condition dynamically
      const whereCondition: any = {
        and: [
          {
            [collectionConfig.statusField]: {
              equals: 'scheduled',
            },
          },
          {
            [collectionConfig.publishDateField]: {
              less_than_equal: now.toISOString(),
            },
          },
        ],
      }

      const scheduledDocs = await payload.find({
        collection: slug,
        where: whereCondition,
        limit: 100, // Process up to 100 items per collection per run
      })

      // Process each scheduled document
      for (const doc of scheduledDocs.docs) {
        result.processed++

        const publishResult: PublishResult = {
          collection: collectionSlug,
          documentId: doc.id,
          success: false,
        }

        try {
          // Determine target status based on collection type
          // Email collection uses 'sent', others use 'published'
          const targetStatus = collectionConfig.isTransactional ? 'sent' : 'published'

          // Update status
          const updateData: any = {
            [collectionConfig.statusField]: targetStatus,
          }

          // Set timestamp field (sentAt for Email, publishedAt for others)
          if (collectionConfig.publishedAtField) {
            updateData[collectionConfig.publishedAtField] = now.toISOString()
          }

          await payload.update({
            collection: slug,
            id: doc.id,
            data: updateData,
          })

          publishResult.success = true
          result.published++

          // Send email if collection supports it
          if (
            collectionConfig.supportsEmail &&
            collectionConfig.emailFields
          ) {
            // Type assertion for document with email fields
            const docWithEmail = doc as any

            // For Email collection, all scheduled emails are sent (no sendEmailField check)
            // For Blog collection, check sendEmailField
            const shouldSendEmail =
              collectionConfig.isTransactional ||
              (collectionConfig.emailFields.sendEmailField &&
                docWithEmail[collectionConfig.emailFields.sendEmailField] === true)

            if (shouldSendEmail) {
              try {
                const emailSubject =
                  docWithEmail[collectionConfig.emailFields.subjectField] || ''
                const emailBody = docWithEmail[collectionConfig.emailFields.bodyField]

                if (emailSubject && emailBody) {
                  // Convert rich text to HTML
                  const htmlBody = richTextToHtml(emailBody)

                  // Use transactional email service for Email collection, newsletter for Blog
                  let emailResult
                  if (collectionConfig.isTransactional) {
                    const emailType = docWithEmail.emailType || 'unknown'
                    const recipientFilter = docWithEmail.recipientFilter
                    emailResult = await sendTransactionalEmail({
                      subject: emailSubject,
                      body: htmlBody,
                      emailType,
                      recipientFilter,
                    })
                  } else {
                    emailResult = await sendNewsletterEmail({
                      subject: emailSubject,
                      body: htmlBody,
                    })
                  }

                  if (emailResult.success) {
                    publishResult.emailSent = true
                    result.emailSent++
                  } else {
                    publishResult.emailError = emailResult.error
                    result.emailFailed++
                  }
                }
              } catch (emailError) {
                publishResult.emailError =
                  emailError instanceof Error
                    ? emailError.message
                    : 'Unknown email error'
                result.emailFailed++
              }
            }
          }
        } catch (error) {
          publishResult.error =
            error instanceof Error ? error.message : 'Unknown error'
          result.failed++
          result.success = false
        }

        result.results.push(publishResult)
      }
    }
  } catch (error) {
    result.success = false
    result.failed++
    console.error('Error in publishAndSend automation:', error)
  }

  return result
}

