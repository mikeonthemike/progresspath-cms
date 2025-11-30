/**
 * AI Service
 *
 * Wrapper around Anthropic Claude API for generating content drafts.
 * Supports different collection types with collection-specific prompts.
 */

import Anthropic from '@anthropic-ai/sdk'
import { createHeadlessEditor } from '@lexical/headless'
import { $generateNodesFromDOM } from '@lexical/html'
import { $getRoot } from 'lexical'
import { HeadingNode, QuoteNode } from '@lexical/rich-text'
import { ListItemNode, ListNode } from '@lexical/list'
import { LinkNode } from '@lexical/link'
import { CodeNode, CodeHighlightNode } from '@lexical/code'
import { JSDOM } from 'jsdom'

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface ContentDraftResult {
  title?: string
  content?: any // Lexical rich text structure
  excerpt?: string
  question?: string // For FAQs
  answer?: any // For FAQs
  subject?: string // For Email
  body?: any // For Email
  metaTitle?: string // For SEO
  metaDescription?: string // For SEO
  tags?: string[] // For Blog
  category?: string // For Help/FAQs
  searchKeywords?: string[] // For Help
  emailType?: string // For Email
}

/**
 * Generate content draft using Anthropic Claude
 *
 * @param title - Source title (e.g., from Linear issue)
 * @param description - Source description (e.g., from Linear issue)
 * @param collectionSlug - Target collection slug (blog, help, faqs, email)
 * @returns Generated content draft mapped to collection fields
 */
export async function generateContentDraft(
  title: string,
  description: string,
  collectionSlug: string,
): Promise<ContentDraftResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not set')
  }

  // Get collection-specific prompt
  const prompt = getPromptForCollection(collectionSlug, title, description)

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    // Extract text content from response
    const content = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block.type === 'text' ? block.text : ''))
      .join('')

    if (!content) {
      throw new Error('No content generated from AI')
    }

    // Parse JSON response
    let result: ContentDraftResult
    try {
      result = JSON.parse(content)
    } catch (parseError) {
      // If JSON parsing fails, try to extract JSON from markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[1])
      } else {
        throw new Error('Failed to parse AI response as JSON')
      }
    }

    // Convert plain text content to Lexical format for rich text fields
    if (result.content && typeof result.content === 'string') {
      result.content = convertToLexicalRichText(result.content)
    }
    if (result.answer && typeof result.answer === 'string') {
      result.answer = convertToLexicalRichText(result.answer)
    }
    if (result.body && typeof result.body === 'string') {
      result.body = convertToLexicalRichText(result.body)
    }

    return result
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      throw new Error(`Anthropic API error: ${error.message}`)
    }
    throw error
  }
}

/**
 * Get collection-specific prompt for AI generation
 */
