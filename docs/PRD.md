# Progresspath Content Automation System

This repo powers the automated content production system for progresspath.io.

It uses:
- Payload CMS for content authoring and storage
- Resend for emails
- Supabase for scheduling and automation
- Next.js for front-end rendering (handled in another repo)

## Content Workflow

### Blog Posts

1. Draft content in Payload
2. Move through stages:
   Draft → Edit → Ready → Scheduled → Published
3. Set `publishDate` + toggle `sendEmail` if newsletter
4. When status is set to "Scheduled", Supabase cron will:
   - Check for items with `publishDate <= now`
   - Update status to "Published" and set `publishedAt`
   - Send newsletter email via Resend (if `sendEmail: true`)

### Help Articles

1. Draft content in Payload
2. Move through stages:
   Draft → Scheduled → Published
3. Set `publishDate` when scheduling
4. Automation publishes automatically when `publishDate` is reached

### Transactional Emails

1. Create email in Email collection
2. Select `emailType` (onboarding, weekly-status, etc.)
3. Set `subject` and `body` content
4. Move through stages:
   Draft → Scheduled → Sent
5. Set `scheduledAt` when ready to send
6. Automation sends email automatically when `scheduledAt` is reached
7. Status updates to "Sent" and `sentAt` is set

## Collections

### Blog Collection (`src/collections/Blog.ts`)

Blog posts with full publishing workflow and newsletter email support:

| Field          | Purpose |
|----------------|--------|
| title          | Headline |
| slug           | URL |
| content        | Blog body (richText) |
| status         | Draft / Edit / Ready / Scheduled / Published |
| publishDate    | Scheduled time |
| publishedAt    | Auto-set when published |
| sendEmail      | Boolean - send as newsletter when published |
| emailSubject   | Email subject (conditional on sendEmail) |
| emailBody      | Email HTML (richText, conditional on sendEmail) |

### Help Collection (`src/collections/Help.ts`)

Help articles with simplified publishing workflow:

| Field          | Purpose |
|----------------|--------|
| title          | Article title |
| slug           | URL |
| content        | Article body (richText) |
| status         | Draft / Scheduled / Published |
| publishDate    | Scheduled time |
| publishedAt    | Auto-set when published |

### Email Collection (`src/collections/Email.ts`)

Transactional emails for automated sequences (onboarding, weekly status, etc.) - separate from newsletter emails which are handled by the Blog collection.

| Field          | Purpose |
|----------------|--------|
| title          | Email name/identifier |
| emailType      | Type: onboarding \| weekly-status \| [other types] |
| subject        | Email subject line |
| body           | Email content (richText) |
| status         | Draft / Scheduled / Sent |
| scheduledAt    | When to send the email |
| sentAt         | Auto-set when email is sent |
| recipientFilter| Optional: Filter for recipient segments (future enhancement) |

**Purpose**: This collection handles transactional and automated emails that are not tied to blog content. Examples include:
- User onboarding sequences
- Weekly status updates
- Automated notifications
- Other transactional emails

**Note**: Newsletter emails are handled through the Blog collection when `sendEmail: true` is set on a blog post.

## Automations

### Implementation

The automation system is located in `src/automations/publishAndSend.ts` and called via API endpoint at `/api/automations/publish`.

### Setup Instructions

#### 1. Environment Variables

Add these to your `.env` file:

```env
# Resend API Key
RESEND_API_KEY=re_xxxxxxxxxxxxx

# Resend From Email
RESEND_FROM_EMAIL=newsletter@progresspath.io

# Newsletter Recipients (comma-separated, or fetch from database)
NEWSLETTER_RECIPIENTS=user1@example.com,user2@example.com

# Automation Secret (for Supabase cron authentication)
AUTOMATION_SECRET=your-secret-key-here
```

#### 2. Supabase Cron Configuration

Create a Supabase Edge Function or cron job that calls the automation endpoint:

**Option A: Supabase Cron (pg_cron)**

```sql
-- Create a function that calls the automation endpoint
CREATE OR REPLACE FUNCTION publish_scheduled_content()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://cms.progresspath.io/api/automations/publish',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.automation_secret')
    ),
    body := '{}'::jsonb
  );
END;
$$;

-- Schedule to run every 5 minutes
SELECT cron.schedule(
  'publish-scheduled-content',
  '*/5 * * * *',
  'SELECT publish_scheduled_content();'
);
```

**Option B: Supabase Edge Function**

Create `supabase/functions/publish-content/index.ts`:

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

serve(async (req) => {
  const automationSecret = Deno.env.get('AUTOMATION_SECRET')
  const cmsUrl = Deno.env.get('CMS_URL') || 'https://cms.progresspath.io'

  const response = await fetch(`${cmsUrl}/api/automations/publish`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${automationSecret}`,
      'Content-Type': 'application/json',
    },
  })

  return new Response(JSON.stringify(await response.json()), {
    headers: { 'Content-Type': 'application/json' },
  })
})
```

Then schedule it with Supabase cron:

```sql
SELECT cron.schedule(
  'publish-content-cron',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/publish-content',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

#### 3. Testing the Automation

Test the endpoint manually:

```bash
curl -X POST https://cms.progresspath.io/api/automations/publish \
  -H "Authorization: Bearer your-automation-secret" \
  -H "Content-Type: application/json"
```

Or use the GET endpoint for health check:

```bash
curl https://cms.progresspath.io/api/automations/publish?secret=your-automation-secret
```

#### 4. Monitoring

The automation endpoint returns detailed results:

```json
{
  "success": true,
  "processed": 2,
  "published": 2,
  "failed": 0,
  "emailSent": 1,
  "emailFailed": 0,
  "results": [
    {
      "collection": "blog",
      "documentId": 123,
      "success": true,
      "emailSent": true
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```



## Roadmap

- AI-assisted draft generation in Payload
- Auto-social posts (IG/FB)
- Child behavior micro-learning sequences
- Parent onboarding journeys

## Design
                ┌─────────────────────────┐
                │       Notion            │
                │ Editorial Planning      │
                └───────────┬─────────────┘
                            │ (optional sync)
                            ▼
          ┌───────────────────────────────┐
          │         Payload CMS           │
          │ Admin UI + Content Database   │
          │                               │
          │ Fields:                       │
          │ - Title / Body                │
 User →   │ - Status (Draft/Edit/Ready/   │
 Payload  │   Scheduled/Published)        │
 Editor   │ - PublishDate                 │
          │ - SendEmail? true/false       │
          │                               │
          └──────┬────────────────────────┘
                 │ Webhooks / API
                 ▼
        ┌──────────────────────┐
        │     Supabase         │
        │ Postgres + Cron      │
        │ Edge/Serverless Fn   │
        │ Schedules + Triggers │
        └─────┬───────────────┘
              │ triggers publish
              ▼
    ┌───────────────────┐
    │ Resend            │
    │ Email Delivery    │
    │ Templates & Logs  │
    └──────┬────────────┘
           │ email sends
           ▼
    ┌───────────────────┐
    │ Subscriber Inbox  │
    └───────────────────┘


Front-end Website (Next.js) — pulls published content from Payload
