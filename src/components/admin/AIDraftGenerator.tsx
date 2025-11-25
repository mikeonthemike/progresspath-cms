/**
 * AI Draft Generator Component
 *
 * Custom Payload admin component for generating content drafts using AI.
 * Works across all collection types (blog, help, faqs, email).
 */

'use client'

import React, { useState } from 'react'
import { useFormFields, useForm } from '@payloadcms/ui'

interface AIDraftGeneratorProps {
  path?: string
  collection?: string
}

export const AIDraftGenerator: React.FC<AIDraftGeneratorProps> = ({
  path = 'aiDraftGenerator',
  collection,
}) => {
  const { dispatchFields } = useForm()
  const generateFromAI = useFormFields(
    ([fields]) => fields?.generateFromAI?.value as boolean | undefined,
  )
  const aiSourceTitle = useFormFields(
    ([fields]) => fields?.aiSourceTitle?.value as string | undefined,
  )
  const aiSourceDescription = useFormFields(
    ([fields]) => fields?.aiSourceDescription?.value as string | undefined,
  )

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedPreview, setGeneratedPreview] = useState<any>(null)

  // Get current collection from form context or window location
  // In Payload admin, the collection is typically in the URL path
  const getCurrentCollection = (): string => {
    if (collection) return collection

    // Try to extract from window location (Payload admin URLs: /admin/collections/{collection})
    if (typeof window !== 'undefined') {
      const match = window.location.pathname.match(/\/admin\/collections\/([^\/]+)/)
      if (match && match[1]) {
        return match[1]
      }
    }

    return 'blog' // Default fallback
  }

  const currentCollection = getCurrentCollection()

  const handleGenerateDraft = async () => {
    if (!aiSourceTitle || !aiSourceDescription) {
      setError('Please provide both title and description')
      return
    }

    setIsGenerating(true)
    setError(null)
    setGeneratedPreview(null)

    try {
      const response = await fetch('/api/ai/generate-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({
          title: aiSourceTitle,
          description: aiSourceDescription,
          collection: currentCollection,
        }),
      })

      // Check if response has content before parsing
      if (!response.ok) {
        // Try to get error message, but handle empty responses
        let errorMessage = `HTTP ${response.status}: ${response.statusText || 'Unknown error'}`
        try {
          const errorText = await response.text()
          if (errorText && errorText.trim().length > 0) {
            const errorData = JSON.parse(errorText)
            errorMessage = errorData.message || errorData.error || errorMessage
          }
        } catch {
          // If response is empty or not JSON, use status text
          // This handles cases where the server crashes before sending a response
        }
        throw new Error(errorMessage)
      }

      // Check if response has content
      const text = await response.text()
      if (!text || text.trim().length === 0) {
        throw new Error(
          'Empty response from server. This may be due to a database connection issue. Please try again or check server logs.',
        )
      }

      // Parse JSON response
      let data
      try {
        data = JSON.parse(text)
      } catch (parseError) {
        throw new Error(
          `Invalid JSON response from server: ${parseError instanceof Error ? parseError.message : 'Unknown error'}. Response: ${text.substring(0, 200)}`,
        )
      }

      if (data.success && data.content) {
        setGeneratedPreview(data.content)

        // Populate form fields based on collection type
        const content = data.content

        // Common fields for most collections
        if (content.title) {
          dispatchFields({
            type: 'UPDATE',
            path: 'title',
            value: content.title,
          })
        }

        if (content.excerpt) {
          dispatchFields({
            type: 'UPDATE',
            path: 'excerpt',
            value: content.excerpt,
          })
        }

        // Collection-specific fields
        switch (currentCollection) {
          case 'blog':
            if (content.content) {
              dispatchFields({
                type: 'UPDATE',
                path: 'content',
                value: content.content,
              })
            }
            if (content.tags && Array.isArray(content.tags)) {
              dispatchFields({
                type: 'UPDATE',
                path: 'tags',
                value: content.tags.map((tag: string) => ({ tag })),
              })
            }
            if (content.metaTitle) {
              dispatchFields({
                type: 'UPDATE',
                path: 'seo.metaTitle',
                value: content.metaTitle,
              })
            }
            if (content.metaDescription) {
              dispatchFields({
                type: 'UPDATE',
                path: 'seo.metaDescription',
                value: content.metaDescription,
              })
            }
            break

          case 'help':
            if (content.content) {
              dispatchFields({
                type: 'UPDATE',
                path: 'content',
                value: content.content,
              })
            }
            if (content.category) {
              dispatchFields({
                type: 'UPDATE',
                path: 'category',
                value: content.category,
              })
            }
            if (content.searchKeywords && Array.isArray(content.searchKeywords)) {
              dispatchFields({
                type: 'UPDATE',
                path: 'searchKeywords',
                value: content.searchKeywords.map((keyword: string) => ({ keyword })),
              })
            }
            break

          case 'faqs':
            if (content.question) {
              dispatchFields({
                type: 'UPDATE',
                path: 'question',
                value: content.question,
              })
            }
            if (content.answer) {
              dispatchFields({
                type: 'UPDATE',
                path: 'answer',
                value: content.answer,
              })
            }
            if (content.category) {
              dispatchFields({
                type: 'UPDATE',
                path: 'category',
                value: content.category,
              })
            }
            break

          case 'email':
            if (content.subject) {
              dispatchFields({
                type: 'UPDATE',
                path: 'subject',
                value: content.subject,
              })
            }
            if (content.body) {
              dispatchFields({
                type: 'UPDATE',
                path: 'body',
                value: content.body,
              })
            }
            if (content.emailType) {
              dispatchFields({
                type: 'UPDATE',
                path: 'emailType',
                value: content.emailType,
              })
            }
            break
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate draft')
      console.error('Error generating draft:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div
      style={{
        marginTop: '1rem',
        padding: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '4px',
        backgroundColor: '#f9f9f9',
      }}
    >
      <div
        style={{
          marginBottom: '1rem',
          fontWeight: 'bold',
          fontSize: '14px',
        }}
      >
        AI Draft Generation
      </div>

      {error && (
        <div
          style={{
            padding: '0.75rem',
            marginBottom: '1rem',
            backgroundColor: '#fee',
            border: '1px solid #fcc',
            borderRadius: '4px',
            color: '#c33',
            fontSize: '14px',
          }}
        >
          {error}
        </div>
      )}

      {generatedPreview && (
        <div
          style={{
            padding: '0.75rem',
            marginBottom: '1rem',
            backgroundColor: '#efe',
            border: '1px solid #cfc',
            borderRadius: '4px',
            color: '#3c3',
            fontSize: '14px',
          }}
        >
          Draft generated successfully! Review the populated fields below.
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '13px', marginBottom: '0.5rem', color: '#666' }}>
          Enter the title and description from your Linear issue (or other source) to generate a
          draft using AI.
        </p>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <button
          onClick={handleGenerateDraft}
          disabled={isGenerating || !aiSourceTitle || !aiSourceDescription}
          style={{
            backgroundColor: '#0070f3',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor:
              isGenerating || !aiSourceTitle || !aiSourceDescription ? 'not-allowed' : 'pointer',
            opacity: isGenerating || !aiSourceTitle || !aiSourceDescription ? 0.5 : 1,
          }}
        >
          {isGenerating ? 'Generating...' : 'Generate Draft'}
        </button>
      </div>

      {generatedPreview && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '13px',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Preview:</div>
          <div style={{ color: '#666' }}>
            {currentCollection === 'blog' && (
              <>
                <div>
                  <strong>Title:</strong> {generatedPreview.title || 'N/A'}
                </div>
                {generatedPreview.excerpt && (
                  <div>
                    <strong>Excerpt:</strong> {generatedPreview.excerpt}
                  </div>
                )}
              </>
            )}
            {currentCollection === 'faqs' && (
              <>
                <div>
                  <strong>Question:</strong> {generatedPreview.question || 'N/A'}
                </div>
              </>
            )}
            {currentCollection === 'email' && (
              <>
                <div>
                  <strong>Subject:</strong> {generatedPreview.subject || 'N/A'}
                </div>
              </>
            )}
            {currentCollection === 'help' && (
              <>
                <div>
                  <strong>Title:</strong> {generatedPreview.title || 'N/A'}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
