/**
 * Payload Instance Singleton
 *
 * Provides a singleton Payload instance to prevent connection pool exhaustion.
 * Reuses the same instance across all API routes instead of creating new ones.
 */

import { getPayload, Payload } from 'payload'
import configPromise from '@payload-config'

let payloadInstance: Payload | null = null
let payloadPromise: Promise<Payload> | null = null

/**
 * Get or initialize Payload instance (singleton pattern)
 *
 * This ensures we reuse the same Payload instance across all API routes,
 * preventing database connection pool exhaustion.
 *
 * Includes retry logic for transient connection errors common in serverless environments.
 *
 * @returns Promise resolving to Payload instance
 */
export async function getPayloadInstance(): Promise<Payload> {
  // If instance already exists, return it
  if (payloadInstance) {
    return payloadInstance
  }

  // If initialization is in progress, wait for it
  if (payloadPromise) {
    return payloadPromise
  }

  // Initialize new instance with retry logic for serverless environments
  payloadPromise = (async () => {
    const maxRetries = 3
    const retryDelay = 1000 // Start with 1 second delay

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const attemptStartTime = Date.now()
      try {
        console.log(`[Payload Init] Attempt ${attempt}/${maxRetries} starting...`)
        const config = await configPromise
        console.log(`[Payload Init] Config loaded, initializing Payload...`)
        payloadInstance = await getPayload({ config })
        const initTime = Date.now() - attemptStartTime
        console.log(`[Payload Init] Successfully initialized in ${initTime}ms`)
        return payloadInstance
      } catch (error) {
        const attemptTime = Date.now() - attemptStartTime
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error(`[Payload Init] Attempt ${attempt} failed after ${attemptTime}ms:`, {
          error: errorMessage,
          errorType: error instanceof Error ? error.constructor.name : 'Unknown',
        })

        const isConnectionError =
          error instanceof Error &&
          (error.message.includes('connection timeout') ||
            error.message.includes('Connection terminated') ||
            error.message.includes('ECONNREFUSED') ||
            error.message.includes('ETIMEDOUT') ||
            error.message.includes('ENOTFOUND') ||
            error.message.includes('timeout exceeded'))

        // If it's a connection error and we have retries left, retry
        if (isConnectionError && attempt < maxRetries) {
          const delay = retryDelay * attempt // Exponential backoff
          console.warn(
            `Payload initialization failed (attempt ${attempt}/${maxRetries}), retrying in ${delay}ms...`,
            error instanceof Error ? error.message : 'Unknown error',
          )
          await new Promise((resolve) => setTimeout(resolve, delay))
          continue
        }

        // Reset promise on final failure so we can retry later
        payloadPromise = null
        throw error
      }
    }

    // This should never be reached, but TypeScript needs it
    throw new Error('Failed to initialize Payload after retries')
  })()

  return payloadPromise
}

/**
 * Reset the Payload instance (useful for testing or error recovery)
 */
export function resetPayloadInstance(): void {
  payloadInstance = null
  payloadPromise = null
}
