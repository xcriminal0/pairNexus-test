'use client'

import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uid } from '@/lib/utils'

/**
 * Generic list / repeater. Given a typed array, an item renderer and an
 * `empty()` factory, draws each item in its own bordered row with delete
 * + move-up + move-down + add controls. Up/down buttons keep things
 * simple — no dnd-kit dep for this editor.
 *
 * `id` may be string or number — TabItem in particular uses numeric
 * ids server-side (see section_6 schema). The component never
 * compares ids, only uses them as React keys via String(id).
 */
export function RepeatList<T extends { id: string | number }>({
  label, items, onChange, empty, render, addLabel = 'Add item',
}: {
  label: string
  items: T[]
  onChange: (next: T[]) => void
  empty: () => Omit<T, 'id'>
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode
  addLabel?: string
}) {
  function update(idx: number, patch: Partial<T>) {
    onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)))
  }
  function add() {
    onChange([...items, { id: uid(), ...empty() } as T])
  }
  function remove(idx: number) {
    onChange(items.filter((_, i) => i !== idx))
  }
  function move(idx: number, dir: -1 | 1) {
    const j = idx + dir
    if (j < 0 || j >= items.length) return
    const next = items.slice()
    const tmp = next[idx]!
    next[idx] = next[j]!
    next[j] = tmp
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">
          {label} <span className="text-muted-foreground/60">({items.length})</span>
        </p>
        <Button variant="outline" size="sm" onClick={add}>
          <Plus className="size-3.5" />
          {addLabel}
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={item.id} className="rounded-md border bg-card p-3">
            <div className="mb-2 flex items-center justify-between gap-2 border-b pb-2">
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <GripVertical className="size-3.5" />
                Item {idx + 1}
              </div>
              <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon-sm" aria-label="Move up" onClick={() => move(idx, -1)} disabled={idx === 0}>
                  <ChevronUp className="size-3.5" />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Move down" onClick={() => move(idx, +1)} disabled={idx === items.length - 1}>
                  <ChevronDown className="size-3.5" />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Delete item" onClick={() => remove(idx)}>
                  <Trash2 className="size-3.5 text-destructive" />
                </Button>
              </div>
            </div>
            <div className="space-y-3">{render(item, (patch) => update(idx, patch))}</div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
            No items yet. Click &ldquo;{addLabel}&rdquo; to add one.
          </p>
        )}
      </div>
    </div>
  )
}
