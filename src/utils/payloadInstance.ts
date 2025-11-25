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

  // Initialize new instance
  payloadPromise = (async () => {
    try {
      const config = await configPromise
      payloadInstance = await getPayload({ config })
      return payloadInstance
    } catch (error) {
      // Reset promise on error so we can retry
      payloadPromise = null
      throw error
    }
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

