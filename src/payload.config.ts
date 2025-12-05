import { postgresAdapter } from '@payloadcms/db-postgres'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Authors } from './collections/Authors'
import { Help } from './collections/Help'
import { FAQs } from './collections/FAQs'
import { Blog } from './collections/Blog'
import { Email } from './collections/Email'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Debug logging for production database connection
if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
  const dbUri = process.env.DATABASE_URI || ''
  console.log('[DB Config Debug]', {
    hasUri: !!dbUri,
    uriLength: dbUri.length,
    port: dbUri.match(/:(\d+)\//)?.[1],
    host: dbUri.match(/@([^:]+):/)?.[1],
    hasPgbouncer: dbUri.includes('pgbouncer=true'),
    hasSearchPath: dbUri.includes('search_path=cms'),
    startsWithPostgres: dbUri.startsWith('postgresql://'),
    // Log first 50 chars for verification (without exposing password)
    uriPreview: dbUri.substring(0, 50) + '...',
  })
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Authors, Help, FAQs, Blog, Email],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
      // Connection pool configuration
      // For local development: Use direct connection (port 5432), max can be higher
      // For serverless (Vercel): Use transaction pooler (port 6543), max should be 1
      max: parseInt(
        process.env.DB_POOL_MAX ||
          (process.env.VERCEL || process.env.NODE_ENV === 'production' ? '2' : '10'),
        10,
      ),
      // For serverless: Keep connections alive longer to avoid reconnection overhead
      // Increase idle timeout to prevent premature connection closure by Supabase pooler
      idleTimeoutMillis:
        process.env.VERCEL || process.env.NODE_ENV === 'production'
          ? 30000 // 30 seconds for production (prevents premature closure)
          : 10000, // 10 seconds for local
      connectionTimeoutMillis:
        process.env.VERCEL || process.env.NODE_ENV === 'production' ? 120000 : 30000, // 2 minutes for serverless (allows time for pool reconnection)
      // Keep at least 1 connection alive in the pool for serverless (helps with connection acquisition)
      min: process.env.VERCEL || process.env.NODE_ENV === 'production' ? 1 : 2,
      // Allow pool to create connections immediately on startup
      allowExitOnIdle: false,
      // SSL configuration for Supabase
      // Production/Vercel requires SSL, local development may not
      ssl:
        process.env.VERCEL || process.env.NODE_ENV === 'production'
          ? { rejectUnauthorized: false }
          : false,
      // Note: keepAlive is handled via connection string parameters, not pool config
      // Add to DATABASE_URI: &keepalives=1&keepalives_idle=30&keepalives_interval=10&keepalives_count=3
      // Note: For schema separation, ensure DATABASE_URI includes ?search_path=cms
      // LOCAL: Use direct connection (port 5432)
      //   Example: postgresql://user:pass@db.xxx.supabase.co:5432/postgres?search_path=cms
      // PRODUCTION: Use transaction pooler (port 6543) with ?pgbouncer=true
      //   Example: postgresql://user:pass@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true&search_path=cms
      // TCP keep-alive is handled automatically by the underlying pg library
    },
    schemaName: 'cms',
  }),
  sharp,
  plugins: [
    payloadCloudPlugin(),
    s3Storage({
      collections: {
        media: {
          prefix: 'media',
        },
      },
      bucket: process.env.CLOUDFLARE_R2_BUCKET || '',
      config: {
        endpoint: process.env.CLOUDFLARE_R2_ENDPOINT || '',
        credentials: {
          accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || '',
        },
        region: 'auto',
        forcePathStyle: true,
      },
    }),
  ],
})
