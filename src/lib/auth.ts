import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ApiError, Auth } from './api-client'
import type { UserDto } from './types'

export async function getSessionUser(): Promise<UserDto | null> {
  const cookie = getAuthCookie()
  if (!cookie) return null
  try {
    const { user } = await Auth.me(cookie)
    return user
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null
    throw err
  }
}

export async function requireUser(): Promise<UserDto> {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  return user
}

export async function requirePublisher(): Promise<UserDto> {
  const user = await requireUser()
  if (user.role !== 'publisher') redirect('/homeedits')
  return user
}

export function getAuthCookie(): string | undefined {
  const cookie = cookies().get('auth')?.value
  return cookie ? `auth=${cookie}` : undefined
}

export async function withApiAuth<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) redirect('/login')
    throw err
  }
}
