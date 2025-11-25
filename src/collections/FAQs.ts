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

