'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Media } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

export function MediaDeleteButton({ id, cookie }: { id: string; cookie: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  async function onClick() {
    if (!confirm('Delete this asset?')) return
    setBusy(true)
    try { await Media.delete(cookie, id); router.refresh() } finally { setBusy(false) }
  }
  return (
    <Button type="button" variant="destructive" size="sm" onClick={onClick} disabled={busy} className="h-7 text-xs">
      Delete
    </Button>
  )
}
