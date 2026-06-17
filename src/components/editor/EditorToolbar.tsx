'use client'

import { useState } from 'react'
import { ApproveButton } from '@/components/workflow/ApproveButton'
import { CancelScheduleButton } from '@/components/workflow/CancelScheduleButton'
import { PublishButton } from '@/components/workflow/PublishButton'
import { ScheduleButton } from '@/components/workflow/ScheduleButton'
import { SendBackButton } from '@/components/workflow/SendBackButton'
import { SubmitButton } from '@/components/workflow/SubmitButton'
import { UnpublishButton } from '@/components/workflow/UnpublishButton'
import { PreviewButton } from './PreviewButton'
import { EditPageDialog } from './EditPageDialog'
import { DeletePageButton } from './DeletePageButton'
import { StatusBadge } from '@/components/workflow/StatusBadge'
import type { PageDto } from '@/lib/types'
import { CalendarClock, PencilLine, Trash2 } from 'lucide-react'

interface Props {
  page: PageDto
  role: 'editor' | 'publisher'
  cookie: string
}

// Client-side toolbar for the page editor header. Owns the edit-dialog
// state and renders the workflow + housekeeping buttons. The layout is
// divided into two visual groups (workflow on the left, housekeeping on
// the right) so it's obvious at a glance what each button does.
export function EditorToolbar({ page, role, cookie }: Props) {
  const [editing, setEditing] = useState(false)
  const isDraft = page.status === 'draft'
  const isInReview = page.status === 'in_review'
  const isApproved = page.status === 'approved'
  const isPublished = page.status === 'published'
  const isApprovedOrPublished = isApproved || isPublished
  const isPublisher = role === 'publisher'
  const hasPendingSchedule = isApproved && !!page.pendingPublish

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* ─── Status indicator ─────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <StatusBadge status={page.status} />
        {hasPendingSchedule && page.pendingPublish && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
            <CalendarClock className="size-3" />
            Scheduled {new Date(page.pendingPublish.scheduledFor).toLocaleString()}
          </span>
        )}
      </div>

      {/* Vertical divider between the status and the actions */}
      <span aria-hidden className="hidden h-5 w-px bg-border sm:inline-block" />

      {/* ─── Workflow actions (left) ──────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        {isDraft && <SubmitButton pageId={page._id} cookie={cookie} />}

        {isInReview && (
          <>
            {isPublisher && <ApproveButton pageId={page._id} cookie={cookie} role={role} />}
            <SendBackButton pageId={page._id} cookie={cookie} to="draft" from="in_review" />
          </>
        )}

        {isApproved && (
          <>
            {isPublisher && (
              <>
                <PublishButton pageId={page._id} cookie={cookie} role={role} />
                <ScheduleButton pageId={page._id} cookie={cookie} />
                <SendBackButton pageId={page._id} cookie={cookie} to="in_review" from="approved" />
              </>
            )}
          </>
        )}

        {isPublished && isPublisher && (
          <>
            <PublishButton pageId={page._id} cookie={cookie} role={role} />
            <UnpublishButton pageId={page._id} cookie={cookie} />
          </>
        )}

        {isPublished && !isPublisher && (
          <span className="text-xs text-muted-foreground">
            Live on the public site. Publisher-only actions are hidden for your role.
          </span>
        )}

        {hasPendingSchedule && page.pendingPublish && (
          <CancelScheduleButton
            pageId={page._id}
            scheduledFor={page.pendingPublish.scheduledFor}
            cookie={cookie}
          />
        )}

        {isApprovedOrPublished && <PreviewButton pageId={page._id} cookie={cookie} />}
      </div>

      {/* Vertical divider between workflow and housekeeping */}
      <span aria-hidden className="ml-auto hidden h-5 w-px bg-border sm:inline-block" />

      {/* ─── Housekeeping (right) ─────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <PencilLine className="size-3.5" />
          Edit details
        </button>
        <DeletePageButton
          pageId={page._id}
          title={page.title}
          cookie={cookie}
          disabledReason={
            isDraft || isInReview
              ? undefined
              : isApproved
                ? 'Delete is disabled while approved'
                : isPublished
                  ? 'Unpublish before deleting'
                  : 'Delete is disabled in this state'
          }
        />
        {isPublished && isPublisher && (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700" title="Unpublish before deleting">
            <Trash2 className="size-3" />
            Delete is disabled while published
          </span>
        )}
      </div>

      {editing && (
        <EditPageDialog
          pageId={page._id}
          initialTitle={page.title}
          initialSlug={page.slug}
          cookie={cookie}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  )
}
