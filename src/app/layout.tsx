import './globals.css'

import type { Metadata, Viewport } from 'next'
import { Oswald, Special_Elite } from 'next/font/google'

import { RegisterServiceWorker } from '@/components/RegisterServiceWorker'

const oswald = Oswald({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-oswald' })
const specialElite = Special_Elite({ subsets: ['latin'], weight: '400', variable: '--font-special-elite' })

export const metadata: Metadata = {
  title: 'KlimaX',
  description: 'Control your air conditioning units',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'KlimaX', statusBarStyle: 'black' }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // The on-screen keyboard shrinks the layout instead of covering it, so the login form re-fits without scrolling.
  interactiveWidget: 'resizes-content',
  themeColor: '#171310'
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`h-dvh overflow-hidden overscroll-none ${oswald.variable} ${specialElite.variable}`}>
      <body className="h-dvh overflow-hidden overscroll-none">
        <RegisterServiceWorker />
        {children}
      </body>
    </html>
  )
}
