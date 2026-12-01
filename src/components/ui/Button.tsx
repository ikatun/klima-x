import type { ButtonHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
}

const variantClasses = {
  primary: 'bg-accent text-white hover:brightness-110',
  secondary: 'border border-line bg-surface text-ink hover:bg-canvas',
  danger: 'border border-red-600/40 bg-surface text-red-600 hover:bg-red-600/10'
}

export function Button({ variant = 'secondary', className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl px-6 text-lg font-semibold transition active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}
