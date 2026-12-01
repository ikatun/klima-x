import './globals.css'

import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'AC Control',
  description: 'Control your air conditioning units',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'AC Control', statusBarStyle: 'default' }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f5f8' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1117' }
  ]
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-dvh overflow-hidden overscroll-none">
      <body className="h-dvh overflow-hidden overscroll-none">{children}</body>
    </html>
  )
}
