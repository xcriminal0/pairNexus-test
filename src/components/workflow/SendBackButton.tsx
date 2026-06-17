'use client'

import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Pages, ApiError } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  pageId: string
  cookie: string
  // Where to send the page back to.
  to: 'draft' | 'in_review'
  // Current status — used to pick a clear label.
  from: 'in_review' | 'approved'
}

/**
 * Sends a page back one step in the workflow (in_review → draft, or
 * approved → in_review). Distinct from Unpublish, which is destructive
 * and removes the live version.
 */
export function SendBackButton({ pageId, cookie, to, from }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const labels: Record<typeof from, { label: string; confirm: string }> = {
    in_review: {
      label: 'Send back to draft',
      confirm: 'Send this page back to draft? The author will need to re-submit it for review.',
    },
    approved: {
      label: 'Send back to review',
      confirm: 'Send this page back to review? It will need to be re-approved before publishing.',
    },
  }
  const { label, confirm } = labels[from]

  async function onClick() {
    if (!confirm) return
    setBusy(true)
    setErr(null)
    try {
      await Pages.sendBack(cookie, pageId, to)
      router.refresh()
    } catch (e: any) {
      setErr(e instanceof ApiError ? (e.body?.title ?? e.message) : (e?.message ?? 'Send back failed'))
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {err && <span className="text-xs text-destructive">{err}</span>}
      <Button variant="ghost" size="sm" onClick={onClick} disabled={busy} className="text-muted-foreground">
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowLeft className="size-3.5" />}
        {label}
      </Button>
    </div>
  )
}
