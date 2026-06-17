'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Throttled "batch and flush" save hook.
 *
 * Keeps at most one pending value per id and flushes the map at most
 * once per `intervalMs` (default 60s), or immediately when the editor
 * calls `flushNow()`. Mirrors the pattern used in admin's PageEditor.
 *
 * Failures are re-queued so a subsequent tick (or Save click) retries
 * unless a newer edit has overwritten the entry in the meantime.
 */
export interface UseDeferredSaveOptions<T> {
  saveFn: (id: string, value: T) => Promise<void>
  intervalMs?: number
}

export interface DeferredSave<T> {
  schedule: (id: string, value: T) => void
  flushNow: () => Promise<void>
  hasPending: boolean
  isSaving: boolean
  lastSavedAt: Date | null
  error: string | null
  dismissError: () => void
}

export function useDeferredSave<T>({
  saveFn, intervalMs = 60_000,
}: UseDeferredSaveOptions<T>): DeferredSave<T> {
  const pendingRef = useRef<Map<string, T>>(new Map())
  const inFlightRef = useRef(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Always call today's saveFn, not the one captured on first render.
  const saveFnRef = useRef(saveFn)
  saveFnRef.current = saveFn

  const schedule = useCallback((id: string, value: T) => {
    pendingRef.current.set(id, value)
    setPendingCount(pendingRef.current.size)
  }, [])

  const dismissError = useCallback(() => setError(null), [])

  const flushNow = useCallback(async () => {
    if (inFlightRef.current) return
    if (pendingRef.current.size === 0) return

    const toSend: Array<[string, T]> = Array.from(pendingRef.current.entries())
    for (const [id] of toSend) pendingRef.current.delete(id)
    setPendingCount(pendingRef.current.size)

    inFlightRef.current = true
    setIsSaving(true)
    setError(null)
    try {
      const results = await Promise.allSettled(
        toSend.map(([id, value]) => saveFnRef.current(id, value)),
      )
      const failures: Array<[string, T, unknown]> = []
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          const entry = toSend[i]
          if (entry) failures.push([entry[0], entry[1], r.reason])
        }
      })
      const firstFailure = failures[0]
      if (firstFailure) {
        for (const [id, value] of failures) {
          if (!pendingRef.current.has(id)) pendingRef.current.set(id, value)
        }
        setPendingCount(pendingRef.current.size)
        const reason = firstFailure[2]
        setError(reason instanceof Error ? reason.message : 'Save failed')
      } else {
        setLastSavedAt(new Date())
      }
    } finally {
      inFlightRef.current = false
      setIsSaving(false)
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => { void flushNow() }, intervalMs)
    return () => clearInterval(id)
  }, [flushNow, intervalMs])

  // beforeunload guard.
  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (pendingRef.current.size > 0 || inFlightRef.current) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  return {
    schedule,
    flushNow,
    hasPending: pendingCount > 0,
    isSaving,
    lastSavedAt,
    error,
    dismissError,
  }
}
