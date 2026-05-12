import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Search } from 'lucide-react'
import { TokenValuePreview } from './TokenValuePreview'
import { formatResolvedForTable } from '../lib/resolveCssVar'
import {
  computeFloatingPickerPanelStyle,
  lockBodyScroll,
} from '../lib/floatingPickerPosition'

interface Props {
  /** Full custom property name including `--`. */
  value: string
  onChange: (next: string) => void
  /** Candidate `--*` names (from design token CSS). */
  options: string[]
  disabled?: boolean
  /** Bumps when document theme / root tokens may have changed (re-read previews). */
  themeTick?: number
  /** Shown below the list; picker stays usable when `options` is empty. */
  footerAction?: { label: string; onClick: () => void }
}

export function CssVarPicker({
  value,
  onChange,
  options,
  disabled,
  themeTick = 0,
  footerAction,
}: Props) {
  const normalized = value.trim().startsWith('--') ? value.trim() : value.trim() ? `--${value.trim()}` : ''
  const inList = normalized && options.includes(normalized)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    const base = [...options].sort((a, b) => a.localeCompare(b))
    if (!s) return base
    return base.filter((v) => v.toLowerCase().includes(s))
  }, [options, q])

  const updatePanelPosition = useCallback(() => {
    if (!open || !triggerRef.current) return
    const trig = triggerRef.current.getBoundingClientRect()
    const panelEl = panelRef.current
    const contentH = panelEl?.scrollHeight ?? 400
    setPanelStyle(
      computeFloatingPickerPanelStyle({
        trigger: trig,
        panelWidth: trig.width,
        contentHeight: contentH,
        minPanelWidth: 300,
        maxPanelWidth: 440,
      }),
    )
  }, [open, q, filtered.length, themeTick])

  useLayoutEffect(() => {
    if (!open) {
      setPanelStyle({})
      return
    }
    updatePanelPosition()
    const id = requestAnimationFrame(() => updatePanelPosition())
    return () => cancelAnimationFrame(id)
  }, [open, updatePanelPosition])

  useEffect(() => {
    if (!open) return
    return lockBodyScroll()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onViewport = () => updatePanelPosition()
    window.addEventListener('resize', onViewport)
    window.addEventListener('scroll', onViewport, true)
    return () => {
      window.removeEventListener('resize', onViewport)
      window.removeEventListener('scroll', onViewport, true)
    }
  }, [open, updatePanelPosition])

  useEffect(() => {
    if (!open) return
    setQ('')
    const t = requestAnimationFrame(() => searchRef.current?.focus())
    return () => cancelAnimationFrame(t)
  }, [open])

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

  function pick(token: string) {
    onChange(token)
    setOpen(false)
  }

  const panel =
    open &&
    createPortal(
      <div
        ref={panelRef}
        className="primitive-picker-panel token-var-picker-panel"
        style={panelStyle}
        role="listbox"
        aria-label="Design tokens"
      >
        <div className="primitive-picker-search-wrap">
          <Search size={16} className="primitive-picker-search-icon" aria-hidden />
          <input
            ref={searchRef}
            type="search"
            className="primitive-picker-search"
            placeholder="Search tokens…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation()
                setOpen(false)
              }
            }}
          />
        </div>
        <div className="primitive-picker-scroll">
          {filtered.length === 0 ? (
            <div className="primitive-picker-empty">
              {options.length === 0
                ? footerAction
                  ? 'No tokens yet. You can add one below.'
                  : 'No tokens available.'
                : q.trim()
                  ? `No tokens match "${q.trim()}".`
                  : 'No tokens match.'}
            </div>
          ) : (
            filtered.map((v) => {
              const { main, detail } = formatResolvedForTable(v)
              return (
                <button
                  key={v}
                  type="button"
                  role="option"
                  aria-selected={v === normalized}
                  className={'token-var-picker-row' + (v === normalized ? ' is-active' : '')}
                  onClick={() => pick(v)}
                >
                  <TokenValuePreview token={v} compact refreshTick={themeTick} />
                  <code className="token-var-picker-row-token">{v}</code>
                  <span className="token-var-picker-row-value" title={detail || main}>
                    {main || '—'}
                  </span>
                </button>
              )
            })
          )}
        </div>
        {footerAction ? (
          <div className="primitive-picker-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm primitive-picker-footer-btn"
              onClick={() => {
                footerAction.onClick()
                setOpen(false)
              }}
            >
              {footerAction.label}
            </button>
          </div>
        ) : null}
      </div>,
      document.body,
    )

  return (
    <div className="primitive-picker-root token-var-picker-root">
      <button
        ref={triggerRef}
        type="button"
        className="primitive-picker-trigger token-var-picker-trigger"
        disabled={disabled || (options.length === 0 && !footerAction)}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() =>
          !disabled && (options.length > 0 || footerAction) && setOpen((o) => !o)
        }
      >
        {normalized ? (
          <>
            <TokenValuePreview token={normalized} compact refreshTick={themeTick} />
            <code className="primitive-picker-trigger-token">{normalized}</code>
            {!inList && (
              <span className="token-var-picker-custom-hint" title="Not in bundled token list">
                custom
              </span>
            )}
          </>
        ) : (
          <span className="primitive-picker-placeholder">Choose token…</span>
        )}
        <ChevronDown size={16} className="primitive-picker-chevron" aria-hidden />
      </button>
      {panel}
    </div>
  )
}
