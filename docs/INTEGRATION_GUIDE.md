# ProgressPath CMS Integration Guide

Complete guide for integrating the ProgressPath CMS API into your consuming applications (marketing site and user app).

## Overview

The ProgressPath CMS provides a REST API and GraphQL endpoint for accessing content. Both consuming apps (marketing site and user app) will authenticate using API keys and fetch content based on their needs.

### Base Configuration

**CMS Endpoint:** `https://cms.progresspath.io`

**Authentication:** API Key via headers
- `X-API-Key: your-api-key` (recommended)
- Or `Authorization: Bearer your-api-key`

**CORS:** Already configured for:
- `https://www.progresspath.io` (marketing site)
- `https://app.progresspath.io` (user app)

---

## REST API Integration

### Endpoints

All collections are available at: `https://cms.progresspath.io/api/{collection}`

Available collections:
- `/api/help` - Help articles
- `/api/faqs` - FAQs
- `/api/blog` - Blog posts
- `/api/authors` - Author profiles
- `/api/media` - Media files

### API Response Format

```typescript
{
  docs: Array<T>,        // Array of documents
  totalDocs: number,     // Total count
  limit: number,         // Results per page
  totalPages: number,    // Total pages
  page: number,          // Current page
  pagingCounter: number, // Starting position
  hasPrevPage: boolean,
  hasNextPage: boolean,
  prevPage: number | null,
  nextPage: number | null
}
```

### Query Parameters

- `limit` - Results per page (default: 10)
- `page` - Page number (default: 1)
- `sort` - Sort field (e.g., `-createdAt` for descending)
- `where` - JSON query filter
- `depth` - Populate depth for relationships (default: 0)

### Example Query

```bash
GET /api/help?limit=20&page=1&sort=-createdAt&where[category][equals]=getting-started&depth=1
```

---

## React/Next.js Integration Examples

### Setup: Create API Client

Create `lib/cms-client.ts`:

```typescript
const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_API_URL || 'https://cms.progresspath.io/api'
const CMS_API_KEY = process.env.CMS_API_KEY

export class CMSError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: any
  ) {
    super(message)
    this.name = 'CMSError'
  }
}

export async function fetchFromCMS<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const response = await fetch(`${CMS_API_URL}${endpoint}`, {
      ...options,
      headers: {
        'X-API-Key': CMS_API_KEY!,
        'Content-Type': 'application/json',
        ...options.headers,
      },
      next: {
        revalidate: 60, // Revalidate every 60 seconds
        tags: [endpoint.split('?')[0]], // Tag by collection
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new CMSError(
        `CMS API error: ${response.statusText}`,
        response.status,
        errorData
      )
    }

    return response.json()
  } catch (error) {
    if (error instanceof CMSError) throw error
    throw new CMSError('Failed to fetch from CMS', 500, error)
  }
}
```

### TypeScript Types

Create `types/cms.ts`:

```typescript
export interface CMSResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  totalPages: number
  page: number
  hasNextPage: boolean
  hasPrevPage: boolean
  prevPage: number | null
  nextPage: number | null
}

export interface HelpArticle {
  id: number
  title: string
  slug: string
  category: 'getting-started' | 'features' | 'troubleshooting' | 'account'
  content: any // Lexical rich text
  searchKeywords?: Array<{ keyword: string }>
  order?: number
  relatedArticles?: HelpArticle[]
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface FAQ {
  id: number
  question: string
  answer: any // Lexical rich text
  category: 'general' | 'billing' | 'technical' | 'features'
  order?: number
  helpful: number
  visibleTo: 'all' | 'logged-in' | 'marketing-only'
  createdAt: string
  updatedAt: string
}

export interface BlogPost {
  id: number
  title: string
  slug: string
  excerpt?: string
  featuredImage?: Media
  content: any // Lexical rich text
  author?: Author
  tags?: Array<{ tag: string }>
  status: 'draft' | 'published'
  publishedAt?: string
  seo?: {
    metaTitle?: string
    metaDescription?: string
  }
  createdAt: string
  updatedAt: string
}

export interface Author {
  id: number
  name: string
  bio?: string
  avatar?: Media
  createdAt: string
  updatedAt: string
}

export interface Media {
  id: number
  alt: string
  url: string
  filename: string
  mimeType: string
  filesize: number
  width?: number
  height?: number
  createdAt: string
  updatedAt: string
}
```

