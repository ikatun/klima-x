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
        <span className="block text-lg font-medium uppercase tracking-wide">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span className={cn('lever-track')} data-on={checked}>
        <span className="lever-knob" />
      </span>
    </button>
  )
}