function getPromptForCollection(
  collectionSlug: string,
  title: string,
  description: string,
): string {
  const baseContext = `You are a content writer for Progresspath, a platform to help primary school children improve their core skills (reading, writing, arithmetic, spelling). Along with this we have a focus on helping parents understand and support their children's development. Write in a warm, informative, and supportive tone that empowers parents.`

  switch (collectionSlug) {
    case 'blog': {
      return `${baseContext}

Generate a blog post draft based on the following information:

Title: ${title}
Description: ${description}

Please generate a complete blog post with the following structure:
- title: A compelling, SEO-friendly blog post title
- excerpt: A 2-3 sentence summary of the post (max 200 characters)
- content: Full blog post content as HTML that can be converted to rich text. Use semantic HTML with proper structure: paragraphs (<p>), headings (<h2>, <h3>), lists (<ul>, <ol>, <li>), emphasis (<strong>, <em>), and links (<a href="...">). Ensure all HTML tags are properly closed and nested. The content should be substantial (600-1200 words).
- metaTitle: SEO meta title (50-60 characters)
- metaDescription: SEO meta description (150-160 characters)
- tags: Array of 3-5 relevant tags for the post

Return your response as JSON in this exact format:
{
  "title": "...",
  "excerpt": "...",
  "content": "<html>...</html>",
  "metaTitle": "...",
  "metaDescription": "...",
  "tags": ["tag1", "tag2", "tag3"]
}`
    }

    case 'help': {
      return `${baseContext}

Generate a help article draft based on the following information:

Title: ${title}
Description: ${description}

Please generate a help article with the following structure:
- title: Clear, descriptive help article title
- content: Full help article content as HTML that can be converted to rich text. Use semantic HTML with proper structure: paragraphs (<p>), headings (<h2>, <h3>), lists (<ul>, <ol>, <li>), code blocks (<code>, <pre>), and links (<a href="...">). Ensure all HTML tags are properly closed and nested. The content should be clear and instructional (400-800 words).
- category: One of: "getting-started", "features", "troubleshooting", "account"
- searchKeywords: Array of 3-5 relevant search keywords

Return your response as JSON in this exact format:
{
  "title": "...",
  "content": "<html>...</html>",
  "category": "getting-started",
  "searchKeywords": ["keyword1", "keyword2", "keyword3"]
}`
    }

    case 'faqs': {
      return `${baseContext}

Generate an FAQ entry based on the following information:

Title: ${title}
Description: ${description}

Please generate an FAQ with the following structure:
- question: A clear, concise question that users might ask
- answer: A helpful answer as HTML that can be converted to rich text. Use semantic HTML with proper structure: paragraphs (<p>), lists (<ul>, <ol>, <li>), emphasis (<strong>, <em>), and links (<a href="...">) if relevant. Ensure all HTML tags are properly closed and nested. Keep the answer concise but informative (100-300 words).
- category: One of: "general", "billing", "technical", "features"

Return your response as JSON in this exact format:
{
  "question": "...",
  "answer": "<html>...</html>",
  "category": "general"
}`
    }

    case 'email': {
      return `${baseContext}

Generate an email draft based on the following information:

Title: ${title}
Description: ${description}

Please generate an email with the following structure:
- subject: Compelling email subject line (50-60 characters)
- body: Email body content as HTML that can be converted to rich text. Use semantic HTML with proper structure: paragraphs (<p>), headings (<h2>, <h3>) if needed, lists (<ul>, <ol>, <li>), emphasis (<strong>, <em>), and links (<a href="...">). Ensure all HTML tags are properly closed and nested. The email should be engaging and action-oriented (200-500 words).
- emailType: One of: "onboarding", "weekly-status"

Return your response as JSON in this exact format:
{
  "subject": "...",
  "body": "<html>...</html>",
  "emailType": "onboarding"
}`
    }

    default:
      throw new Error(`Unsupported collection: ${collectionSlug}`)
  }
}

/**
 * Convert HTML string to Lexical rich text format
 *
 * Uses Lexical's official HTML converter to properly parse HTML and preserve
 * formatting including headings, lists, links, code blocks, and text formatting.
 */
function convertToLexicalRichText(html: string): any {
  // Handle empty or invalid HTML
  if (!html || typeof html !== 'string' || html.trim().length === 0) {
    return createEmptyLexicalState()
  }

  try {
    // Create a headless Lexical editor with nodes that match Payload's default configuration
    const editor = createHeadlessEditor({
      nodes: [
        HeadingNode,
        ListNode,
        ListItemNode,
        QuoteNode,
        LinkNode,
        CodeNode,
        CodeHighlightNode,
      ],
      onError: (error: Error) => {
        console.error('Lexical editor error:', error)
      },
    })

    // Parse HTML string into DOM
    const dom = new JSDOM(html)
    const document = dom.window.document

    // Generate Lexical nodes from DOM
    editor.update(
      () => {
        const root = $getRoot()
        root.clear()

        // Generate nodes from the HTML DOM body (not the full document to avoid wrapper elements)
        const nodes = $generateNodesFromDOM(editor, document.body)

        // Append nodes to the root
        root.append(...nodes)
      },
      { discrete: true },
    )

    // Get the editor state as JSON (this is what Payload expects)
    const editorState = editor.getEditorState()
    const serializedState = editorState.toJSON()

    return serializedState
  } catch (error) {
    console.error('Error converting HTML to Lexical format:', error)
    // Fallback to basic structure if conversion fails
    return createBasicLexicalState(html)
  }
}

/**
 * Create an empty Lexical editor state
 */
function createEmptyLexicalState(): any {
  return {
    root: {
      children: [],
      direction: 'ltr',
      format: '',
      indent: 0,
      type: 'root',
      version: 1,
    },
  }
}

/**
 * Create a basic Lexical state as fallback when HTML parsing fails
 * This preserves the text content even if formatting is lost
 */
function createBasicLexicalState(html: string): any {
  // Strip HTML tags but preserve text content
  // Note: Replace &amp; first to avoid creating new entity patterns (e.g., &amp;nbsp; -> &nbsp;)
  const textContent = html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()

  if (!textContent) {
    return createEmptyLexicalState()
  }

  // Split by line breaks and create paragraphs
  const paragraphs = textContent.split(/\n+/).filter((p) => p.trim().length > 0)

  return {
    root: {
      children: paragraphs.map((text) => ({
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: text.trim(),
            type: 'text',
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        type: 'paragraph',
        version: 1,
      })),
      direction: 'ltr',
      format: '',
      indent: 0,
      type: 'root',
      version: 1,
    },
  }
}