---

## Marketing Site Integration Examples

### Fetch Help Articles

Create `app/help/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, HelpArticle } from '@/types/cms'

export default async function HelpPage() {
  const data = await fetchFromCMS<CMSResponse<HelpArticle>>(
    '/help?limit=100&sort=order'
  )

  const articlesByCategory = data.docs.reduce((acc, article) => {
    if (!acc[article.category]) acc[article.category] = []
    acc[article.category].push(article)
    return acc
  }, {} as Record<string, HelpArticle[]>)

  return (
    <div>
      <h1>Help Center</h1>
      {Object.entries(articlesByCategory).map(([category, articles]) => (
        <section key={category}>
          <h2>{category.replace('-', ' ')}</h2>
          <ul>
            {articles.map(article => (
              <li key={article.id}>
                <a href={`/help/${article.slug}`}>{article.title}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
```

### Fetch Single Help Article

Create `app/help/[slug]/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, HelpArticle } from '@/types/cms'
import { RichTextRenderer } from '@/components/RichTextRenderer'
import { notFound } from 'next/navigation'

export default async function HelpArticlePage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  const data = await fetchFromCMS<CMSResponse<HelpArticle>>(
    `/help?where[slug][equals]=${params.slug}&depth=1`
  )

  const article = data.docs[0]

  if (!article) {
    notFound()
  }

  return (
    <article>
      <h1>{article.title}</h1>
      <RichTextRenderer content={article.content} />
      
      {article.relatedArticles && article.relatedArticles.length > 0 && (
        <aside>
          <h3>Related Articles</h3>
          <ul>
            {article.relatedArticles.map(related => (
              <li key={related.id}>
                <a href={`/help/${related.slug}`}>{related.title}</a>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  )
}
```

### Fetch FAQs (Marketing Only)

Create `app/faq/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, FAQ } from '@/types/cms'
import { RichTextRenderer } from '@/components/RichTextRenderer'

export default async function FAQPage() {
  // FAQs are automatically filtered by origin (marketing site)
  // Shows 'all' and 'marketing-only' FAQs
  const data = await fetchFromCMS<CMSResponse<FAQ>>(
    '/faqs?limit=100&sort=order'
  )

  const faqsByCategory = data.docs.reduce((acc, faq) => {
    if (!acc[faq.category]) acc[faq.category] = []
    acc[faq.category].push(faq)
    return acc
  }, {} as Record<string, FAQ[]>)

  return (
    <div>
      <h1>Frequently Asked Questions</h1>
      {Object.entries(faqsByCategory).map(([category, faqs]) => (
        <section key={category}>
          <h2>{category}</h2>
          {faqs.map(faq => (
            <details key={faq.id}>
              <summary>{faq.question}</summary>
              <RichTextRenderer content={faq.answer} />
            </details>
          ))}
        </section>
      ))}
    </div>
  )
}
```

### Fetch Blog Posts

Create `app/blog/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, BlogPost } from '@/types/cms'
import Image from 'next/image'
import Link from 'next/link'

export default async function BlogPage({ 
  searchParams 
}: { 
  searchParams: { page?: string } 
}) {
  const page = Number(searchParams.page) || 1
  
  // Only published posts are returned via API
  const data = await fetchFromCMS<CMSResponse<BlogPost>>(
    `/blog?page=${page}&limit=10&sort=-publishedAt&depth=1`
  )

  return (
    <div>
      <h1>Blog</h1>
      <div className="grid">
        {data.docs.map(post => (
          <article key={post.id}>
            {post.featuredImage && (
              <Image 
                src={post.featuredImage.url} 
                alt={post.featuredImage.alt}
                width={post.featuredImage.width || 800}
                height={post.featuredImage.height || 600}
              />
            )}
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            {post.excerpt && <p>{post.excerpt}</p>}
            {post.author && <p>By {post.author.name}</p>}
            {post.publishedAt && (
              <time>{new Date(post.publishedAt).toLocaleDateString()}</time>
            )}
          </article>
        ))}
      </div>
      
      {/* Pagination */}
      <nav>
        {data.hasPrevPage && (
          <Link href={`/blog?page=${data.page - 1}`}>Previous</Link>
        )}
        <span>Page {data.page} of {data.totalPages}</span>
        {data.hasNextPage && (
          <Link href={`/blog?page=${data.page + 1}`}>Next</Link>
        )}
      </nav>
    </div>
  )
}
```

