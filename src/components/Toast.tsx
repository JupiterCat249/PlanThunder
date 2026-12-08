import type { ToastState } from '../store'

interface ToastProps {
  toast: ToastState
  onUndo: () => void
}

export function Toast({ toast, onUndo }: ToastProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 sm:bottom-8">
      <div className="animate-rise pointer-events-auto flex max-w-full items-center gap-4 rounded-full bg-ink px-5 py-3 text-[13px] text-canvas shadow-xl">
        <span className="truncate">{toast.message}</span>
        {toast.onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="shrink-0 font-semibold text-accent"
          >
            {toast.undoLabel ?? '撤销'}
          </button>
        )}
      </div>
    </div>
  )
}
