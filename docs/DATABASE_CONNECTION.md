# Database Connection Configuration

## Supabase Connection for Serverless (Vercel)

When deploying Payload CMS to serverless environments like Vercel, you **must** use Supabase's **transaction pooler** instead of direct connections.

### Connection String Format

**✅ Correct (Transaction Pooler - for serverless):**
```
postgresql://user:password@host:6543/database?pgbouncer=true&search_path=cms
```

**❌ Incorrect (Direct Connection - will timeout in serverless):**
```
postgresql://user:password@host:5432/database?search_path=cms
```

### Key Differences

| Port | Type | Use Case | Max Connections |
|------|------|----------|----------------|
| 6543 | Transaction Pooler | Serverless (Vercel, Lambda) | High (100+) |
| 5432 | Direct Connection | Traditional servers | Limited (varies by plan) |

### How to Get Your Connection String

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **Database**
3. Under **Connection string**, select **Transaction mode** (not Session mode)
4. Copy the connection string
5. Add `&search_path=cms` to the end if not already present

### Environment Variable

Set in your Vercel environment variables:

```env
DATABASE_URI=postgresql://postgres.xxxxx:password@aws-0-us-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true&search_path=cms
```

### Troubleshooting Connection Timeouts

If you're seeing "Connection terminated due to connection timeout" errors:

1. **Verify port**: Ensure your connection string uses port `6543`, not `5432`
2. **Check pooler mode**: Use `?pgbouncer=true` parameter
3. **Verify schema**: Ensure `?search_path=cms` is included
4. **Check pool size**: For serverless, `DB_POOL_MAX=1` is recommended
5. **Check Supabase dashboard**: Verify your connection pooler is enabled and not at capacity

### Connection Pool Settings

The default configuration in `payload.config.ts` is optimized for serverless:

- `max: 1` - One connection per serverless function instance
- `idleTimeoutMillis: 10000` - Close idle connections after 10 seconds
- `connectionTimeoutMillis: 20000` - 20 second connection timeout

You can override these with environment variables:

```env
DB_POOL_MAX=1  # Adjust if needed (keep low for serverless)
```

### Testing Your Connection

You can test your connection string locally before deploying:

```bash
# Test connection (replace with your connection string)
psql "postgresql://user:pass@host:6543/db?pgbouncer=true&search_path=cms"
```

If this works, your connection string is correct.

