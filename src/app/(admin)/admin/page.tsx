import { ArrowUpRight, Clock3, FileText, Image, Layers3, ShieldCheck, Sparkles } from 'lucide-react'
import Link from 'next/link'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/workflow/StatusBadge'
import { Media, Pages } from '@/lib/api-client'
import { getAuthCookie, requireUser, withApiAuth } from '@/lib/auth'
import type { PageStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STATUS_FILTERS: { label: string; status: PageStatus }[] = [
  { label: 'Draft', status: 'draft' },
  { label: 'In review', status: 'in_review' },
  { label: 'Approved', status: 'approved' },
  { label: 'Published', status: 'published' },
]

function formatDate(value?: string) {
  if (!value) return 'Recently updated'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value))
}

function metricColor(index: number) {
  const values = [
    'from-slate-500 to-slate-700',
    'from-zinc-500 to-slate-700',
    'from-neutral-500 to-zinc-700',
    'from-stone-500 to-slate-700',
  ]
  return values[index % values.length]!
}

export default async function AdminDashboardPage() {
  const user = await requireUser()
  const cookie = getAuthCookie() ?? ''

  const [pagesResp, mediaResp, ...statusResponses] = await Promise.all([
    withApiAuth(Pages.list(cookie, undefined, 1, 6)),
    withApiAuth(Media.list(cookie)),
    ...STATUS_FILTERS.map((entry) => withApiAuth(Pages.list(cookie, entry.status, 1, 1))),
  ])

  const recentPages = pagesResp.pages
  const mediaAssets = mediaResp.mediaAssets
  const totalPages = pagesResp.total
  const statusCounts = Object.fromEntries(
    STATUS_FILTERS.map((entry, index) => [entry.status, statusResponses[index]?.total ?? 0]),
  ) as Record<PageStatus, number>
  const publishedCount = statusCounts.published
  const reviewCount = statusCounts.in_review
  const draftCount = statusCounts.draft
  const approvedCount = statusCounts.approved
  const completeness = totalPages > 0 ? Math.round((publishedCount / totalPages) * 100) : 0

  const metrics = [
    { label: 'Pages managed', value: totalPages, hint: 'Across all stages', icon: FileText },
    { label: 'In review', value: reviewCount, hint: 'Waiting for approval', icon: Clock3 },
    { label: 'Published', value: publishedCount, hint: `${completeness}% ship rate`, icon: ShieldCheck },
    { label: 'Media assets', value: mediaAssets.length, hint: 'Library ready', icon: Image },
  ]

  const spotlight = [
    { label: 'Drafts', value: draftCount, tone: 'text-slate-700 dark:text-slate-300' },
    { label: 'Approved', value: approvedCount, tone: 'text-zinc-700 dark:text-zinc-300' },
    { label: 'People on deck', value: 3, tone: 'text-stone-700 dark:text-stone-300' },
  ]

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-border/70 bg-[linear-gradient(135deg,hsl(222_92%_24%),hsl(214_92%_42%)_55%,hsl(196_91%_55%))] px-6 py-7 text-primary-foreground shadow-[0_24px_80px_-28px_rgba(17,24,39,0.65)] sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-end">
          <div>
            <Badge className="rounded-full bg-white/14 px-3 text-white backdrop-blur" variant="outline">
              Operations hub
            </Badge>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              A clear command center for content, media, and publishing.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
              Keep draft pages moving, review approvals at a glance, and launch from a dashboard that feels calm instead of crowded.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/homeedits" className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-slate-950 transition-colors hover:bg-white/90">
                New page
                <Sparkles className="size-4" />
              </Link>
              <Link href="/homeedits" className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/8 px-4 text-sm font-medium text-white transition-colors hover:bg-white/12">
                View pages
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-white/70">Today</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {spotlight.map((item) => (
                <div key={item.label} className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs text-white/70">{item.label}</p>
                  <p className={cn('mt-2 text-3xl font-semibold', item.tone)}>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-white/15 bg-slate-950/20 p-4 text-sm text-white/80">
              <p className="font-medium text-white">{user.name}</p>
              <p className="mt-1">Your workspace is ready to review, approve, and publish the next release.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon
          return (
            <Card key={metric.label} className="border-border/70 bg-card/90 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">{metric.label}</p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight">{metric.value}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{metric.hint}</p>
                  </div>
                  <div className={cn('rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg', metricColor(index))}>
                    <Icon className="size-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle>Workflow overview</CardTitle>
            <CardDescription>Track the current publishing pipeline without digging into each page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {STATUS_FILTERS.map((entry) => (
              <div key={entry.status} className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/70 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{entry.label}</p>
                  <p className="text-sm text-muted-foreground">/homeedits ({entry.status})</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={entry.status} />
                  <span className="min-w-8 text-right text-sm font-semibold text-foreground">{statusCounts[entry.status]}</span>
                </div>
              </div>
            ))}

            <div className="rounded-2xl bg-[linear-gradient(135deg,hsl(214_100%_97%),hsl(222_100%_92%))] p-4 dark:bg-[linear-gradient(135deg,hsl(222_40%_18%),hsl(222_50%_14%))]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Publishing health</p>
                  <p className="text-sm text-muted-foreground">{completeness}% of all pages are live</p>
                </div>
                <Badge variant="secondary" className="rounded-full px-3">Stable</Badge>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,hsl(214_92%_58%),hsl(196_91%_55%))] dark:bg-[linear-gradient(90deg,hsl(214_12%_72%),hsl(220_8%_52%))]" style={{ width: `${Math.max(completeness, 12)}%` }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Common tasks available from the dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {[
              { label: 'Create a page', href: '/homeedits', note: 'Start with a fresh homepage doc' },
              { label: 'Review drafts', href: '/homeedits', note: 'Focus on approvals' },
              { label: 'Open media library', href: '/media', note: 'Manage uploads and assets' },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-center justify-between rounded-2xl border border-border/60 bg-background/70 px-4 py-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/5"
              >
                <div>
                  <p className="text-sm font-medium">{action.label}</p>
                  <p className="text-sm text-muted-foreground">{action.note}</p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}

            <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">Workspace note</p>
              <p className="mt-2 text-sm leading-6 text-foreground/90">
                The shell now uses a themed sidebar, a header search surface, and a dedicated dashboard landing page so the admin area feels more like a control room than a list view.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle>Recent pages</CardTitle>
            <CardDescription>Latest content with status and update time.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {recentPages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 p-8 text-center text-sm text-muted-foreground">
                No pages yet. Create the first page to seed the dashboard.
              </div>
            ) : (
              recentPages.map((page) => (
                <Link
                  key={page._id}
                  href={`/homeedits/${page._id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/70 px-4 py-4 transition-all hover:border-primary/30 hover:bg-primary/5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{page.title}</p>
                    <p className="mt-1 truncate text-sm text-muted-foreground">/{page.slug}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={page.status} />
                    <span className="text-xs text-muted-foreground">{formatDate(page.updatedAt)}</span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="border-b border-border/70 pb-4">
            <CardTitle>Media library</CardTitle>
            <CardDescription>Latest assets available for composition.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {mediaAssets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 p-8 text-center text-sm text-muted-foreground">
                No media uploaded yet.
              </div>
            ) : (
              mediaAssets.slice(0, 4).map((asset) => (
                <div key={asset._id} className="flex items-center gap-4 rounded-2xl border border-border/60 bg-background/70 px-4 py-3">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,hsl(214_92%_58%),hsl(196_91%_55%))] text-white shadow-md dark:bg-[linear-gradient(135deg,hsl(220_12%_20%),hsl(220_12%_12%))]">
                    <Layers3 className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{asset.publicId}</p>
                    <p className="truncate text-sm text-muted-foreground">{asset.mimeType}</p>
                  </div>
                  <Badge variant="outline" className="rounded-full px-3">{asset.width}×{asset.height}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}