'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pages } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

export function SubmitButton({ pageId, cookie }: { pageId: string; cookie: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  async function onClick() {
    setBusy(true)
    try { await Pages.submit(cookie, pageId); router.refresh() } finally { setBusy(false) }
  }
  return (
    <Button variant="secondary" size="sm" onClick={onClick} disabled={busy} className="bg-amber-50 text-amber-800 hover:bg-amber-100">
      {busy ? 'Submitting…' : 'Submit for review'}
    </Button>
  )
}
