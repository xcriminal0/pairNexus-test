import { AdminShell } from '@/components/admin-shell'
import { requireUser } from '@/lib/auth'
import type { ReactNode } from 'react'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser()

  return (
    <AdminShell user={user}>{children}</AdminShell>
  )
}
