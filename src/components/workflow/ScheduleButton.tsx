'use client'

import { useState } from 'react'
import { ScheduleDialog } from './ScheduleDialog'
import { Button } from '@/components/ui/button'

export function ScheduleButton({ pageId, cookie }: { pageId: string; cookie: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Schedule…</Button>
      {open && <ScheduleDialog pageId={pageId} cookie={cookie} onClose={() => setOpen(false)} />}
    </>
  )
}
