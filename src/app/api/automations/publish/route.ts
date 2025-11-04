/**
 * Automation API Endpoint
 * 
 * Endpoint for Supabase cron to trigger scheduled content publishing.
 * Protected by AUTOMATION_SECRET environment variable.
 */

import { NextRequest, NextResponse } from 'next/server'
import { publishAndSend } from '@/automations/publishAndSend'

/**
 * POST /api/automations/publish
 * 
 * Triggers the publish and send automation.
 * Requires AUTOMATION_SECRET in Authorization header or query parameter.
 */
export async function POST(request: NextRequest) {
  try {
    // Authenticate request
    const authHeader = request.headers.get('authorization')
    const authQuery = request.nextUrl.searchParams.get('secret')
    const providedSecret = authHeader?.replace('Bearer ', '') || authQuery

    const expectedSecret = process.env.AUTOMATION_SECRET

    if (!expectedSecret) {
      return NextResponse.json(
        {
          error: 'AUTOMATION_SECRET not configured',
        },
        { status: 500 }
      )
    }

    if (providedSecret !== expectedSecret) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
        },
        { status: 401 }
      )
    }

    // Run automation
    const result = await publishAndSend()

    return NextResponse.json(
      {
        success: result.success,
        processed: result.processed,
        published: result.published,
        failed: result.failed,
        emailSent: result.emailSent,
        emailFailed: result.emailFailed,
        results: result.results,
        timestamp: new Date().toISOString(),
      },
      { status: result.success ? 200 : 207 } // 207 Multi-Status if some failed
    )
  } catch (error) {
    console.error('Error in automation endpoint:', error)

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/automations/publish
 * 
 * Health check endpoint (returns status without running automation)
 */
export async function GET(request: NextRequest) {
  // Authenticate request
  const authQuery = request.nextUrl.searchParams.get('secret')
  const expectedSecret = process.env.AUTOMATION_SECRET

  if (!expectedSecret) {
    return NextResponse.json(
      {
        error: 'AUTOMATION_SECRET not configured',
      },
      { status: 500 }
    )
  }

  if (authQuery !== expectedSecret) {
    return NextResponse.json(
      {
        error: 'Unauthorized',
      },
      { status: 401 }
    )
  }

  return NextResponse.json({
    status: 'ok',
    message: 'Automation endpoint is active',
    timestamp: new Date().toISOString(),
  })
}

