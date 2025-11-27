# ProgressPath CMS

Headless CMS for ProgressPath built with Payload CMS, deployed on Vercel, using Supabase PostgreSQL and Cloudflare R2 for media storage.

**Deployment:** `cms.progresspath.io`  
**Consuming Apps:** 
- Marketing site (`www.progresspath.io`)
- User app (`app.progresspath.io`)

## Overview

This CMS manages three main content types:
- **Help Articles** - Documentation and help content for users
- **FAQs** - Frequently asked questions with visibility controls
- **Blog Posts** - Blog articles with SEO metadata and publishing workflow

## Collections

### Help
Help articles with the following fields:
- `title` (text, required)
- `slug` (text, unique, required)
- `category` (select: getting-started, features, troubleshooting, account)
- `content` (richText, required)
- `searchKeywords` (array of text)
- `order` (number)
- `relatedArticles` (relationship to other help articles)
- `publishedAt` (date)

### FAQs
Frequently asked questions with visibility controls:
- `question` (text, required)
- `answer` (richText, required)
- `category` (select: general, billing, technical, features)
- `order` (number)
- `helpful` (number, default: 0) - for tracking user feedback
- `visibleTo` (select: all, logged-in, marketing-only)

### Blog
Blog posts with full publishing workflow:
- `title` (text, required)
- `slug` (text, unique, required)
- `excerpt` (textarea)
- `featuredImage` (upload, relation to media)
- `content` (richText, required)
- `author` (relationship to authors)
- `tags` (array of text)
- `status` (select: draft, published)
- `publishedAt` (date)
- `seo` (group):
  - `metaTitle` (text)
  - `metaDescription` (textarea)

### Authors
Author profiles for blog posts:
- `name` (text, required)
- `bio` (textarea)
- `avatar` (upload, relation to media)

### Media
Media uploads stored in Cloudflare R2:
- `alt` (text, required)

## Quick Start

### Prerequisites
- Node.js 18.20.2+ or 20.9.0+
- pnpm 9+ or 10+
- Supabase PostgreSQL database with `cms` schema created
- Cloudflare R2 bucket configured

### Local Development

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd progresspath-cms
   pnpm install
   ```

2. **Environment Variables**
   Create a `.env` file in the root directory with the following variables:
   ```env
   # Database
   # IMPORTANT: Use different connection strings for local vs production
   # 
   # LOCAL DEVELOPMENT: Use direct connection (port 5432)
   # Get this from Supabase Dashboard → Settings → Database → Connection string → Direct connection
   DATABASE_URI=postgresql://postgres.xxx:password@db.xxx.supabase.co:5432/postgres?search_path=cms
   #
   # PRODUCTION (Vercel): Use transaction pooler (port 6543)
   # Get this from Supabase Dashboard → Settings → Database → Connection string → Transaction mode
   # Set this in Vercel environment variables, NOT in .env file
   # DATABASE_URI=postgresql://postgres.xxx:password@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true&search_path=cms
   
   # Optional: Database connection pool settings (defaults shown)
   # DB_POOL_MAX=10  # Local development (default: 10)
   # DB_POOL_MAX=1   # Production/Vercel (default: 1)
   
   # See docs/DATABASE_CONNECTION.md for detailed connection configuration guide
   
   # Payload CMS
   PAYLOAD_SECRET=your-payload-secret-here
   
   # API Authentication
   CMS_API_KEY=your-api-key-1,your-api-key-2
   
   # CORS Configuration
   CORS_ORIGINS=https://www.progresspath.io,https://app.progresspath.io
   
   # Cloudflare R2 Storage
   CLOUDFLARE_R2_BUCKET=your-bucket-name
   CLOUDFLARE_R2_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
   CLOUDFLARE_R2_ACCESS_KEY_ID=your-access-key-id
   CLOUDFLARE_R2_SECRET_ACCESS_KEY=your-secret-access-key
   
   # Sentry Error Tracking (Production only)
   # SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
   # SENTRY_ORG=your-org-slug
   # SENTRY_PROJECT=your-project-slug
   ```

3. **Database Setup**
   Ensure the `cms` schema exists in your Supabase database:
   ```sql
   CREATE SCHEMA IF NOT EXISTS cms;
   ```
   
   **Important:** The CMS collections will use the `cms` schema, while authentication tables (users, sessions) will remain in the default `public` schema to avoid conflicts with the main app's auth system.

4. **Start Development Server**
   ```bash
   pnpm dev
   ```

5. **Access Admin Panel**
   Open `http://localhost:3000/admin` and create your first admin user.

