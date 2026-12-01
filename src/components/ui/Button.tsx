import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
}

const variantClasses = {
  primary: 'power-lever text-ink',
  secondary: 'lever-cap text-ink',
  danger: 'lever-cap text-red-400 border-red-800'
}

export function Button({ variant = 'secondary', className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-3 rounded-lg px-6 text-lg font-semibold uppercase tracking-wide transition active:scale-[0.99] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}
