import type { CollectionConfig } from 'payload'
import { faqsReadAccess } from '../utils/apiKeyAuth'

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  admin: {
    useAsTitle: 'question',
  },
  access: {
    read: faqsReadAccess,
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
    },
    {
      name: 'answer',
      type: 'richText',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        {
          label: 'General',
          value: 'general',
        },
        {
          label: 'Billing',
          value: 'billing',
        },
        {
          label: 'Technical',
          value: 'technical',
        },
        {
          label: 'Features',
          value: 'features',
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
    },
    {
      name: 'helpful',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'visibleTo',
      type: 'select',
      required: true,
      defaultValue: 'all',
      options: [
        {
          label: 'All',
          value: 'all',
        },
        {
          label: 'Logged In',
          value: 'logged-in',
        },
        {
          label: 'Marketing Only',
          value: 'marketing-only',
        },
      ],
    },
  ],
}

