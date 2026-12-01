'use client'

import { Button } from '@/components/ui/Button'
import { useEscapeKey } from '@/hooks/use-escape-key'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  useEscapeKey(onCancel)

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-4" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
        className="hull-panel rivets w-full max-w-sm p-6"
      >
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-muted">{message}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
