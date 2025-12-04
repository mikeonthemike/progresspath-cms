import { NextResponse } from 'next/server';
import { Client } from 'pg';

export async function GET() {
  const startTime = Date.now();
  
  try {
    const connectionString = process.env.DATABASE_URI;
    
    if (!connectionString) {
      return NextResponse.json({ 
        error: 'DATABASE_URI not set',
        hasUri: false,
      }, { status: 500 });
    }

    // Log connection details (without password)
    const uriPreview = connectionString
      .replace(/:[^:@]+@/, ':****@')
      .substring(0, 100);
    
    console.log('[Test DB] Attempting connection...', {
      uriPreview,
      port: connectionString.match(/:(\d+)\//)?.[1],
      host: connectionString.match(/@([^:]+):/)?.[1],
      hasPgbouncer: connectionString.includes('pgbouncer=true'),
      isVercel: !!process.env.VERCEL,
    });

    const client = new Client({
      connectionString,
      ssl: process.env.VERCEL 
        ? { rejectUnauthorized: false, require: true }
        : false,
      connectionTimeoutMillis: 10000, // 10 seconds for test
    });
    
    await client.connect();
    const connectTime = Date.now() - startTime;
    
    const result = await client.query('SELECT NOW(), current_database(), current_schema()');
    await client.end();
    
    return NextResponse.json({ 
      success: true,
      connectTimeMs: connectTime,
      database: result.rows[0].current_database,
      schema: result.rows[0].current_schema,
      serverTime: result.rows[0].now,
      environment: process.env.VERCEL ? 'production' : 'local',
    });
  } catch (error) {
    const errorTime = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    console.error('[Test DB] Connection failed:', {
      error: errorMessage,
      timeMs: errorTime,
      isTimeout: errorMessage.includes('timeout'),
      isConnectionRefused: errorMessage.includes('ECONNREFUSED'),
      isNetworkError: errorMessage.includes('ENOTFOUND') || errorMessage.includes('ETIMEDOUT'),
    });
    
    return NextResponse.json({ 
      success: false,
      error: errorMessage,
      errorType: error instanceof Error ? error.constructor.name : 'Unknown',
      timeMs: errorTime,
      hasUri: !!process.env.DATABASE_URI,
      environment: process.env.VERCEL ? 'production' : 'local',
    }, { status: 500 });
  }
}

