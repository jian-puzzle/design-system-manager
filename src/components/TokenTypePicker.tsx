import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import {
  computeFloatingPickerPanelStyle,
  lockBodyScroll,
} from '../lib/floatingPickerPosition'

interface Props {
  id: string
  value: string
  onChange: (nextType: string) => void
  options: string[]
  disabled?: boolean
  /** Shown at bottom of the menu (e.g. create new token group). */
  onNewType?: () => void
}

export function TokenTypePicker({ id, value, onChange, options, disabled, onNewType }: Props) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})

  const list = options.length ? options : ['theme']
  const safeValue = list.includes(value) ? value : value || list[0]!

  const updatePosition = useCallback(() => {
    if (!open || !triggerRef.current) return
    const trig = triggerRef.current.getBoundingClientRect()
    const panelEl = panelRef.current
    const contentH = panelEl?.scrollHeight ?? 280
    setPanelStyle(
      computeFloatingPickerPanelStyle({
        trigger: trig,
        panelWidth: trig.width,
        contentHeight: contentH,
        minPanelWidth: Math.max(220, Math.round(trig.width)),
        maxPanelWidth: 360,
      }),
    )
  }, [open, list.length, value])

  useLayoutEffect(() => {
    if (!open) {
      setPanelStyle({})
      return
    }
    updatePosition()
    const idRaf = requestAnimationFrame(() => updatePosition())
    return () => cancelAnimationFrame(idRaf)
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    return lockBodyScroll()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onViewport = () => updatePosition()
    window.addEventListener('resize', onViewport)
    window.addEventListener('scroll', onViewport, true)
    return () => {
      window.removeEventListener('resize', onViewport)
      window.removeEventListener('scroll', onViewport, true)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      const node = e.target as Node
      if (triggerRef.current?.contains(node)) return
      if (panelRef.current?.contains(node)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const panel =
    open &&
    createPortal(
      <div
        ref={panelRef}
        className="primitive-picker-panel token-var-picker-panel"
        style={panelStyle}
        role="listbox"
        aria-label="Token type"
        id={`${id}-listbox`}
      >
        <div className="primitive-picker-scroll">
          {list.map((t) => (
            <button
              key={t}
              type="button"
              role="option"
              aria-selected={t === safeValue}
              className={'token-var-picker-row token-type-picker-row' + (t === safeValue ? ' is-active' : '')}
              onClick={() => {
                onChange(t)
                setOpen(false)
              }}
            >
              <span className="token-type-picker-row-spacer" aria-hidden />
              <code className="token-var-picker-row-token">{t}</code>
              <span className="token-var-picker-row-value" aria-hidden />
            </button>
          ))}
          {!list.includes(value) && value ? (
            <button
              type="button"
              role="option"
              aria-selected
              className="token-var-picker-row token-type-picker-row is-active"
              onClick={() => setOpen(false)}
            >
              <span className="token-type-picker-row-spacer" aria-hidden />
              <code className="token-var-picker-row-token">{value}</code>
              <span className="token-var-picker-row-value">(missing)</span>
            </button>
          ) : null}
        </div>
        {onNewType ? (
          <div className="primitive-picker-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm primitive-picker-footer-btn"
              onClick={() => {
                onNewType()
                setOpen(false)
              }}
            >
              New type
            </button>
          </div>
        ) : null}
      </div>,
      document.body,
    )

  return (
    <div className="primitive-picker-root token-var-picker-root" style={{ flex: '1 1 10rem', minWidth: '8rem' }}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="primitive-picker-trigger token-var-picker-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-listbox` : undefined}
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <code className="primitive-picker-trigger-token">{safeValue}</code>
        <ChevronDown size={16} className="primitive-picker-chevron" aria-hidden />
      </button>
      {panel}
    </div>
  )
}
