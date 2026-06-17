/**
 * Thin client wrappers around the existing pairNexus-api endpoints we
 * actually need from this test app:
 *
 *   POST /api/auth/login    — exchange email/password for the `auth` cookie
 *   POST /api/auth/logout   — clear the cookie
 *   GET  /api/auth/me       — used by the route guard to check session
 *   POST /api/admin/media   — image upload (multipart form-data)
 *
 * All paths are relative — Next.js rewrites (next.config.mjs) forward
 * /api/* to the real backend. This sidesteps CORS: the browser only
 * talks to our own origin (port 3001), and cookies are stored against
 * that origin too, so credentials: 'include' is enough.
 */

export class ApiError extends Error {
  constructor(public readonly status: number, public readonly body: unknown, message: string) {
    super(message)
  }
}

async function asJsonError(res: Response, fallback: string): Promise<never> {
  let body: unknown = {}
  try { body = await res.json() } catch { /* not JSON */ }
  const title =
    body && typeof body === 'object' && body !== null && 'title' in body && typeof (body as { title: unknown }).title === 'string'
      ? (body as { title: string }).title
      : fallback
  throw new ApiError(res.status, body, title)
}

export async function login(email: string, password: string): Promise<void> {
  const res = await fetch(`/api/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) await asJsonError(res, 'Login failed')
}

export async function logout(): Promise<void> {
  await fetch(`/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  }).catch(() => { /* best-effort */ })
}

export interface SessionUser {
  id: string
  email: string
  name: string
  role: 'editor' | 'publisher'
}

export async function me(): Promise<SessionUser | null> {
  try {
    const res = await fetch(`/api/auth/me`, {
      credentials: 'include',
      cache: 'no-store',
    })
    if (res.status === 401) return null
    if (!res.ok) return null
    const data = (await res.json()) as { user?: SessionUser }
    return data.user ?? null
  } catch {
    return null
  }
}

export interface UploadedMedia {
  id: string
  url: string
  publicId?: string | undefined
  width?: number | undefined
  height?: number | undefined
}

/**
 * Upload an image to the existing /api/admin/media endpoint. The
 * endpoint is authed, but the user is logged in (we just went through
 * the login flow), so the browser sends the cookie automatically.
 *
 * The shape of the response varies slightly across providers; we read
 * the fields we need and tolerate either `url` or a nested `asset.url`.
 */
export async function uploadImage(file: File): Promise<UploadedMedia> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`/api/admin/media`, {
    method: 'POST',
    credentials: 'include',
    body: form,
  })
  if (!res.ok) await asJsonError(res, 'Upload failed')
  const data = (await res.json()) as Record<string, unknown>
  const asset = (data['asset'] ?? data) as Record<string, unknown>
  return {
    id: String(asset['_id'] ?? asset['id'] ?? ''),
    url: String(asset['url'] ?? ''),
    publicId: typeof asset['publicId'] === 'string' ? (asset['publicId'] as string) : undefined,
    width: typeof asset['width'] === 'number' ? (asset['width'] as number) : undefined,
    height: typeof asset['height'] === 'number' ? (asset['height'] as number) : undefined,
  }
}
