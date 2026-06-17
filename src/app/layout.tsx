import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'pairNexus — Home Edits',
  description: 'Skeleton-style editor for the homepage section content.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
