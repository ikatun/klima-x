'use client'

import type { ReactNode } from 'react'

import { CloseIcon } from '@/components/icons'
import { useEscapeKey } from '@/hooks/use-escape-key'

interface SheetProps {
  title: string
  onClose: () => void
  children: ReactNode
}

// Nearly full-height panel: docked to the bottom edge on a narrow screen, centred on a wide one. The content area
// stretches to the panel's height and only scrolls when the screen is too short to hold it.
export function Sheet({ title, onClose, children }: SheetProps) {
  useEscapeKey(onClose)

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/60 pt-[calc(env(safe-area-inset-top)+0.75rem)] wide:items-center wide:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
        className="hull-panel rivets flex h-full max-h-[48rem] w-full max-w-md flex-col rounded-b-none p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] wide:max-w-3xl wide:rounded-b-[0.6rem]"
      >
        <div className="mb-2 flex shrink-0 items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 place-items-center rounded-full text-muted hover:bg-canvas"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="-mx-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3">{children}</div>
      </div>
    </div>
  )
}
