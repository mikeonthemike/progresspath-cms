import type { CollectionConfig } from 'payload'
import { blogReadAccess } from '../utils/apiKeyAuth'

export const Blog: CollectionConfig = {
  slug: 'blog',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: blogReadAccess,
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
      name: 'excerpt',
      type: 'textarea',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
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
          label: 'Edit',
          value: 'edit',
        },
        {
          label: 'Ready',
          value: 'ready',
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
      name: 'sendEmail',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Send this blog post as a newsletter email when published',
      },
    },
    {
      name: 'emailSubject',
      type: 'text',
      admin: {
        condition: (data) => data.sendEmail === true,
        description: 'Email subject line for newsletter',
      },
    },
    {
      name: 'emailBody',
      type: 'richText',
      admin: {
        condition: (data) => data.sendEmail === true,
        description: 'Email body content (HTML) for newsletter',
      },
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
        },
        {
          name: 'metaDescription',
          type: 'textarea',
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

