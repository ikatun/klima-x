import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

interface BannerProps {
  tone: 'error' | 'warning' | 'info'
  children: ReactNode
}

const toneClasses = {
  error: 'border-red-900 bg-red-950/60 text-red-300',
  warning: 'border-[var(--brass-dark)] bg-[color-mix(in_oklab,var(--brass)_18%,var(--surface))] text-[var(--brass)]',
  info: 'border-sky-900 bg-sky-950/60 text-sky-300'
}

export function Banner({ tone, children }: BannerProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'shrink-0 rounded-lg border-2 px-4 py-2.5 text-sm font-medium tracking-wide uppercase',
        toneClasses[tone]
      )}
    >
      {children}
    </div>
  )
}
