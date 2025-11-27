/**
 * Sentry Edge Configuration
 * 
 * Initializes Sentry for edge runtime error tracking in middleware.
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
    
    // Environment
    environment: process.env.NODE_ENV,
    
    // Release tracking
    release: process.env.npm_package_version || '1.0.1',
    
    // Additional options
    beforeSend(event, hint) {
      // You can modify events before they're sent to Sentry
      return event
    },
  })
}

