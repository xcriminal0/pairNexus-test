'use client'

import { useRouter } from 'next/navigation'
import { Button } from './ui/button'

export function LogoutButton() {
  const router = useRouter()
  async function onClick() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }
  return (
    <Button variant="ghost" size="sm" onClick={onClick} className="mt-2 text-xs h-7 px-2">
      Sign out
    </Button>
  )
}
