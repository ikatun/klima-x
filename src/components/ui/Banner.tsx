import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

interface BannerProps {
  tone: 'error' | 'warning' | 'info'
  children: ReactNode
}

const toneClasses = {
  error: 'border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-300',
  warning: 'border-amber-600/40 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  info: 'border-sky-600/40 bg-sky-600/10 text-sky-800 dark:text-sky-300'
}

export function Banner({ tone, children }: BannerProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-2xl border p-4 font-medium', toneClasses[tone])}
    >
      {children}
    </div>
  )
}
