'use client'

import { useRef, useState } from 'react'
import { Image as ImageIcon, Loader2, Upload, Video as VideoIcon, X } from 'lucide-react'
import { Media } from '@/lib/api-client'
import { Input } from '@/components/ui/input'
import { Textarea as UITextarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// ─── TextSlot — single-line input ─────────────────────────────────────

export function TextSlot({
  label, value, onChange, placeholder, id,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  id?: string
}) {
  const inputId = id ?? `text-${label.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...(placeholder !== undefined ? { placeholder } : {})}
      />
    </div>
  )
}

// ─── TextareaSlot — plain multi-line ──────────────────────────────────

export function TextareaSlot({
  label, value, onChange, placeholder, rows = 3,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <UITextarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        {...(placeholder !== undefined ? { placeholder } : {})}
      />
    </div>
  )
}

// ─── ImageSlot — URL or upload ────────────────────────────────────────

export function ImageSlot({
  label, value, onChange,
}: {
  label: string
  value: string
  onChange: (url: string) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setErr(null)
    setUploading(true)
    try {
      // Goes through the existing /api/admin/media endpoint; user
      // session cookie is forwarded by the browser via credentials.
      const res = await Media.upload('', file)
      onChange(res.mediaAsset.url)
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="flex-1 space-y-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://res.cloudinary.com/…"
          />
          {value && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="h-24 w-full max-w-xs rounded-md border object-cover"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
            />
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onPick}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            {uploading ? 'Uploading…' : 'Upload'}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange('')}>
              <X className="size-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
    </div>
  )
}

// ─── VideoSlot — URL only ────────────────────────────────────────────

export function VideoSlot({
  label, value, onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <VideoIcon className="size-4 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=… or .mp4 URL"
        />
      </div>
    </div>
  )
}

// ─── IconSlot — short string (emoji or icon name) ────────────────────

export function IconSlot({
  label, value, onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-md border bg-muted text-base">
          {value || <ImageIcon className="size-4 text-muted-foreground" />}
        </span>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="emoji or icon name (e.g. 🛡️ or shield)"
          className={cn('flex-1')}
        />
      </div>
    </div>
  )
}
