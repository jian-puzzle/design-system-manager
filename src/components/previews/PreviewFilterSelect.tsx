import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import {
  computeFloatingPickerPanelStyle,
  lockBodyScroll,
} from '../../lib/floatingPickerPosition'

export function PreviewFilterSelect<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  disabled,
  selectTitle,
}: {
  id: string
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  disabled?: boolean
  /** Native tooltip on the control (e.g. size token hints). */
  selectTitle?: string
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})

  const selectedLabel = options.find((o) => o.value === value)?.label ?? value

  const updatePosition = useCallback(() => {
    if (!open || !triggerRef.current) return
    const trig = triggerRef.current.getBoundingClientRect()
    const panelEl = panelRef.current
    const contentH = panelEl?.scrollHeight ?? 240
    setPanelStyle(
      computeFloatingPickerPanelStyle({
        trigger: trig,
        panelWidth: trig.width,
        contentHeight: contentH,
        minPanelWidth: Math.max(160, Math.round(trig.width)),
        maxPanelWidth: 320,
      }),
    )
  }, [open, options.length, value])

  useLayoutEffect(() => {
    if (!open) {
      setPanelStyle({})
      return
    }
    updatePosition()
    const id = requestAnimationFrame(() => updatePosition())
    return () => cancelAnimationFrame(id)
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
        className="primitive-picker-panel preview-filter-menu-panel"
        style={panelStyle}
        role="listbox"
        aria-label={label}
        id={`${id}-listbox`}
      >
        <div className="primitive-picker-scroll preview-filter-menu-scroll">
          {options.map((o) => (
            <button
              key={String(o.value)}
              type="button"
              role="option"
              aria-selected={o.value === value}
              className={'preview-filter-menu-option' + (o.value === value ? ' is-active' : '')}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>,
      document.body,
    )

  return (
    <div className="prop-control preview-filter-menu-root">
      <label className="prop-control-label" htmlFor={id}>
        {label}
      </label>
      <div className="prop-control-options prop-control-options--select">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          className="preview-filter-menu-trigger hue-edit-text btn-preview-filter-select"
          disabled={disabled}
          title={selectTitle || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${id}-listbox` : undefined}
          onClick={() => !disabled && setOpen((o) => !o)}
        >
          <span className="preview-filter-menu-trigger-label">{selectedLabel}</span>
          <ChevronDown size={16} className="preview-filter-menu-chevron" aria-hidden />
        </button>
      </div>
      {panel}
    </div>
  )
}

export function PreviewFiltersBar({
  children,
  resetLabel = 'Reset',
  onReset,
}: {
  children: ReactNode
  /** Omit or pass undefined to hide the reset control. */
  onReset?: () => void
  resetLabel?: string
}) {
  return (
    <div className="btn-preview-filters">
      <div className="btn-preview-filters-main">{children}</div>
      {onReset ? (
        <div className="btn-preview-filters-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
            {resetLabel}
          </button>
        </div>
      ) : null}
    </div>
  )
}
