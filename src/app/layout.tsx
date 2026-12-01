import './globals.css'

import { Oswald, Special_Elite } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

const oswald = Oswald({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-oswald' })
const specialElite = Special_Elite({ subsets: ['latin'], weight: '400', variable: '--font-special-elite' })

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
    <html lang="en" className={`h-dvh overflow-hidden overscroll-none ${oswald.variable} ${specialElite.variable}`}>
      <body className="h-dvh overflow-hidden overscroll-none">{children}</body>
    </html>
  )
}
