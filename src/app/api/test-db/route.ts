import { NextResponse } from 'next/server'
import { getPayloadInstance } from '@/utils/payloadInstance'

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

    // Try a simple query - count users (this will test the database connection)
    const usersResult = await payload.find({
      collection: 'users',
      limit: 0, // Just get count
      where: {},
    })

    return NextResponse.json({
      success: true,
      connectTimeMs: connectTime,
      database: 'connected',
      schema: 'cms',
      testQuery: 'users count',
      totalUsers: usersResult.totalDocs,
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
