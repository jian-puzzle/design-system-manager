import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AlertTriangle, X } from 'lucide-react'

export interface ConfirmOptions {
  title: string
  message?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** When true, the confirm button is rendered with the destructive style. */
  danger?: boolean
}

type Resolver = (value: boolean) => void

interface PendingConfirm extends ConfirmOptions {
  id: number
  resolve: Resolver
}

const ConfirmContext = createContext<{
  confirm: (opts: ConfirmOptions) => Promise<boolean>
} | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null)
  const confirmBtnRef = useRef<HTMLButtonElement>(null)

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      const id = Date.now() + Math.random()
      setPending({ id, resolve, ...opts })
    })
  }, [])

  const close = useCallback(
    (result: boolean) => {
      setPending((p) => {
        if (p) p.resolve(result)
        return null
      })
    },
    [],
  )

  useEffect(() => {
    if (!pending) return
    confirmBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close(false)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        close(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [pending, close])

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {pending && (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`confirm-title-${pending.id}`}
          onMouseDown={(e) => {
            // close when the backdrop (not the dialog) is clicked
            if (e.target === e.currentTarget) close(false)
          }}
        >
          <div
            className={
              'confirm-dialog' + (pending.danger ? ' confirm-dialog-danger' : '')
            }
          >
            <div className="confirm-header">
              <span
                className={
                  'confirm-icon' + (pending.danger ? ' confirm-icon-danger' : '')
                }
                aria-hidden
              >
                <AlertTriangle size={20} />
              </span>
              <h2 id={`confirm-title-${pending.id}`} className="confirm-title">
                {pending.title}
              </h2>
              <button
                type="button"
                className="confirm-close"
                onClick={() => close(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            {pending.message && <div className="confirm-body">{pending.message}</div>}
            <div className="confirm-footer">
              <button
                type="button"
                className="btn btn-md btn-secondary"
                onClick={() => close(false)}
              >
                {pending.cancelLabel ?? 'Cancel'}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                className={
                  'btn btn-md ' + (pending.danger ? 'btn-danger' : 'btn-primary')
                }
                onClick={() => close(true)}
              >
                {pending.confirmLabel ?? (pending.danger ? 'Delete' : 'Confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext)
  if (!ctx) throw new Error('useConfirm must be used inside ConfirmProvider')
  return ctx.confirm
}
