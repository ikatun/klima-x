import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn('rounded-3xl border border-line bg-surface p-4 shadow-sm sm:p-5', className)} {...props} />
}
