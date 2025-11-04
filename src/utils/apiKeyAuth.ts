import type { Access } from 'payload'

/**
 * Validates API key from request headers
 * API keys should be set in environment variables as comma-separated values
 * or as CMS_API_KEY for a single key
 */
export const validateApiKey = (apiKey: string | null | undefined): boolean => {
  if (!apiKey) {
    return false
  }

  const validKeys = process.env.CMS_API_KEY
    ? process.env.CMS_API_KEY.split(',').map((key) => key.trim())
    : []

  return validKeys.includes(apiKey)
}

/**
 * Access control function that requires API key for read operations
 */
export const apiKeyReadAccess: Access = ({ req }) => {
  // Allow admin users to read without API key
  if (req.user) {
    return true
  }

  // Check for API key in headers
  const apiKey = req.headers.get('x-api-key') || req.headers.get('authorization')?.replace('Bearer ', '')
  
  return validateApiKey(apiKey)
}

/**
 * Access control for Blog collection - only show published posts via API
 */
export const blogReadAccess: Access = ({ req }) => {
  // Admin users can see all posts
  if (req.user) {
    return true
  }

  // API users can only see published posts
  const apiKey = req.headers.get('x-api-key') || req.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!validateApiKey(apiKey)) {
    return false
  }

  // Filter to only show published posts
  return {
    status: {
      equals: 'published',
    },
  }
}

/**
 * Access control for FAQs collection - filter by visibleTo field
 */
export const faqsReadAccess: Access = ({ req }) => {
  // Admin users can see all FAQs
  if (req.user) {
    return true
  }

  // API users need valid API key
  const apiKey = req.headers.get('x-api-key') || req.headers.get('authorization')?.replace('Bearer ', '')
  
  if (!validateApiKey(apiKey)) {
    return false
  }

  // Determine visibility based on origin header (can be enhanced with user context)
  const origin = req.headers.get('origin')
  const isMarketingSite = origin?.includes('www.progresspath.io')
  
  // Filter by visibleTo field
  if (isMarketingSite) {
    return {
      or: [
        { visibleTo: { equals: 'all' } },
        { visibleTo: { equals: 'marketing-only' } },
      ],
    }
  }

  // For app.progresspath.io or other origins
  return {
    or: [
      { visibleTo: { equals: 'all' } },
      { visibleTo: { equals: 'logged-in' } },
    ],
  }
}

