'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Plus, Trash2 } from 'lucide-react'
import { ApiError, Pages, Sections } from '@/lib/api-client'
import { emptyHomeEditContent } from '@/lib/seed'
import type { PageDto } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/workflow/StatusBadge'
import { uid } from '@/lib/utils'

interface Props {
  pages: PageDto[]
}

/**
 * Server-rendered list, client-rendered actions. The parent server
 * component fetches Pages.list() and hands the whole result here.
 *
 * Create: POST /api/admin/pages (page shell) then PUT
 * /api/admin/pages/:id/sections with the seeded 8-section keyed object.
 * Delete: DELETE /api/admin/pages/:id.
 */
export function HomeEditList({ pages }: Props) {
  const router = useRouter()
  const [newTitle, setNewTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  // Random suffix is generated only after mount so SSR markup is
  // deterministic — see the long note in the prior turn.
  const [randomSuffix, setRandomSuffix] = useState<string | null>(null)
  useEffect(() => {
    setRandomSuffix(uid().slice(0, 6))
  }, [newTitle])

  const slugBase = useMemo(() => {
    return newTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
  }, [newTitle])

  const proposedSlug = randomSuffix
    ? (slugBase ? `${slugBase}-${randomSuffix.slice(0, 4)}` : `homepage-${randomSuffix}`)
    : null

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    setBusy(true)
    try {
      const title = newTitle.trim() || 'Untitled homepage'
      const slug = proposedSlug
        ?? (slugBase ? `${slugBase}-${uid().slice(0, 4)}` : `homepage-${uid().slice(0, 6)}`)
      // 1. Create the page shell.
      const { page } = await Pages.create('', slug, title)
      // 2. Install the 8-section keyed object via PUT.
      await Sections.replaceAll('', page._id, emptyHomeEditContent())
      router.push(`/homeedits/${page._id}`)
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Failed to create')
      setBusy(false)
    }
  }

  async function onDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return
    try {
      await Pages.delete('', id)
      startTransition(() => router.refresh())
    } catch (e) {
      alert(e instanceof ApiError ? e.message : 'Failed to delete')
    }
  }

  return (
    <main className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Home edits</h1>
          <p className="text-sm text-muted-foreground">
            Homepage docs stored via /api/admin/pages (keyed sections model).
            Full publish workflow (Submit / Approve / Publish / Schedule).
          </p>
        </div>
      </header>

      <Card className="p-4">
        <form onSubmit={onCreate} className="flex items-end gap-2">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="new-title">
              New homepage document
            </label>
            <Input
              id="new-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Homepage v2 — Q3 launch"
              disabled={busy}
            />
            <p className="text-[11px] text-muted-foreground">
              Slug:{' '}
              <code className="rounded bg-muted px-1" suppressHydrationWarning>
                /{proposedSlug ?? `${slugBase || 'homepage'}-…`}
              </code>
            </p>
          </div>
          <Button type="submit" disabled={busy}>
            <Plus className="size-4" />
            {busy ? 'Creating…' : 'Create'}
          </Button>
        </form>
        {err && <p role="alert" className="mt-2 text-xs text-destructive">{err}</p>}
      </Card>

      <section className="space-y-2">
        {pages.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No homepage docs yet. Create one above to start editing.
            </p>
          </Card>
        ) : (
          pages.map((p) => (
            <Card key={p._id} className="flex items-center justify-between gap-3 p-3">
              <Link
                href={`/homeedits/${p._id}`}
                className="flex flex-1 items-center gap-3 rounded-md px-1 py-1 hover:bg-muted"
              >
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{p.title}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    /{p.slug} {p.updatedAt && `· Updated ${new Date(p.updatedAt).toLocaleString()}`}
                  </div>
                </div>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete"
                title="Delete"
                onClick={() => onDelete(p._id, p.title)}
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </Card>
          ))
        )}
      </section>
    </main>
  )
}
