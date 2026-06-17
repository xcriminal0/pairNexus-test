'use client'

import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { isSeedPlaceholder } from '@/lib/image-src'
import type { MediaAssetDto } from '@/lib/types'
import Image from 'next/image'

interface Props {
  assets: MediaAssetDto[]
  onClose: () => void
  onPick: (asset: MediaAssetDto) => void
}

export function MediaPickerModal({ assets, onClose, onPick }: Props) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-6xl max-h-[88vh] flex flex-col overflow-hidden p-0">
        <div className="border-b border-border bg-muted px-5 py-4">
          <DialogHeader>
            <DialogTitle>Pick an asset</DialogTitle>
          </DialogHeader>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full px-3">{assets.length} assets</Badge>
            <Badge variant="outline" className="rounded-full px-3">Image library</Badge>
            <Badge variant="outline" className="rounded-full px-3">Scrollable grid</Badge>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Choose an asset from the library. Each card is framed and labeled so the picker feels more like a gallery than a plain list.
          </p>
        </div>

        {assets.length === 0 ? (
          <div className="flex flex-1 items-center justify-center px-5 py-12">
            <div className="max-w-sm rounded-[1.5rem] border border-dashed border-border bg-card px-6 py-8 text-center shadow-sm">
              <p className="text-base font-medium text-foreground">No assets yet</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Upload some on the Media page, then return here to pick one.</p>
            </div>
          </div>
        ) : (
          <ScrollArea className="flex-1 bg-background px-4 py-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {assets.map((a) => (
                <button
                  type="button"
                  key={a._id}
                  onClick={() => { onPick(a); onClose() }}
                  className="group block w-full overflow-hidden rounded-[1.25rem] border-border bg-card text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-muted">
                    {!isSeedPlaceholder(a.publicId) ? (
                      <Image src={a.publicId} alt={a.alt} fill className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">No preview</div>
                    )}
                  </div>
                  <div className="space-y-1 border-t border-border px-3 py-3">
                    <p className="truncate text-sm font-medium text-card-foreground">{a.publicId}</p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-muted-foreground">{a.mimeType}</p>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                        Select
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  )
}
