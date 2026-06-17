import { redirect } from 'next/navigation'

// The root route just bounces into the editor list. There's nothing
// useful to show on `/` and a redirect avoids a second click after
// login.
export default function RootPage() {
  redirect('/homeedits')
}
