'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react'
import { Sections } from '@/lib/api-client'
import {
  SECTION_KEYS,
  SECTION_LABELS,
  type HomeEditContent,
  type PageDto,
  type SectionKey,
  type UserDto,
} from '@/lib/types'
import { emptyHomeEditContent } from '@/lib/seed'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCollapseState } from '@/components/editor/useCollapseState'
import { StatusBadge } from '@/components/workflow/StatusBadge'
import { EditorToolbar } from '@/components/editor/EditorToolbar'
import { useDeferredSave } from './useDeferredSave'
import { FloatingSaveButton } from './FloatingSaveButton'
import {
  Section2Editor, Section3Editor, Section5Editor, Section6Editor,
  Section7Editor, Section9Editor, Section10Editor, Section11Editor,
} from './sections'

interface Props {
  page: PageDto
  user: UserDto
  cookie: string
}

/**
 * Two-column editor:
 *   Top    — page header (back link, status, slug, last-saved, title,
 *            full EditorToolbar with the publish workflow).
 *   Left   — sticky "Structure" outline; anchor links scroll to each
 *            section card.
 *   Right  — eight collapsible section cards with inline form fields.
 *
 * The doc content is `page.sections` directly — a keyed object
 * (section_2..section_11). Edits route through useDeferredSave (1-min
 * throttle) which PUTs /api/admin/pages/:id/sections with the full
 * keyed object. PUT (not PATCH) is intentional: PATCH merges list
 * items by id, which silently keeps items the user just deleted.
 */
export function HomeEditEditor({ page, user, cookie }: Props) {
  const router = useRouter()

  // Hydrate from the page's sections, falling back to the canonical
  // empty content for missing keys so the editor never has to deal
  // with `undefined` section_N.
  const initialContent: HomeEditContent = useMemo(() => {
    const empty = emptyHomeEditContent()
    const raw = page.sections
    return {
      section_2:  raw.section_2  ?? empty.section_2,
      section_3:  raw.section_3  ?? empty.section_3,
      section_5:  raw.section_5  ?? empty.section_5,
      section_6:  raw.section_6  ?? empty.section_6,
      section_7:  raw.section_7  ?? empty.section_7,
      section_9:  raw.section_9  ?? empty.section_9,
      section_10: raw.section_10 ?? empty.section_10,
      section_11: raw.section_11 ?? empty.section_11,
    }
  }, [page.sections])

  const [content, setContent] = useState<HomeEditContent>(initialContent)

  // PUT the full keyed sections object — replaces server-side state
  // wholesale, which is what we want so list-item deletions actually
  // delete (PATCH would merge and keep them).
  const persist = useCallback(async (_id: string, value: HomeEditContent) => {
    await Sections.replaceAll(cookie, page._id, value)
  }, [cookie, page._id])

  const {
    schedule, flushNow, hasPending, isSaving, lastSavedAt,
    error: saveError, dismissError,
  } = useDeferredSave<HomeEditContent>({ saveFn: persist, intervalMs: 60_000 })

  // Re-fetch the server-rendered list after a successful flush so
  // /homeedits shows the new updatedAt on the next visit.
  useEffect(() => {
    if (lastSavedAt) router.refresh()
  }, [lastSavedAt, router])

  const update = useCallback(
    (next: HomeEditContent) => {
      setContent(next)
      schedule(page._id, next)
    },
    [page._id, schedule],
  )

  const setSection = useCallback(
    <K extends SectionKey>(key: K, value: HomeEditContent[K]) => {
      update({ ...content, [key]: value })
    },
    [content, update],
  )

  return (
    <div className="space-y-6">
      <Header page={page} user={user} cookie={cookie} />
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <Outline />
        <div className="space-y-3">
          <SectionCard docId={page._id} k="section_2"><Section2Editor value={content.section_2} onChange={(v) => setSection('section_2', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_3"><Section3Editor value={content.section_3} onChange={(v) => setSection('section_3', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_5"><Section5Editor value={content.section_5} onChange={(v) => setSection('section_5', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_6"><Section6Editor value={content.section_6} onChange={(v) => setSection('section_6', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_7"><Section7Editor value={content.section_7} onChange={(v) => setSection('section_7', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_9"><Section9Editor value={content.section_9} onChange={(v) => setSection('section_9', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_10"><Section10Editor value={content.section_10} onChange={(v) => setSection('section_10', v)} /></SectionCard>
          <SectionCard docId={page._id} k="section_11"><Section11Editor value={content.section_11} onChange={(v) => setSection('section_11', v)} /></SectionCard>
        </div>
      </div>

      <FloatingSaveButton
        hasPending={hasPending}
        isSaving={isSaving}
        error={saveError}
        lastSavedAt={lastSavedAt}
        onSave={() => { void flushNow() }}
        onDismissError={dismissError}
      />
    </div>
  )
}

// ─── Sub-components scoped to this file ───────────────────────────────

function Header({
  page, user, cookie,
}: { page: PageDto; user: UserDto; cookie: string }) {
  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link
          href="/homeedits"
          className={buttonVariants({ variant: 'ghost', size: 'sm' })}
        >
          <ArrowLeft className="size-3.5" />
          All documents
        </Link>
        <StatusBadge status={page.status} />
        <Badge variant="outline">/{page.slug}</Badge>
        {page.updatedAt && (
          <span>Last saved {new Date(page.updatedAt).toLocaleString()}</span>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{page.title}</h1>
        <EditorToolbar page={page} role={user.role} cookie={cookie} />
      </div>
    </header>
  )
}

function Outline() {
  return (
    <nav aria-label="Document structure" className="lg:sticky lg:top-6 lg:self-start">
      <Card className="p-3">
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Structure
        </p>
        <ul className="space-y-0.5">
          {SECTION_KEYS.map((k) => (
            <li key={k}>
              <a
                href={`#${k}`}
                className="block rounded px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {SECTION_LABELS[k]}
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </nav>
  )
}

/**
 * Collapsible section card. Uses admin's `useCollapseState` so the
 * collapsed/expanded preference persists in localStorage across
 * reloads. The key namespaces by docId + section so two homeedits
 * don't share collapse state.
 */
function SectionCard({
  docId, k, children,
}: { docId: string; k: SectionKey; children: React.ReactNode }) {
  const { collapsed, toggle } = useCollapseState(`homeedits:${docId}:${k}`)
  const label = SECTION_LABELS[k]
  return (
    <Card id={k} className="overflow-hidden">
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5 text-left hover:bg-muted"
        aria-expanded={!collapsed}
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          {label}
        </span>
        <Badge variant="outline">{k}</Badge>
      </button>
      <div className={cn('p-4', collapsed && 'hidden')}>{children}</div>
    </Card>
  )
}
