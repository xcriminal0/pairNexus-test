import { notFound } from 'next/navigation'
import { ApiError, Pages } from '@/lib/api-client'
import { getAuthCookie, requireUser, withApiAuth } from '@/lib/auth'
import { HomeEditEditor } from '@/components/homeedits/HomeEditEditor'

interface Props {
  params: { id: string }
}

// Server wrapper for the homeedits editor. Fetches the page on the
// server and hands the whole DTO + the session user to the client
// editor; the editor extracts the homeedit_doc_v1 section's slots
// internally and PATCHes the section on save.
export default async function HomeEditDetailRoute({ params }: Props) {
  const user = await requireUser()
  const cookie = getAuthCookie() ?? ''
  try {
    const { page } = await withApiAuth(Pages.get(cookie, params.id))
    return <HomeEditEditor page={page} user={user} cookie={cookie} />
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    throw err
  }
}
