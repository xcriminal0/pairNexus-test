'use client'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Pages } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function ScheduleDialog({ pageId, cookie, onClose }: { pageId: string; cookie: string; onClose: () => void }) {
  const router = useRouter()
  const [iso, setIso] = useState('')
  const [busy, setBusy] = useState(false)
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!iso) return
    setBusy(true)
    try {
      await Pages.schedule(cookie, pageId, new Date(iso).toISOString())
      router.refresh()
      onClose()
    } finally { setBusy(false) }
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0">
        <div className="border-b border-border px-5 py-4">
          <DialogHeader>
            <DialogTitle>Schedule publish</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-muted-foreground">Choose the publish time in your local timezone.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 px-5 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Publish at (your local time)</label>
            <Input type="datetime-local" value={iso} onChange={(e) => setIso(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy}>{busy ? 'Scheduling…' : 'Schedule'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
