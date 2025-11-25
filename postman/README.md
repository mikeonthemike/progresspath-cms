# Postman Collection for AI Draft Generation

This Postman collection allows you to test the AI draft generation API endpoint.

## Setup

### 1. Import the Collection

1. Open Postman
2. Click **Import** button
3. Select `ai-draft-generation.postman_collection.json`
4. The collection will appear in your Postman workspace

### 2. Configure Environment Variables

The collection uses the following variables:

- `baseUrl`: The base URL of your CMS (default: `http://localhost:3000`)
  - For local development: `http://localhost:3000`
  - For production: `https://cms.progresspath.io`

- `payloadSessionCookie`: (Optional) Payload admin session cookie for authentication
  - Get this from your browser after logging into the Payload admin panel
  - Open browser DevTools → Application/Storage → Cookies
  - Copy the `payload-token` cookie value
  - This is only needed if authentication is enforced

To set these variables:
1. Click on the collection name
2. Go to the **Variables** tab
3. Update the values as needed

### 3. Set ANTHROPIC_API_KEY

Make sure your `.env` file has the Anthropic API key:

```env
ANTHROPIC_API_KEY=your-anthropic-api-key-here
```

## Endpoints

### Health Check
- **GET** `/api/ai/generate-draft`
- Verifies the endpoint is active
- Returns supported collections list

### Generate Blog Draft
- **POST** `/api/ai/generate-draft`
- Generates a blog post draft
- Requires: `title`, `description`, `collection: "blog"`

### Generate Help Article Draft
- **POST** `/api/ai/generate-draft`
- Generates a help article draft
- Requires: `title`, `description`, `collection: "help"`

### Generate FAQ Draft
- **POST** `/api/ai/generate-draft`
- Generates an FAQ entry draft
- Requires: `title`, `description`, `collection: "faqs"`

### Generate Email Draft
- **POST** `/api/ai/generate-draft`
- Generates an email draft
- Requires: `title`, `description`, `collection: "email"`

## Request Body Format

All POST requests use the following format:

```json
{
  "title": "Your title here",
  "description": "Your description here",
  "collection": "blog|help|faqs|email",
  "documentId": "optional-document-id"  // Optional: if updating existing document
}
```

## Example Responses

### Success Response

```json
{
  "success": true,
  "collection": "blog",
  "content": {
    "title": "Generated Title",
    "excerpt": "Generated excerpt...",
    "content": { /* Lexical rich text structure */ },
    "metaTitle": "SEO meta title",
    "metaDescription": "SEO meta description",
    "tags": ["tag1", "tag2", "tag3"]
  },
  "documentId": null
}
```

### Error Response

```json
{
  "error": "Missing required fields",
  "message": "title, description, and collection are required"
}
```

## Testing Tips

1. **Start with Health Check**: Verify the endpoint is running
2. **Test Each Collection**: Try generating drafts for each collection type
3. **Test Error Cases**: Use the error test requests to verify error handling
4. **Check Console**: Check your server console for any errors during generation
5. **Verify API Key**: If you get "AI service not configured" errors, check your `ANTHROPIC_API_KEY` environment variable

## Troubleshooting

### 401 Unauthorized
- If authentication is required, set the `payloadSessionCookie` variable
- Or ensure your request includes proper authentication headers

### 500 AI service not configured
- Check that `ANTHROPIC_API_KEY` is set in your `.env` file
- Restart your development server after adding the key

### 500 AI generation failed
- Check your Anthropic API key is valid
- Verify you have API credits/quota
- Check server console for detailed error messages

### Content not in expected format
- The response contains Lexical rich text structure
- For blog posts, check `content.content`, `content.tags`, `content.seo`
- For FAQs, check `content.question` and `content.answer`
- For emails, check `content.subject` and `content.body`



