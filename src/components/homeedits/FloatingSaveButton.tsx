'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Check, Loader2, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  hasPending: boolean
  isSaving: boolean
  error: string | null
  lastSavedAt: Date | null
  onSave: () => void
  onDismissError: () => void
}

/**
 * Fixed bottom-right pill. Renders one of four states:
 *   error   → red pill + Retry
 *   saving  → spinner + "Saving…"
 *   pending → primary "Save changes" button
 *   saved   → green "Saved" toast for ~2s after a successful flush
 * Invisible when there's nothing to communicate.
 */
export function FloatingSaveButton({
  hasPending, isSaving, error, lastSavedAt, onSave, onDismissError,
}: Props) {
  const [showSaved, setShowSaved] = useState(false)
  useEffect(() => {
    if (!lastSavedAt) return
    setShowSaved(true)
    const t = setTimeout(() => setShowSaved(false), 2000)
    return () => clearTimeout(t)
  }, [lastSavedAt])

  if (!hasPending && !isSaving && !error && !showSaved) return null

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-6 right-6 z-50">
      <div className="pointer-events-auto">
        {error ? (
          <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive shadow-lg">
            <AlertCircle className="size-4" />
            <span className="max-w-[16rem] truncate" title={error}>{error}</span>
            <Button size="sm" variant="destructive" onClick={() => { onDismissError(); onSave() }}>
              Retry
            </Button>
          </div>
        ) : isSaving ? (
          <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground shadow-lg">
            <Loader2 className="size-4 animate-spin" />
            Saving…
          </div>
        ) : hasPending ? (
          <Button onClick={onSave} className="shadow-lg">
            <Save className="size-4" />
            Save changes
          </Button>
        ) : showSaved ? (
          <div className="flex items-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 shadow-lg">
            <Check className="size-4" />
            Saved
          </div>
        ) : null}
      </div>
    </div>
  )
}
