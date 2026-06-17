import { NextResponse } from 'next/server'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'

export async function POST(req: Request) {
  const body = await req.json()
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    return NextResponse.json({ title: err.title ?? 'Login failed' }, { status: res.status })
  }
  const data = await res.json()
  const setCookie = res.headers.get('set-cookie')
  if (!setCookie) {
    return NextResponse.json({ title: 'API did not return a session cookie' }, { status: 500 })
  }
  const match = setCookie.match(/auth=([^;]+)/)
  if (!match) return NextResponse.json({ title: 'Malformed session cookie' }, { status: 500 })

  const response = NextResponse.json(data)
  response.cookies.set('auth', match[1]!, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60,
    path: '/',
  })
  return response
}
