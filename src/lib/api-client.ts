import type { HomeEditContent, MediaAssetDto, PageDto, PageStatus, SectionKey, UserDto } from './types'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
const isBrowser = typeof window !== 'undefined'

export class ApiError extends Error {
  constructor(public readonly status: number, public readonly body: any, message: string) { super(message) }
}

interface Options {
  cookie?: string
  method?: string
  body?: unknown
  headers?: Record<string, string>
}

export async function apiFetch<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = { ...(opts.headers ?? {}) }
  if (opts.cookie && !isBrowser) headers['cookie'] = opts.cookie
  const fetchOpts: RequestInit = { method: opts.method ?? 'GET', headers, cache: 'no-store', credentials: 'include' }
  if (opts.body !== undefined) {
    headers['content-type'] = 'application/json'
    fetchOpts.body = JSON.stringify(opts.body)
  }
  const res = await fetch(`${API_URL}${path}`, fetchOpts)
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    // Build a useful message: prefer title, then the first Zod issue, then
    // the generic fallback. This makes "Validation failed" actually point
    // at the offending field (e.g. "Validation failed: section_2.heading — Required").
    let message = errBody?.title ?? `API error ${res.status}`
    if (Array.isArray(errBody?.errors) && errBody.errors.length > 0) {
      const first = errBody.errors[0]
      const path = first?.path || 'unknown'
      const detail = first?.message || 'invalid'
      message = `${message}: ${path} — ${detail}`
    }
    // Append the request method+path so generic 500s tell you which call
    // actually failed without digging through Network tab.
    message = `${message} (${opts.method ?? 'GET'} ${path})`
    throw new ApiError(res.status, errBody, message)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

// Convenience wrappers
export const Pages = {
  list: (cookie: string, status?: PageStatus, page = 1, pageSize = 20) => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (page > 1) params.set('page', String(page))
    if (pageSize !== 20) params.set('pageSize', String(pageSize))
    const qs = params.toString()
    return apiFetch<{ pages: PageDto[]; total: number; page: number; pageSize: number }>(
      `/api/admin/pages${qs ? `?${qs}` : ''}`, { cookie },
    )
  },
  get: (cookie: string, id: string) => apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}`, { cookie }),
  create: (cookie: string, slug: string, title: string) =>
    apiFetch<{ page: PageDto }>('/api/admin/pages', { cookie, method: 'POST', body: { slug, title } }),
  update: (cookie: string, id: string, patch: { slug?: string; title?: string; status?: PageStatus }) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}`, { cookie, method: 'PATCH', body: patch }),
  delete: (cookie: string, id: string) =>
    apiFetch<void>(`/api/admin/pages/${id}`, { cookie, method: 'DELETE' }),
  previewToken: (cookie: string, id: string) =>
    apiFetch<{ slug: string; token: string }>(`/api/admin/pages/${id}/preview-token`, { cookie }),
  submit: (cookie: string, id: string) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}/submit`, { cookie, method: 'POST' }),
  approve: (cookie: string, id: string) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}/approve`, { cookie, method: 'POST' }),
  publish: (cookie: string, id: string) =>
    apiFetch<{ page: PageDto; version: number }>(`/api/admin/pages/${id}/publish`, { cookie, method: 'POST' }),
  schedule: (cookie: string, id: string, scheduledFor: string) =>
    apiFetch<{ pendingPublishId: string }>(`/api/admin/pages/${id}/schedule`, { cookie, method: 'POST', body: { scheduledFor } }),
  cancelSchedule: (cookie: string, id: string) =>
    apiFetch<void>(`/api/admin/pages/${id}/schedule`, { cookie, method: 'DELETE' }),
  // Send a page back one step in the workflow. `to: 'draft'` works from
  // in_review (any user); `to: 'in_review'` works from approved (publisher only).
  sendBack: (cookie: string, id: string, to: 'draft' | 'in_review') =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}/send-back`, { cookie, method: 'POST', body: { to } }),
  // Take a published page out of the public route. Publisher only.
  unpublish: (cookie: string, id: string) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${id}/unpublish`, { cookie, method: 'POST' }),
}

/**
 * Keyed-sections API (the new model — see pairNexus-api/endpoints.md).
 *
 *   PUT    /:pageId/sections                       → replace the whole keyed object
 *   PATCH  /:pageId/sections/:key                  → merge one section's fields
 *   DELETE /:pageId/sections/:key/items/:itemId    → drop one list item by id
 *
 * The old templateKey+slots endpoints (add/reorder/delete-by-section-id)
 * are gone. The homeedits editor uses `replaceAll` for full-doc saves
 * because PATCH merges lists by id, which silently keeps deleted items.
 */
export const Sections = {
  // PUT — full replace. Sections omitted from the body are removed.
  replaceAll: (cookie: string, pageId: string, sections: Partial<HomeEditContent>) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${pageId}/sections`, { cookie, method: 'PUT', body: sections }),
  // PATCH — merge one section. List items are merged by id (existing
  // items not in the body are preserved). Use deleteItem to remove one.
  update: <K extends SectionKey>(cookie: string, pageId: string, key: K, partial: Partial<HomeEditContent[K]>) =>
    apiFetch<{ page: PageDto }>(`/api/admin/pages/${pageId}/sections/${key}`, { cookie, method: 'PATCH', body: partial }),
  // DELETE — drop one list item by id from a section's list / tabs /
  // testimonials / faqs / blogs (whichever the key implies).
  deleteItem: (cookie: string, pageId: string, key: SectionKey, itemId: string) =>
    apiFetch<{ section: Record<string, unknown> }>(
      `/api/admin/pages/${pageId}/sections/${key}/items/${encodeURIComponent(itemId)}`,
      { cookie, method: 'DELETE' },
    ),
}

export const Media = {
  list: (cookie: string) => apiFetch<{ mediaAssets: MediaAssetDto[] }>('/api/admin/media', { cookie }),
  upload: (cookie: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const headers: Record<string, string> = {}
    if (cookie && !isBrowser) headers.cookie = cookie
    return fetch(`${API_URL}/api/admin/media/upload`, {
      method: 'POST', headers, body: form, credentials: 'include',
    }).then(async (res) => {
      if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => ({})), 'Upload failed')
      return res.json() as Promise<{ mediaAsset: MediaAssetDto }>
    })
  },
  delete: (cookie: string, id: string) => apiFetch<void>(`/api/admin/media/${id}`, { cookie, method: 'DELETE' }),
}

export const Auth = {
  me: (cookie: string) => apiFetch<{ user: UserDto }>('/api/auth/me', { cookie }),
}
