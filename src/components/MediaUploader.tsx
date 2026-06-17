'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Media } from '@/lib/api-client'
import { Button } from '@/components/ui/button'

export function MediaUploader({ cookie }: { cookie: string }) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setErr(null)
    try {
      await Media.upload(cookie, file)
      router.refresh()
    } catch (e: any) {
      setErr(e.message ?? 'Upload failed')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="flex items-center gap-3">
      <input ref={fileRef} type="file" accept="image/*,video/*" onChange={onChange} disabled={busy} className="text-sm" />
      {busy && <span className="text-sm text-muted-foreground">Uploading…</span>}
      {err && <span className="text-sm text-destructive">{err}</span>}
    </div>
  )
}
