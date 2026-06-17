'use client'

import { useState } from 'react'
import { Pages, ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

interface Props {
  pageId: string
  cookie: string
}

// Where the public site is served. The admin opens the public site at
// `${NEXT_PUBLIC_PUBLIC_URL}/api/pages/${slug}?previewToken=${token}` to
// see the page exactly as it would render (or the working draft, for an
// approved page where the snapshot is the current content).
const PUBLIC_URL = process.env.NEXT_PUBLIC_PUBLIC_URL

export function PreviewButton({ pageId, cookie }: Props) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onClick() {
    setBusy(true)
    setErr(null)
    try {
      const { slug, token } = await Pages.previewToken(cookie, pageId)
      const url = `${PUBLIC_URL}/api/pages/${encodeURIComponent(slug)}?previewToken=${encodeURIComponent(token)}`
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (e: any) {
      setErr(e instanceof ApiError ? (e.body?.title ?? e.message) : (e?.message ?? 'Preview failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {err && <span className="text-xs text-destructive">{err}</span>}
      <Button variant="ghost" size="sm" onClick={onClick} disabled={busy}>
        {busy ? 'Opening…' : 'Preview ↗'}
      </Button>
    </div>
  )
}
