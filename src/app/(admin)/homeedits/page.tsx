import { Pages } from '@/lib/api-client'
import { getAuthCookie, requireUser, withApiAuth } from '@/lib/auth'
import { HomeEditList } from '@/components/homeedits/HomeEditList'

// Server-rendered list. Pulls EVERY page via Pages.list() and shows
// them all — /homeedits is the only list route now that /pages is
// gone, so there's no reason to hide pages that lack a homeedit_doc_v1
// section. The editor renders a friendly "no homeedit_doc_v1" notice
// for those when opened, and the user can still see them in the list.
export default async function HomeEditsPage() {
  await requireUser()
  const cookie = getAuthCookie() ?? ''
  const { pages } = await withApiAuth(Pages.list(cookie, undefined, 1, 100))
  return <HomeEditList pages={pages} />
}
