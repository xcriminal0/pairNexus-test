'use client'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { EyeOff, Loader2 } from 'lucide-react'
import { Pages, ApiError } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  pageId: string
  cookie: string
}

/**
 * Unpublishes a live page. The current public-facing pageVersion is
 * demoted (isCurrent = false) so the public route returns 404. The
 * version row is preserved for history / restore. Page status is
 * rolled back to 'draft' so editors can keep working.
 *
 * Destructive: opens a confirmation dialog that spells out exactly
 * what will happen to the public site.
 */
export function UnpublishButton({ pageId, cookie }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onConfirm() {
    setBusy(true)
    setErr(null)
    try {
      await Pages.unpublish(cookie, pageId)
      setOpen(false)
      router.refresh()
    } catch (e: any) {
      setErr(e instanceof ApiError ? (e.body?.title ?? e.message) : (e?.message ?? 'Unpublish failed'))
      setBusy(false)
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <EyeOff className="size-3.5" />
        Unpublish
      </Button>

      <Dialog open={open} onOpenChange={(o) => { if (!o && !busy) { setOpen(false); setErr(null) } }}>
        <DialogContent className="max-w-md gap-0 p-0">
          <div className="border-b border-border px-5 py-4">
            <DialogHeader>
              <DialogTitle>Unpublish this page?</DialogTitle>
              <DialogDescription className="mt-1.5 text-sm">
                The public site at <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">/&lt;slug&gt;</code> will start returning 404 immediately.
                The page returns to <strong>draft</strong> and the version history is kept so you can re-publish later.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="space-y-2 px-5 py-4 text-sm text-muted-foreground">
            <p>This will:</p>
            <ul className="ml-4 list-disc space-y-1">
              <li>Take the page off the public site</li>
              <li>Roll the page status back to <strong>draft</strong></li>
              <li>Preserve all prior published versions (no data is deleted)</li>
            </ul>
          </div>

          {err && (
            <div className="mx-5 rounded-md border border-destructive bg-card px-3 py-2 text-sm text-destructive">
              {err}
            </div>
          )}

          <DialogFooter className="px-5 pb-4 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={busy}>
              Keep published
            </Button>
            <Button variant="destructive" size="sm" onClick={onConfirm} disabled={busy}>
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : <EyeOff className="size-3.5" />}
              {busy ? 'Unpublishing…' : 'Unpublish'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