### Fetch Single Blog Post

Create `app/blog/[slug]/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, BlogPost } from '@/types/cms'
import { RichTextRenderer } from '@/components/RichTextRenderer'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const data = await fetchFromCMS<CMSResponse<BlogPost>>(
    `/blog?where[slug][equals]=${params.slug}&depth=1`
  )

  const post = data.docs[0]
  
  if (!post) {
    return {}
  }

  return {
    title: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.featuredImage ? [post.featuredImage.url] : [],
    },
  }
}

export default async function BlogPostPage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  const data = await fetchFromCMS<CMSResponse<BlogPost>>(
    `/blog?where[slug][equals]=${params.slug}&depth=1`
  )

  const post = data.docs[0]

  if (!post) {
    notFound()
  }

  return (
    <article>
      {post.featuredImage && (
        <Image 
          src={post.featuredImage.url} 
          alt={post.featuredImage.alt}
          width={post.featuredImage.width || 1200}
          height={post.featuredImage.height || 630}
          className="featured-image"
        />
      )}
      <h1>{post.title}</h1>
      {post.author && (
        <div className="author">
          {post.author.avatar && (
            <Image 
              src={post.author.avatar.url} 
              alt={post.author.avatar.alt}
              width={48}
              height={48}
            />
          )}
          <div>
            <p>{post.author.name}</p>
            {post.publishedAt && (
              <time>{new Date(post.publishedAt).toLocaleDateString()}</time>
            )}
          </div>
        </div>
      )}
      {post.tags && post.tags.length > 0 && (
        <div className="tags">
          {post.tags.map((tag, index) => (
            <span key={index}>{tag.tag}</span>
          ))}
        </div>
      )}
      <RichTextRenderer content={post.content} />
    </article>
  )
}
```

---

## User App Integration Examples

### Fetch FAQs (Logged-in Users)

Create `app/dashboard/help/page.tsx`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, FAQ } from '@/types/cms'
import { RichTextRenderer } from '@/components/RichTextRenderer'

export default async function DashboardHelpPage() {
  // FAQs are automatically filtered by origin (user app)
  // Shows 'all' and 'logged-in' FAQs
  const data = await fetchFromCMS<CMSResponse<FAQ>>(
    '/faqs?limit=100&sort=order'
  )

  return (
    <div>
      <h1>Frequently Asked Questions</h1>
      {data.docs.map(faq => (
        <details key={faq.id}>
          <summary>{faq.question}</summary>
          <RichTextRenderer content={faq.answer} />
          <button onClick={() => markHelpful(faq.id)}>
            Was this helpful?
          </button>
        </details>
      ))}
    </div>
  )
}
```

### Search Help Articles

Create `app/dashboard/help/search/route.ts`:

```typescript
import { fetchFromCMS } from '@/lib/cms-client'
import { CMSResponse, HelpArticle } from '@/types/cms'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')

  if (!query) {
    return NextResponse.json({ results: [] })
  }

  // Search in title and keywords
  const data = await fetchFromCMS<CMSResponse<HelpArticle>>(
    `/help?where[or][0][title][contains]=${encodeURIComponent(query)}&where[or][1][searchKeywords.keyword][contains]=${encodeURIComponent(query)}&limit=20`
  )

  return NextResponse.json({ results: data.docs })
}
```

### Client-Side Search Component

Create `components/HelpSearch.tsx`:

```typescript
'use client'

import { useState } from 'react'
import { HelpArticle } from '@/types/cms'

