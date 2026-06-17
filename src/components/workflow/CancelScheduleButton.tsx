'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pages, ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

interface Props {
  pageId: string
  scheduledFor: string
  cookie: string
}

export function CancelScheduleButton({ pageId, scheduledFor, cookie }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onClick() {
    const when = new Date(scheduledFor).toLocaleString()
    if (!confirm(`Cancel the scheduled publish for ${when}?`)) return
    setBusy(true)
    setErr(null)
    try {
      await Pages.cancelSchedule(cookie, pageId)
      router.refresh()
    } catch (e: any) {
      setErr(e instanceof ApiError ? (e.body?.title ?? e.message) : (e?.message ?? 'Cancel failed'))
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {err && <span className="text-xs text-destructive">{err}</span>}
      <Button variant="outline" size="sm" onClick={onClick} disabled={busy}>
        {busy ? 'Cancelling…' : 'Cancel schedule'}
      </Button>
    </div>
  )
}
