'use client'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, Pages } from '@/lib/api-client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  pageId: string
  initialTitle: string
  initialSlug: string
  cookie: string
  onClose: () => void
}

const SLUG_PATTERN = /^[a-z0-9-]+$/

export function EditPageDialog({ pageId, initialTitle, initialSlug, cookie, onClose }: Props) {
  const router = useRouter()
  const [title, setTitle] = useState(initialTitle)
  const [slug, setSlug] = useState(initialSlug)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    if (!title.trim() || !slug.trim()) {
      setErr('Title and slug are required')
      return
    }
    if (!SLUG_PATTERN.test(slug)) {
      setErr('Slug must be lowercase letters, numbers, and hyphens only')
      return
    }
    setBusy(true)
    try {
      await Pages.update(cookie, pageId, { title: title.trim(), slug: slug.trim() })
      router.refresh()
      onClose()
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 409) {
        setErr('Another page already uses that slug')
      } else {
        setErr(e?.message ?? 'Update failed')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0">
        <div className="border-b border-border px-5 py-4">
          <DialogHeader>
            <DialogTitle>Edit page</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-muted-foreground">Update the page title and URL slug.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 px-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Title</Label>
            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-slug">Slug</Label>
            <Input id="edit-slug" value={slug} onChange={(e) => setSlug(e.target.value)} required pattern="[a-z0-9\-]+" />
            <p className="text-xs text-muted-foreground">Lowercase letters, numbers, and hyphens only.</p>
          </div>
          {err && <p className="rounded-md border border-destructive bg-card px-3 py-2 text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
