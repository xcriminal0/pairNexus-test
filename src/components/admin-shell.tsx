"use client"

import {
    Image,
    LayoutDashboard,
    ListTree,
    Menu,
    Search,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'

import type { UserDto } from '@/lib/types'
import { cn } from '@/lib/utils'
import { LogoutButton } from './LogoutButton'
import { ThemeToggle } from './theme-toggle'
import { Avatar, AvatarFallback } from './ui/avatar'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { ScrollArea } from './ui/scroll-area'

type NavItem = {
  label: string
  href: string
  icon: typeof LayoutDashboard
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Home edits', href: '/homeedits', icon: ListTree },
  { label: 'Media', href: '/media', icon: Image },
]

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function AdminShell({ user, children }: { user: UserDto; children: ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const initials = useMemo(() => getInitials(user.name), [user.name])

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,hsl(214_100%_94%_/_0.72),transparent_30%),radial-gradient(circle_at_80%_10%,hsl(214_92%_58%_/_0.15),transparent_22%),radial-gradient(circle_at_bottom_right,hsl(196_91%_55%_/_0.12),transparent_24%),linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--background))_100%)] dark:bg-[radial-gradient(circle_at_top_left,hsl(220_9%_18%_/_0.55),transparent_30%),radial-gradient(circle_at_80%_10%,hsl(220_8%_12%_/_0.42),transparent_22%),radial-gradient(circle_at_bottom_right,hsl(220_8%_16%_/_0.3),transparent_24%),linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--background))_100%)] text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close sidebar"
            className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 w-72 border-r border-border/70 bg-sidebar/95 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.45)] backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0',
            mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          )}
        >
          <div className="flex h-full flex-col">
            <div className="border-b border-border/70 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-black/10">
                  PN
                </div>
                <div>
                  <p className="text-sm font-semibold tracking-[0.22em] text-muted-foreground uppercase">PairNexus</p>
                  <p className="text-lg font-semibold text-foreground">Admin Control</p>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
                Manage pages, media, approvals, and publishing from one focused workspace.
              </p>
            </div>

            <ScrollArea className="flex-1 px-4 py-5">
              <nav className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon
                  const active = item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.href)

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200',
                        active
                          ? 'bg-primary text-primary-foreground shadow-lg shadow-black/10'
                          : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                      )}
                    >
                      <Icon className="size-4" />
                      {item.label}
                    </Link>
                  )
                })}
              </nav>
            </ScrollArea>

            <div className="border-t border-border/70 p-4">
              <div className="rounded-[1.5rem] border border-border/70 bg-card/85 p-4 shadow-[0_18px_50px_-30px_rgba(15,23,42,0.35)] backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <Avatar className="size-11 shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="secondary" className="rounded-full px-3">{user.role}</Badge>
                      <Badge variant="outline" className="rounded-full px-3">Signed in</Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                  <ThemeToggle />
                </div>

                <div className="mt-3">
                  <LogoutButton />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-0">
          <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-xl">
            <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className="lg:hidden"
                onClick={() => setMobileOpen((value) => !value)}
                aria-label="Toggle sidebar"
              >
                <Menu />
              </Button>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  {pathname === '/admin' ? 'Dashboard' : pathname.startsWith('/media') ? 'Media' : 'Content workspace'}
                </p>
                <h1 className="truncate text-lg font-semibold text-foreground sm:text-xl">
                  PairNexus operations console
                </h1>
              </div>

              <div className="hidden min-w-[16rem] max-w-[26rem] flex-1 lg:block">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    readOnly
                    value="Search pages, assets, and workflows"
                    aria-label="Search"
                    className="h-11 rounded-2xl border-border/70 bg-background/90 pl-9 text-sm text-muted-foreground shadow-sm"
                  />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}