'use client'

import { useCallback, useEffect, useState } from 'react'

const KEY_PREFIX = 'pairnexus:section:'
const KEY_SUFFIX = ':collapsed'

/**
 * Per-section collapse state, persisted in localStorage so a section the
 * editor expanded or collapsed stays that way across reloads.
 *
 * Default is **collapsed** — when the editor first lands on a page, every
 * section shows only its header (template badge, hidden badge, Hide/Show
 * and Delete actions). A new section added via `+ Add section` is
 * rendered expanded regardless of the stored value; once the editor
 * explicitly toggles it, the user's choice wins.
 */
export function useCollapseState(sectionId: string) {
  // Start collapsed on both server and first client render so SSR
  // markup matches and there is no flash of expanded content.
  const [collapsed, setCollapsedState] = useState<boolean>(true)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY_PREFIX + sectionId + KEY_SUFFIX)
      // '0' is the only value that means "user expanded this". '1' or
      // missing both mean collapsed (the default).
      if (raw === '0') setCollapsedState(false)
    } catch {
      // localStorage may be unavailable (private mode, quota, etc.).
      // The default of `collapsed` is fine in that case.
    }
  }, [sectionId])

  const setCollapsed = useCallback(
    (next: boolean) => {
      setCollapsedState(next)
      try {
        window.localStorage.setItem(KEY_PREFIX + sectionId + KEY_SUFFIX, next ? '1' : '0')
      } catch {
        // Best-effort persistence — silently ignore storage failures.
      }
    },
    [sectionId],
  )

  const toggle = useCallback(() => {
    setCollapsed(!collapsed)
  }, [collapsed, setCollapsed])

  return { collapsed, setCollapsed, toggle }
}
