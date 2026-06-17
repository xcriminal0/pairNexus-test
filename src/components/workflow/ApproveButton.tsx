'use client'

import { Button } from '@/components/ui/button'
import { Pages } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function ApproveButton({ pageId, cookie, role }: { pageId: string; cookie: string; role: 'editor' | 'publisher' }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  if (role !== 'publisher') return null
  async function onClick() {
    setBusy(true)
    try { await Pages.approve(cookie, pageId); router.refresh() } finally { setBusy(false) }
  }
  return (
    <Button variant="secondary" size="sm" onClick={onClick} disabled={busy} className="bg-muted text-foreground hover:bg-accent">
      {busy ? 'Approving…' : 'Approve'}
    </Button>
  )
}
