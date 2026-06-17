'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pages, ApiError } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

interface Props {
  pageId: string
  title: string
  cookie: string
  /** Render the button as disabled with this tooltip. The button still
   *  shows so the editor understands the action exists but is locked. */
  disabledReason?: string | undefined
}

export function DeletePageButton({ pageId, title, cookie, disabledReason }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const isDisabled = !!disabledReason || busy

  async function onClick() {
    if (disabledReason) return
    if (!confirm(`Delete page "${title}"?\n\nThis cannot be undone. The page and all of its sections will be permanently removed.`)) return
    setBusy(true)
    setErr(null)
    try {
      await Pages.delete(cookie, pageId)
      router.push('/homeedits')
      router.refresh()
    } catch (e: any) {
      setErr(e instanceof ApiError ? (e.body?.title ?? e.message) : (e?.message ?? 'Delete failed'))
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {err && <span className="text-xs text-destructive">{err}</span>}
      <Button
        variant="destructive"
        size="sm"
        onClick={onClick}
        disabled={isDisabled}
        title={disabledReason}
      >
        {busy ? 'Deleting…' : 'Delete page'}
      </Button>
    </div>
  )
}
