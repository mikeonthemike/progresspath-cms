import { withPayload } from '@payloadcms/next/withPayload'
import { withSentryConfig } from '@sentry/nextjs'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your Next.js config here
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
}

// Wrap with Payload first, then with Sentry
const configWithPayload = withPayload(nextConfig, { devBundleServerPackages: false })

// Wrap with Sentry configuration
export default withSentryConfig(configWithPayload, {
  // Sentry build-time options
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Enable source maps for better error tracking
  widenClientFileUpload: true,
  hideSourceMaps: true,
  disableLogger: true,
  // Delete source maps after upload for security
  sourcemaps: {
    deleteSourcemapsAfterUpload: true,
  },
  // Automatically instrument the application
  automaticVercelMonitors: true,
})
