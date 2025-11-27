/**
 * Next.js Instrumentation Hook
 * 
 * Automatically initializes Sentry for both client and server-side.
 * This ensures Sentry wraps all API routes (including Payload's auto-generated routes)
 * and server components. Client-side Sentry will automatically wrap the Payload admin UI.
 */

export async function register() {
  // Only initialize in production
  if (process.env.NODE_ENV === 'production') {
    // Server-side initialization
    if (process.env.NEXT_RUNTIME === 'nodejs') {
      await import('../sentry.server.config')
    }
    
    // Edge runtime initialization (middleware)
    if (process.env.NEXT_RUNTIME === 'edge') {
      await import('../sentry.edge.config')
    }
  }
}

