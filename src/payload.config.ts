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
      // Connection pool configuration optimized for serverless environments
      // For serverless (Vercel/Lambda), each function instance should use minimal connections
      max: parseInt(process.env.DB_POOL_MAX || '2', 10), // Default to 2 for serverless, increase for traditional servers
      idleTimeoutMillis: 20000, // Close idle clients after 20 seconds (shorter for serverless)
      connectionTimeoutMillis: 30000, // Increased to 30 seconds for serverless cold starts
      // Allow pool to create connections immediately on startup
      allowExitOnIdle: false,
      // Note: For schema separation, ensure DATABASE_URI includes ?search_path=cms
      // For Supabase serverless, use transaction pooler (port 6543) with ?pgbouncer=true
      // Example: postgresql://user:pass@host:6543/db?pgbouncer=true&search_path=cms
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
