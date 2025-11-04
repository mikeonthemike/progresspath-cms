/**
 * Automation Configuration
 * 
 * Defines which collections support scheduled publishing and maps
 * their field names for status and publishDate fields.
 */

export interface CollectionAutomationConfig {
  slug: string
  statusField: string
  publishDateField: string
  publishedAtField?: string
  supportsEmail?: boolean
  emailFields?: {
    sendEmailField?: string // Optional - for Email collection, all scheduled emails are sent
    subjectField: string
    bodyField: string
  }
  isTransactional?: boolean // true for Email collection, false/undefined for newsletter emails
}

/**
 * Configuration for collections that support scheduled publishing
 */
export const automationConfig: CollectionAutomationConfig[] = [
  {
    slug: 'blog',
    statusField: 'status',
    publishDateField: 'publishDate',
    publishedAtField: 'publishedAt',
    supportsEmail: true,
    emailFields: {
      sendEmailField: 'sendEmail',
      subjectField: 'emailSubject',
      bodyField: 'emailBody',
    },
  },
  {
    slug: 'help',
    statusField: 'status',
    publishDateField: 'publishDate',
    publishedAtField: 'publishedAt',
    supportsEmail: false,
  },
  {
    slug: 'email',
    statusField: 'status',
    publishDateField: 'scheduledAt',
    publishedAtField: 'sentAt',
    supportsEmail: true,
    isTransactional: true,
    emailFields: {
      // No sendEmailField - all scheduled emails are sent
      subjectField: 'subject',
      bodyField: 'body',
    },
  },
]

/**
 * Get automation config for a specific collection
 */
export function getCollectionConfig(
  collectionSlug: string
): CollectionAutomationConfig | undefined {
  return automationConfig.find((config) => config.slug === collectionSlug)
}

/**
 * Get all collections that support scheduling
 */
export function getScheduledCollections(): string[] {
  return automationConfig.map((config) => config.slug)
}

