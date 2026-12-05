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

function extractAsin(url: string): string {
  const match = url.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})/i)
  return match ? match[1].toUpperCase() : 'GO-BRIDGE'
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

  const hasValidUrl = Boolean(targetUrl && /^https?:\/\//i.test(targetUrl))
  const inlineRedirectScript = hasValidUrl
    ? `(function(){try{window.__goRedirectTracked=true;fetch('/api/analytics/affiliate-click',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({asin:${JSON.stringify(extractAsin(targetUrl))},title:${JSON.stringify(headline || 'Direct Amazon Redirect')},page:'/go',type:'bridge_redirect'})}).catch(function(){});}catch(e){}setTimeout(function(){window.location.href=${JSON.stringify(targetUrl)};},50);})();`
    : ''

  return (
    <>
      {inlineRedirectScript && (
        <script dangerouslySetInnerHTML={{ __html: inlineRedirectScript }} />
      )}
      <GoRedirectClient targetUrl={targetUrl} headline={headline} />
    </>
  )
}
