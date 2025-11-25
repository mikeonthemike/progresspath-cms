import type { CollectionConfig } from 'payload'

export const Email: CollectionConfig = {
  slug: 'email',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    // Admin-only collection - no public API access needed
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        description: 'Email name/identifier for internal reference',
      },
    },
    {
      name: 'emailType',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Onboarding',
          value: 'onboarding',
        },
        {
          label: 'Weekly Status',
          value: 'weekly-status',
        },
        // Additional types can be added here as needed
      ],
      admin: {
        description: 'Type of transactional email',
      },
    },
    {
      name: 'subject',
      type: 'text',
      required: true,
      admin: {
        description: 'Email subject line',
      },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      admin: {
        description: 'Email body content (HTML)',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        {
          label: 'Draft',
          value: 'draft',
        },
        {
          label: 'Scheduled',
          value: 'scheduled',
        },
        {
          label: 'Sent',
          value: 'sent',
        },
      ],
      admin: {
        description: 'Email status in the workflow',
      },
    },
    {
      name: 'scheduledAt',
      type: 'date',
      admin: {
        description: 'Scheduled date and time for sending the email',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        description: 'Automatically set when email is sent',
        readOnly: true,
      },
    },
    {
      name: 'recipientFilter',
      type: 'textarea',
      admin: {
        description:
          'Optional: Filter for recipient segments (future enhancement). For now, leave empty or add notes about target audience.',
      },
    },
    {
      name: 'generateFromAI',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Enable AI draft generation from Linear issue or other source',
      },
    },
    {
      name: 'aiSourceTitle',
      type: 'text',
      admin: {
        description: 'Source title (e.g., from Linear issue)',
        condition: (data) => data.generateFromAI === true,
      },
    },
    {
      name: 'aiSourceDescription',
      type: 'textarea',
      admin: {
        description: 'Source description (e.g., from Linear issue)',
        condition: (data) => data.generateFromAI === true,
      },
    },
    {
      name: 'aiDraftGenerator',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/AIDraftGenerator#AIDraftGenerator',
        },
        condition: (data) => data.generateFromAI === true,
      },
    },
  ],
}

