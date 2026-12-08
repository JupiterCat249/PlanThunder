import { useEffect, type ReactNode } from 'react'

interface SheetProps {
  onClose: () => void
  children: ReactNode
  label?: string
}

export function Sheet({ onClose, children, label }: SheetProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previous
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 sm:items-center sm:p-6"
      onMouseDown={onClose}
      role="presentation"
    >
      <div
        className="animate-rise max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-surface px-5 pt-5 pb-8 shadow-2xl sm:rounded-[28px] sm:pb-5"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        {children}
      </div>
    </div>
  )
}
