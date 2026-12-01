import { cn } from '@/lib/cn'

interface ToggleRowProps {
  label: string
  hint?: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function ToggleRow({ label, hint, checked, disabled, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-16 w-full items-center justify-between gap-4 border-b border-line py-3 text-left last:border-b-0 disabled:opacity-50"
    >
      <span>
        <span className="block text-lg font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span className={cn('relative h-8 w-14 shrink-0 rounded-full transition', checked ? 'bg-accent' : 'bg-line')}>
        <span
          className={cn(
            'absolute top-1 size-6 rounded-full bg-white shadow transition-all',
            checked ? 'left-7' : 'left-1'
          )}
        />
      </span>
    </button>
  )
}
