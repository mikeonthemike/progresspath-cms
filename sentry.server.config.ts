/**
 * Sentry Server Configuration
 * 
 * Initializes Sentry for server-side error tracking in API routes and server components.
 * Covers all API routes including custom routes and Payload's auto-generated routes.
 * Only enabled in production environments.
 */

import * as Sentry from '@sentry/nextjs'

// Only initialize Sentry in production
if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    
    // Set tracesSampleRate to 1.0 to capture 100% of the transactions for performance monitoring
    // Adjust this value in production if needed
    tracesSampleRate: 1.0,
    
    // Set sample rate for profiling
    profilesSampleRate: 1.0,
    
    // Environment
    environment: process.env.NODE_ENV,
    
    // Release tracking
    release: process.env.npm_package_version || '1.0.1',
    
    // Filter out known non-critical errors
    ignoreErrors: [
      // Database connection errors that are handled gracefully
      'ECONNREFUSED',
      'ETIMEDOUT',
    ],
    
    // Additional options
    beforeSend(event, hint) {
      // You can modify events before they're sent to Sentry
      // For example, filter out sensitive information
      return event
    },
  })
}

