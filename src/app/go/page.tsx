import type { Metadata } from 'next'
import { db } from '@/lib/db'
import { isDbConfigured } from '@/lib/db-config'
import GoRedirectClient from './GoRedirectClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Verified Deal Redirect',
  description: 'Routing you safely to your verified Azon Deal offer.',
  referrer: 'origin',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function GoRedirectPage() {
  let targetUrl = ''
  let headline = ''

  if (isDbConfigured()) {
    try {
      const rows = (await db.$queryRawUnsafe(
        'SELECT `key`, `value` FROM setting WHERE `key` IN (?, ?)',
        'bridge_redirect_url',
        'bridge_redirect_title'
      )) as Array<{ key: string; value: string }>

      for (const row of rows) {
        if (row.key === 'bridge_redirect_url') targetUrl = row.value?.trim() || ''
        if (row.key === 'bridge_redirect_title') headline = row.value?.trim() || ''
      }
    } catch (error) {
      console.error('[/go] Failed to load bridge redirect settings:', error)
    }
  }

  return <GoRedirectClient targetUrl={targetUrl} headline={headline} />
}
