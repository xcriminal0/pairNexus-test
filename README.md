# @pairnexus/test

A standalone Next.js app for editing fixed-schema "homepage" documents.
It deliberately does **not** depend on `@pairnexus/templates`; the
section shapes are inlined in `src/lib/types.ts`.

## What's in it

- `/login` — POSTs to the existing `pairNexus-api` `/api/auth/login`
  endpoint and stores the auth cookie. Same credentials as the admin app.
- `/homeedits` — list of homepage documents persisted in `localStorage`.
  Create new docs, open existing ones, delete them.
- `/homeedits/[id]` — editor with the 8 fixed sections defined in the
  source JSON. Each section renders as a collapsible card in a structured
  two-column layout (sticky outline on the left, editors on the right).
- Floating Save button (bottom-right) with the same 1-min throttle as
  the admin `/pages` editor: keystrokes batch into one save per minute,
  or click the button to flush immediately.

## Why localStorage

The existing API:

- Requires JWT auth on every write — `/api/admin/pages`, `/api/admin/sections`.
- Validates submitted sections against the `@pairnexus/templates` Zod schemas.

Our fixed-section JSON shape doesn't match any template, and we were
asked not to add backend routes. So the documents live in `localStorage`
(per-browser). Login still runs against the real backend so that media
uploads work — `<ImageSlot>` uploads go to `/api/admin/media` with the
session cookie.

## Run it

```bash
cd pairNexus-test
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL if not localhost:4000
pnpm dev
```

The dev server runs on **http://localhost:3001** (port chosen to not
collide with the admin app on 3000). Make sure `pairNexus-api` is
running too.

## Files

- `src/app/`
  - `layout.tsx`, `page.tsx` — root + redirect to `/homeedits`
  - `login/page.tsx`
  - `homeedits/page.tsx` — list
  - `homeedits/[id]/page.tsx` — editor route
- `src/components/`
  - `RequireAuth.tsx` — client-side route guard (calls `/api/auth/me`)
  - `ui/` — Button, Input, Textarea, Label, Card, Badge
  - `homeedits/`
    - `HomeEditList.tsx` — list page UI
    - `HomeEditEditor.tsx` — editor page UI (outline + 8 cards)
    - `sections.tsx` — one editor component per section
    - `slots.tsx` — TextSlot, TextareaSlot, ImageSlot, VideoSlot, IconSlot
    - `RichTextSlot.tsx` — TipTap-backed rich text
    - `RepeatList.tsx` — generic list/repeater for arrays
    - `useDeferredSave.ts` — 1-min throttle hook (ported from admin)
    - `FloatingSaveButton.tsx` — bottom-right pill
- `src/lib/`
  - `types.ts` — section TypeScript types (no `@pairnexus/templates`)
  - `seed.ts` — `emptyHomeEdit()` seeded with the sample JSON
  - `storage.ts` — `localStorage` CRUD
  - `api.ts` — `login`/`logout`/`me`/`uploadImage`
  - `utils.ts` — `cn`, `uid`
