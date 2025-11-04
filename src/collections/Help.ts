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
      name: 'publishedAt',
      type: 'date',
    },
  ],
}