export function HelpSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<HelpArticle[]>([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      const response = await fetch(
        `/dashboard/help/search?q=${encodeURIComponent(searchQuery)}`
      )
      const data = await response.json()
      setResults(data.results)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          handleSearch(e.target.value)
        }}
        placeholder="Search help articles..."
      />
      {loading && <p>Searching...</p>}
      {results.length > 0 && (
        <ul>
          {results.map(article => (
            <li key={article.id}>
              <a href={`/dashboard/help/${article.slug}`}>{article.title}</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

---

## Rich Text Rendering

Payload CMS uses Lexical editor. You have two options:

### Option 1: Use Payload's Official Renderer (Recommended)

Install the package:
```bash
pnpm add @payloadcms/richtext-lexical
```

Create `components/RichTextRenderer.tsx`:

```typescript
import { RichText } from '@payloadcms/richtext-lexical/react'

interface RichTextRendererProps {
  content: any
}

export function RichTextRenderer({ content }: RichTextRendererProps) {
  if (!content?.root) return null

  return (
    <div className="prose prose-lg max-w-none">
      <RichText data={content} />
    </div>
  )
}
```

### Option 2: Custom Renderer

Create `components/RichTextRenderer.tsx`:

```typescript
import { SerializedEditorState } from 'lexical'

interface RichTextRendererProps {
  content: SerializedEditorState
}

export function RichTextRenderer({ content }: RichTextRendererProps) {
  if (!content?.root) return null

  return (
    <div className="prose">
      {content.root.children.map((node, index) => (
        <RenderNode key={index} node={node} />
      ))}
    </div>
  )
}

function RenderNode({ node }: { node: any }) {
  switch (node.type) {
    case 'paragraph':
      return <p>{node.children?.map((child: any, i: number) => (
        <RenderNode key={i} node={child} />
      ))}</p>

    case 'heading':
      const Tag = `h${node.tag}` as keyof JSX.IntrinsicElements
      return <Tag>{node.children?.map((child: any, i: number) => (
        <RenderNode key={i} node={child} />
      ))}</Tag>

    case 'text':
      let text = <>{node.text}</>
      if (node.format & 1) text = <strong>{text}</strong>
      if (node.format & 2) text = <em>{text}</em>
      if (node.format & 8) text = <code className="bg-gray-100 px-1 rounded">{text}</code>
      return text

    case 'link':
      return (
        <a 
          href={node.fields?.url} 
          target={node.fields?.newTab ? '_blank' : undefined}
          rel={node.fields?.newTab ? 'noopener noreferrer' : undefined}
          className="text-blue-600 hover:underline"
        >
          {node.children?.map((child: any, i: number) => (
            <RenderNode key={i} node={child} />
          ))}
        </a>
      )

    case 'list':
      const ListTag = node.tag === 'ol' ? 'ol' : 'ul'
      return (
        <ListTag className={node.tag === 'ol' ? 'list-decimal' : 'list-disc'}>
          {node.children?.map((child: any, i: number) => (
            <RenderNode key={i} node={child} />
          ))}
        </ListTag>
      )

    case 'listitem':
      return <li>{node.children?.map((child: any, i: number) => (
        <RenderNode key={i} node={child} />
      ))}</li>

    default:
      return null
  }
}
```

---

## Environment Variables

### Marketing Site (`.env.local`)

```env
NEXT_PUBLIC_CMS_API_URL=https://cms.progresspath.io/api
CMS_API_KEY=your-marketing-api-key
```

### User App (`.env.local`)

```env
NEXT_PUBLIC_CMS_API_URL=https://cms.progresspath.io/api
CMS_API_KEY=your-app-api-key
```

**Important:** 
- `CMS_API_KEY` should be a server-side variable (not prefixed with `NEXT_PUBLIC_`)
- Add `CMS_API_KEY` to your Vercel environment variables
- Never commit API keys to version control

---

## Caching Strategy

### Server-Side Caching (Next.js App Router)

The `fetchFromCMS` function already includes Next.js caching:

```typescript
next: {
  revalidate: 60, // Revalidate every 60 seconds
  tags: [endpoint.split('?')[0]], // Tag by collection
}
```

### On-Demand Revalidation

Create `app/api/revalidate/route.ts`:

```typescript
import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret')
  const collection = request.nextUrl.searchParams.get('collection')

  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Invalid secret' }, { status: 401 })
  }

  if (collection) {
    revalidateTag(`/api/${collection}`)
  } else {
    // Revalidate all CMS tags
    const collections = ['help', 'faqs', 'blog', 'authors', 'media']
    collections.forEach(col => revalidateTag(`/api/${col}`))
  }

  return NextResponse.json({ revalidated: true, collection })
}
```

### Configure Payload Webhooks

In Payload CMS admin panel:
1. Go to Settings → Webhooks
2. Create a new webhook
3. URL: `https://your-site.com/api/revalidate?secret=YOUR_SECRET&collection={collection}`
4. Trigger on: After Change, After Delete
5. Collections: All collections

This will automatically revalidate your cache when content changes.

---

## GraphQL Integration (Alternative)

### GraphQL Endpoint

`https://cms.progresspath.io/api/graphql`

### Setup GraphQL Client

```typescript
// lib/graphql-client.ts
const CMS_GRAPHQL_URL = process.env.NEXT_PUBLIC_CMS_API_URL?.replace('/api', '/api/graphql') || 'https://cms.progresspath.io/api/graphql'
const CMS_API_KEY = process.env.CMS_API_KEY

export async function queryGraphQL<T>(query: string, variables?: Record<string, any>): Promise<T> {
  const response = await fetch(CMS_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': CMS_API_KEY!,
    },
    body: JSON.stringify({ query, variables }),
    next: {
      revalidate: 60,
    },
  })

  if (!response.ok) {
    throw new Error(`GraphQL error: ${response.statusText}`)
  }

  const { data, errors } = await response.json()

  if (errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(errors)}`)
  }

  return data
}
```

### Example GraphQL Query

```typescript
const GET_HELP_ARTICLES = `
  query GetHelpArticles($limit: Int, $sort: String) {
    Help(limit: $limit, sort: $sort) {
      docs {
        id
        title
        slug
        category
        content
        publishedAt
        relatedArticles {
          id
          title
          slug
        }
      }
      totalDocs
      totalPages
    }
  }
`

export async function getHelpArticles() {
  return queryGraphQL<{ Help: CMSResponse<HelpArticle> }>(GET_HELP_ARTICLES, {
    limit: 100,
    sort: 'order',
  })
}
```

### Example GraphQL Mutation (if needed for tracking)

```typescript
const MARK_FAQ_HELPFUL = `
  mutation MarkFAQHelpful($id: Int!) {
    updateFAQs(id: $id, data: { helpful: { increment: 1 } }) {
      id
      helpful
    }
  }
`
```

---

## Access Control Notes

### Blog Posts
- Only posts with `status: 'published'` are returned via API
- Draft posts are only visible in the Payload admin panel

### FAQs
- Visibility is automatically filtered by requesting origin:
  - Marketing site (`www.progresspath.io`): Shows `visibleTo: 'all'` and `'marketing-only'`
  - User app (`app.progresspath.io`): Shows `visibleTo: 'all'` and `'logged-in'`

### Help Articles
- All published articles are accessible to both apps
- Filtering can be done client-side by category if needed

---

## Error Handling

The `fetchFromCMS` function includes error handling, but you should also handle errors in your components:

```typescript
import { CMSError } from '@/lib/cms-client'

export default async function HelpPage() {
  try {
    const data = await fetchFromCMS<CMSResponse<HelpArticle>>('/help')
    // ... render content
  } catch (error) {
    if (error instanceof CMSError) {
      if (error.status === 401) {
        // Handle authentication error
        return <div>API key invalid. Please check configuration.</div>
      }
      if (error.status === 404) {
        // Handle not found
        return <div>Content not found.</div>
      }
    }
    // Generic error
    return <div>Failed to load content. Please try again later.</div>
  }
}
```

---

## Best Practices

1. **Always use server-side rendering** for initial content loads (better SEO and performance)
2. **Use client-side fetching** only for interactive features (search, filtering)
3. **Implement proper error boundaries** around CMS content
4. **Cache aggressively** but allow revalidation when content changes
5. **Handle loading states** gracefully
6. **Validate API keys** are set in production environment
7. **Monitor API usage** to ensure you're not hitting rate limits
8. **Use TypeScript types** for type safety
9. **Test with different API keys** to verify access control works
10. **Set up webhooks** for automatic cache revalidation

---

## Troubleshooting

### 500 Errors
- Check that `CMS_API_KEY` is set in environment variables
- Verify the API key is valid
- Check Vercel function logs for detailed errors

### Empty Results
- Verify collection slug is correct (case-sensitive)
- Check that content is published (for blog posts)
- Verify visibility settings (for FAQs)

### CORS Errors
- Ensure your domain is in the `CORS_ORIGINS` environment variable
- Check that requests are coming from the correct origin

### Slow Responses
- Implement caching (already included in examples)
- Consider using GraphQL for complex queries
- Check database query performance in Payload admin

---

## Support

For CMS issues:
- Check Payload CMS documentation: https://payloadcms.com/docs
- Review API logs in Vercel dashboard
- Contact the CMS administrator
