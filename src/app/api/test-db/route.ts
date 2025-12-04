import { NextResponse } from 'next/server'
import { getPayloadInstance } from '@/utils/payloadInstance'
import { sql } from 'drizzle-orm'

export async function GET() {
  const startTime = Date.now()

  try {
    const connectionString = process.env.DATABASE_URI

    if (!connectionString) {
      return NextResponse.json(
        {
          error: 'DATABASE_URI not set',
          hasUri: false,
        },
        { status: 500 },
      )
    }

    // Log connection details (without password)
    const uriPreview = connectionString.replace(/:[^:@]+@/, ':****@').substring(0, 100)

    console.log('[Test DB] Attempting connection via Payload...', {
      uriPreview,
      port: connectionString.match(/:(\d+)\//)?.[1],
      host: connectionString.match(/@([^:]+):/)?.[1],
      hasPgbouncer: connectionString.includes('pgbouncer=true'),
      isVercel: !!process.env.VERCEL,
    })

    // Use Payload instance to test connection
    const payload = await getPayloadInstance()
    const connectTime = Date.now() - startTime

    // Try a very simple direct database query instead of going through Payload's ORM
    // This avoids the complex join query that's timing out
    const db = payload.db
    // Use Drizzle's tagged template helper to avoid driver-specific SQL APIs
    const simpleQuery = await db.drizzle.execute(
      sql`SELECT 1 as test, NOW() as server_time, current_database() as db_name, current_schema() as schema_name`,
    )

    const row = simpleQuery.rows[0] as {
      test: number
      server_time: Date
      db_name: string
      schema_name: string
    }

    return NextResponse.json({
      success: true,
      connectTimeMs: connectTime,
      queryTimeMs: Date.now() - startTime - connectTime,
      database: row.db_name,
      schema: row.schema_name,
      serverTime: row.server_time,
      testValue: row.test,
      environment: process.env.VERCEL ? 'production' : 'local',
    })
  } catch (error) {
    const errorTime = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    console.error('[Test DB] Connection failed:', {
      error: errorMessage,
      timeMs: errorTime,
      isTimeout: errorMessage.includes('timeout'),
      isConnectionRefused: errorMessage.includes('ECONNREFUSED'),
      isNetworkError: errorMessage.includes('ENOTFOUND') || errorMessage.includes('ETIMEDOUT'),
    })

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        errorType: error instanceof Error ? error.constructor.name : 'Unknown',
        timeMs: errorTime,
        hasUri: !!process.env.DATABASE_URI,
        environment: process.env.VERCEL ? 'production' : 'local',
      },
      { status: 500 },
    )
  }
}
