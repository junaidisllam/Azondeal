'use client'

import React, { useEffect, useRef } from 'react'
import Link from 'next/link'

interface GoRedirectClientProps {
  targetUrl: string
  headline?: string
}

function extractAsin(url: string): string {
  const match = url.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})/i)
  return match ? match[1].toUpperCase() : 'GO-BRIDGE'
}

export default function GoRedirectClient({ targetUrl, headline }: GoRedirectClientProps) {
  const trackedRef = useRef(false)
  const hasValidUrl = Boolean(targetUrl && /^https?:\/\//i.test(targetUrl))

  useEffect(() => {
    if (!hasValidUrl) return

    const alreadyTracked = Boolean((window as unknown as { __goRedirectTracked?: boolean }).__goRedirectTracked)
    if (!trackedRef.current && !alreadyTracked) {
      trackedRef.current = true
      fetch('/api/analytics/affiliate-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          asin: extractAsin(targetUrl),
          title: headline || 'Direct Amazon Redirect',
          page: '/go',
          type: 'bridge_redirect',
        }),
      }).catch(() => {
        // Ignore analytics errors so redirect is never blocked
      })
    }

    const redirectTimer = setTimeout(() => {
      window.location.href = targetUrl
    }, 50)

    return () => clearTimeout(redirectTimer)
  }, [hasValidUrl, targetUrl, headline])

  if (!hasValidUrl) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 text-center gap-4">
        <p className="text-base font-medium text-zinc-600">
          No active deal link configured.
        </p>
        <Link
          href="/"
          className="text-sm font-semibold text-primary hover:underline"
        >
          Go to Azon Deal
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 text-center gap-4">
      <div className="w-8 h-8 border-3 border-zinc-200 border-t-primary rounded-full animate-spin" />
      <p className="text-lg font-semibold text-zinc-800 tracking-tight">
        Redirecting you to Amazon...
      </p>
    </div>
  )
}