6. **Generate TypeScript Types**
   ```bash
   pnpm generate:types
   ```

## Secrets Management

### Environment Variables
All sensitive configuration is managed through environment variables. **Never commit secrets to version control.**

### Best Practices

1. **Local Development**
   - Use a `.env` file (already in `.gitignore`)
   - Never commit `.env` files
   - Use different credentials for local vs production

2. **Vercel Deployment**
   - Set environment variables in Vercel Dashboard → Project Settings → Environment Variables
   - Configure separate variables for Production, Preview, and Development
   - Use Vercel's secret management features for sensitive values

3. **API Keys**
   - Generate strong, unique API keys for each consuming application
   - Store multiple API keys as comma-separated values in `CMS_API_KEY`
   - Rotate keys periodically
   - Revoke compromised keys immediately

4. **Database Credentials**
   - Use Supabase connection pooling for production
   - Ensure the connection string includes `?search_path=cms` parameter
   - Use read-only credentials for consuming applications if possible

5. **Cloudflare R2**
   - Create separate API tokens for different environments
   - Use least-privilege access: only grant necessary permissions
   - Store credentials securely in Vercel environment variables

6. **Sentry Error Tracking**
   - Sentry is only enabled in production environments (`NODE_ENV === 'production'`)
   - Configure `SENTRY_DSN` in Vercel environment variables for production
   - Optional: Set `SENTRY_ORG` and `SENTRY_PROJECT` for source map uploads
   - Tracks errors in Payload admin UI, API routes, and middleware

### Environment Variable Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URI` | Yes | PostgreSQL connection string with `?search_path=cms` |
| `PAYLOAD_SECRET` | Yes | Secret key for Payload CMS encryption (32+ characters) |
| `CMS_API_KEY` | Yes | Comma-separated list of API keys for consuming apps |
| `CORS_ORIGINS` | No | Comma-separated allowed origins (defaults to ProgressPath domains) |
| `CLOUDFLARE_R2_BUCKET` | Yes | R2 bucket name for media storage |
| `CLOUDFLARE_R2_ENDPOINT` | Yes | R2 endpoint URL |
| `CLOUDFLARE_R2_ACCESS_KEY_ID` | Yes | R2 access key ID |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | Yes | R2 secret access key |
| `SENTRY_DSN` | No | Sentry DSN for error tracking (production only) |
| `SENTRY_ORG` | No | Sentry organization slug (for source maps) |
| `SENTRY_PROJECT` | No | Sentry project slug (for source maps) |

## API Access

### Authentication
API requests require authentication via one of two methods:

1. **API Key Header** (recommended)
   ```bash
   curl -H "X-API-Key: your-api-key" https://cms.progresspath.io/api/help
   ```

2. **Authorization Bearer Token**
   ```bash
   curl -H "Authorization: Bearer your-api-key" https://cms.progresspath.io/api/help
   ```

### CORS
API endpoints are protected by CORS and only accept requests from:
- `https://www.progresspath.io`
- `https://app.progresspath.io`

Additional origins can be configured via the `CORS_ORIGINS` environment variable.

### Access Control

- **Admin Users**: Full access to all collections via admin panel
- **API Users**: Read-only access to published content with valid API key
- **Blog Posts**: Only published posts (`status: published`) are returned via API
- **FAQs**: Filtered by `visibleTo` field based on requesting origin

## Deployment

### Vercel

1. **Connect Repository**
   - Push code to your Git repository
   - Connect repository to Vercel

2. **Configure Environment Variables**
   - Add all required environment variables in Vercel Dashboard
   - Set different values for Production, Preview, and Development

3. **Domain Configuration**
   - Configure custom domain: `cms.progresspath.io`
   - SSL certificate will be automatically provisioned

4. **Deploy**
   - Push to main branch triggers production deployment
   - Preview deployments created for pull requests

### Database Migrations
Payload CMS handles database migrations automatically on first run. Ensure your Supabase database has the `cms` schema created before deployment.

## Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm generate:types` - Generate TypeScript types for collections
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests

## Architecture

### Database Schema Separation
- **CMS Schema (`cms`)**: All content collections (help, faqs, blog, authors, media)
- **Public Schema**: Authentication tables (users, sessions) shared with main app

This separation allows the CMS to operate independently while sharing the database infrastructure with the main ProgressPath application.

### Storage
Media uploads are stored in Cloudflare R2 for cost-effective, scalable storage. All media files are served via Cloudflare's CDN.

## Support

For issues or questions, refer to:
- [Payload CMS Documentation](https://payloadcms.com/docs)
- [Payload Discord](https://discord.gg/payload)
