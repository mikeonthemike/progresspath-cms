/**
 * Sentry Client Configuration
 * 
 * Initializes Sentry for client-side error tracking in the Payload admin UI.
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
    
    // Enable Replay for session replay
    replaysSessionSampleRate: 0.1, // 10% of sessions
    replaysOnErrorSampleRate: 1.0, // 100% of sessions with errors
    
    // Filter out known non-critical errors
    ignoreErrors: [
      // Browser extensions
      'top.GLOBALS',
      'originalCreateNotification',
      'canvas.contentDocument',
      'MyApp_RemoveAllHighlights',
      'atomicFindClose',
      'fb_xd_fragment',
      'bmi_SafeAddOnload',
      'EBCallBackMessageReceived',
      'conduitPage',
    ],
    
    // Filter out known non-critical URLs
    denyUrls: [
      // Browser extensions
      /extensions\//i,
      /^chrome:\/\//i,
      /^chrome-extension:\/\//i,
    ],
    
    // Additional options
    beforeSend(event, hint) {
      // You can modify events before they're sent to Sentry
      return event
    },
  })
}

