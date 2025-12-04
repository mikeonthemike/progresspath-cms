/**
 * Email Service
 * 
 * Wrapper around Resend API for sending emails.
 * Handles newsletter emails from Blog collection and transactional emails from Email collection.
 */

import { Resend } from 'resend'

// Lazily instantiate Resend so builds without RESEND_API_KEY do not crash
let resendClient: Resend | null = null

function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    throw new Error('RESEND_API_KEY environment variable is not set')
  }

  if (!resendClient) {
    resendClient = new Resend(apiKey)
  }

  return resendClient
}

export interface NewsletterEmailData {
  subject: string
  body: string // HTML content
  to?: string[] // Optional: if not provided, sends to newsletter list
}

export interface TransactionalEmailData {
  subject: string
  body: string // HTML content
  emailType: string // onboarding, weekly-status, etc.
  to?: string[] // Optional: if not provided, determines from emailType
  recipientFilter?: string // Optional: filter criteria
}

export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send newsletter email from blog post
 * 
 * @param emailData - Newsletter email data (subject, body)
 * @param to - Optional recipient list. If not provided, uses default newsletter list
 * @returns Email sending result
 */
export async function sendNewsletterEmail(
  emailData: NewsletterEmailData,
  to?: string[]
): Promise<EmailResult> {
  try {
    // Default newsletter list from environment or use provided recipients
    const recipients = to || getNewsletterRecipients()

    if (!recipients || recipients.length === 0) {
      throw new Error('No recipients specified for newsletter email')
    }

    // Send email via Resend
    const { data, error } = await getResendClient().emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'newsletter@progresspath.io',
      to: recipients,
      subject: emailData.subject,
      html: emailData.body,
    })

    if (error) {
      return {
        success: false,
        error: error.message || 'Failed to send email',
      }
    }

    return {
      success: true,
      messageId: data?.id,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

/**
 * Get newsletter recipient list from environment or default source
 * 
 * In production, this would typically fetch from a subscriber database.
 * For now, it reads from environment variable or returns empty array.
 */
function getNewsletterRecipients(): string[] {
  const newsletterList = process.env.NEWSLETTER_RECIPIENTS

  if (newsletterList) {
    // Comma-separated list of emails
    return newsletterList.split(',').map((email) => email.trim())
  }

  // Return empty array if no recipients configured
  // In production, this should fetch from subscriber database
  return []
}

/**
 * Convert rich text content to HTML
 * 
 * This is a placeholder - in production, you'd use a proper rich text to HTML converter
 * based on your rich text editor (Lexical in this case).
 * 
 * @param richText - Rich text content from Payload
 * @returns HTML string
 */
export function richTextToHtml(richText: any): string {
  // TODO: Implement proper Lexical rich text to HTML conversion
  // For now, return a placeholder
  if (!richText) {
    return ''
  }

  // Basic conversion - in production, use proper Lexical serializer
  // This is a simplified version
  return JSON.stringify(richText)
}

/**
 * Send transactional email from Email collection
 * 
 * @param emailData - Transactional email data (subject, body, emailType)
 * @param to - Optional recipient list. If not provided, determines from emailType
 * @returns Email sending result
 */
export async function sendTransactionalEmail(
  emailData: TransactionalEmailData,
  to?: string[]
): Promise<EmailResult> {
  try {
    // Determine recipients based on emailType or use provided recipients
    const recipients = to || getTransactionalRecipients(emailData.emailType, emailData.recipientFilter)

    if (!recipients || recipients.length === 0) {
      throw new Error(`No recipients specified for transactional email (type: ${emailData.emailType})`)
    }

    // Determine "from" email based on email type
    const fromEmail = getTransactionalFromEmail(emailData.emailType)

    // Send email via Resend
    const { data, error } = await getResendClient().emails.send({
      from: fromEmail,
      to: recipients,
      subject: emailData.subject,
      html: emailData.body,
    })

    if (error) {
      return {
        success: false,
        error: error.message || 'Failed to send email',
      }
    }

    return {
      success: true,
      messageId: data?.id,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

/**
 * Get transactional email recipients based on email type
 * 
 * In production, this would typically fetch from a user database based on:
 * - emailType (onboarding = new users, weekly-status = active users, etc.)
 * - recipientFilter (additional filtering criteria)
 * 
 * @param emailType - Type of transactional email
 * @param recipientFilter - Optional filter criteria
 * @returns Array of recipient email addresses
 */
function getTransactionalRecipients(
  emailType: string,
  recipientFilter?: string
): string[] {
  // TODO: Implement recipient fetching based on emailType and recipientFilter
  // For now, use environment variable or return empty array
  
  // Check for environment variable specific to email type
  const envKey = `TRANSACTIONAL_EMAIL_RECIPIENTS_${emailType.toUpperCase().replace('-', '_')}`
  const envRecipients = process.env[envKey]
  
  if (envRecipients) {
    return envRecipients.split(',').map((email) => email.trim())
  }

  // Fallback to general transactional email recipients
  const generalRecipients = process.env.TRANSACTIONAL_EMAIL_RECIPIENTS
  if (generalRecipients) {
    return generalRecipients.split(',').map((email) => email.trim())
  }

  // Return empty array if no recipients configured
  // In production, this should:
  // - For onboarding: fetch new users from database
  // - For weekly-status: fetch active users from database
  // - Apply recipientFilter if provided
  return []
}

/**
 * Get "from" email address based on email type
 * 
 * @param emailType - Type of transactional email
 * @returns From email address
 */
function getTransactionalFromEmail(emailType: string): string {
  // Use type-specific from email if available, otherwise use default
  const envKey = `RESEND_FROM_EMAIL_${emailType.toUpperCase().replace('-', '_')}`
  const typeSpecificFrom = process.env[envKey]
  
  if (typeSpecificFrom) {
    return typeSpecificFrom
  }

  // Default transactional email from address
  return process.env.RESEND_FROM_EMAIL_TRANSACTIONAL || process.env.RESEND_FROM_EMAIL || 'noreply@progresspath.io'
}

