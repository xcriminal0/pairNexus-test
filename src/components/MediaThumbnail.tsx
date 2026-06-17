'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Media } from '@/lib/api-client'
import { isSeedPlaceholder } from '@/lib/image-src'
import type { MediaAssetDto } from '@/lib/types'

export function MediaThumbnail({ asset, cookie }: { asset: MediaAssetDto; cookie: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  if (isSeedPlaceholder(asset.publicId)) {
    return (
      <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">no preview</div>
    )
  }

  async function onDelete() {
    if (!confirm('Delete this asset?')) return
    setBusy(true)
    setErr(null)
    try {
      await Media.delete(cookie, asset._id)
      setOpen(false)
      router.refresh()
    } catch (e: any) {
      setErr(e?.message ?? 'Delete failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-haspopup="dialog"
        aria-label={asset.alt || asset.publicId}
        onClick={() => setOpen(true)}
        className="relative h-12 w-16 overflow-hidden rounded-md border bg-muted p-0 cursor-zoom-in"
      >
        <Image src={asset.publicId} alt={asset.alt} fill className="object-cover" />
      </Button>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{asset.alt || asset.publicId}</DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-center bg-muted rounded-md p-2">
          {asset.mimeType.startsWith('video/') ? (
            <video src={asset.publicId} controls className="max-h-[70vh] max-w-full" />
          ) : (
            <Image src={asset.publicId} alt={asset.alt} width={asset.width} height={asset.height} className="max-h-[70vh] w-auto h-auto object-contain" />
          )}
        </div>
        <dl className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <dt className="text-muted-foreground">publicId</dt>
            <dd className="font-mono truncate" title={asset.publicId}>{asset.publicId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Type</dt>
            <dd>{asset.mimeType}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Dimensions</dt>
            <dd>{asset.width}×{asset.height}</dd>
          </div>
        </dl>
        <div className="flex items-center justify-end gap-3">
          {err && <span className="text-xs text-destructive">{err}</span>}
          <Button type="button" variant="destructive" size="sm" onClick={onDelete} disabled={busy}>
            {busy ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
