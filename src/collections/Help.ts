import type { CollectionConfig } from 'payload'
import { apiKeyReadAccess } from '../utils/apiKeyAuth'

export const Help: CollectionConfig = {
  slug: 'help',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: apiKeyReadAccess,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Getting Started',
          value: 'getting-started',
        },
        {
          label: 'Features',
          value: 'features',
        },
        {
          label: 'Troubleshooting',
          value: 'troubleshooting',
        },
        {
          label: 'Account',
          value: 'account',
        },
      ],
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'searchKeywords',
      type: 'array',
      fields: [
        {
          name: 'keyword',
          type: 'text',
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
    },
    {
      name: 'relatedArticles',
      type: 'relationship',
      relationTo: 'help',
      hasMany: true,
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
          label: 'Published',
          value: 'published',
        },
      ],
    },
    {
      name: 'publishDate',
      type: 'date',
      admin: {
        description: 'Scheduled date and time for publishing',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        description: 'Automatically set when content is published',
        readOnly: true,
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

