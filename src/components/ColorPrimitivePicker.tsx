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
import { parseVarMapping } from '../lib/themeTokens'
import {
  computeFloatingPickerPanelStyle,
  lockBodyScroll,
} from '../lib/floatingPickerPosition'

interface Props {
  value: string
  onChange: (v: string) => void
  primitives: string[]
  disabled?: boolean
}

function groupPrimitiveOptions(vars: string[]) {
  const sorted = [...vars].sort((a, b) => a.localeCompare(b))
  const neutrals: string[] = []
  const bases: string[] = []
  const blackA: string[] = []
  const whiteA: string[] = []
  const byHue: Record<string, string[]> = {}
  for (const v of sorted) {
    if (v.startsWith('--neutral')) neutrals.push(v)
    else if (v === '--black' || v === '--white') bases.push(v)
    else if (/^--black-\d+$/.test(v)) blackA.push(v)
    else if (/^--white-\d+$/.test(v)) whiteA.push(v)
    else {
      const m = v.match(/^--([a-z]+)-(\d+)$/)
      if (m) {
        const h = m[1]!
        if (!byHue[h]) byHue[h] = []
        byHue[h].push(v)
      }
    }
  }
  const out: { label: string; vars: string[] }[] = []
  if (neutrals.length) out.push({ label: 'Neutrals', vars: neutrals })
  if (bases.length) out.push({ label: 'Black & white', vars: bases })
  if (blackA.length) out.push({ label: 'Black alpha', vars: blackA })
  if (whiteA.length) out.push({ label: 'White alpha', vars: whiteA })
  for (const h of Object.keys(byHue).sort()) {
    out.push({ label: h.charAt(0).toUpperCase() + h.slice(1), vars: byHue[h]! })
  }
  return out
}

export function ColorPrimitivePicker({ value, onChange, primitives, disabled }: Props) {
  const inner = parseVarMapping(value) ?? ''
  const validInner = inner && primitives.includes(inner) ? inner : ''
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({})

  const groups = useMemo(() => groupPrimitiveOptions(primitives), [primitives])
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return groups
    return groups
      .map((g) => ({
        label: g.label,
        vars: g.vars.filter((v) => v.toLowerCase().includes(s)),
      }))
      .filter((g) => g.vars.length > 0)
  }, [groups, q])

  const totalMatches = useMemo(
    () => filtered.reduce((n, g) => n + g.vars.length, 0),
    [filtered],
  )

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
        minPanelWidth: 280,
        maxPanelWidth: 420,
      }),
    )
  }, [open, q, totalMatches, primitives.length])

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
    onChange(`var(${token})`)
    setOpen(false)
  }

  const panel =
    open &&
    createPortal(
      <div
        ref={panelRef}
        className="primitive-picker-panel"
        style={panelStyle}
        role="listbox"
        aria-label="Color primitives"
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
          {totalMatches === 0 ? (
            <div className="primitive-picker-empty">No tokens match “{q.trim()}”.</div>
          ) : (
            filtered.map((g) => (
              <div key={g.label} className="primitive-picker-group">
                <div className="primitive-picker-group-label">{g.label}</div>
                {g.vars.map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="option"
                    aria-selected={v === validInner}
                    className={'primitive-picker-row' + (v === validInner ? ' is-active' : '')}
                    onClick={() => pick(v)}
                  >
                    <span
                      className="primitive-picker-swatch"
                      style={{ background: `var(${v})` }}
                      aria-hidden
                    />
                    <code className="primitive-picker-token">{v}</code>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>,
      document.body,
    )

  return (
    <div className="primitive-picker-root">
      <button
        ref={triggerRef}
        type="button"
        className="primitive-picker-trigger"
        disabled={disabled || primitives.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && primitives.length > 0 && setOpen((o) => !o)}
      >
        {validInner ? (
          <>
            <span
              className="primitive-picker-trigger-swatch"
              style={{ background: `var(${validInner})` }}
              aria-hidden
            />
            <code className="primitive-picker-trigger-token">{validInner}</code>
          </>
        ) : (
          <span className="primitive-picker-placeholder">Choose color…</span>
        )}
        <ChevronDown size={16} className="primitive-picker-chevron" aria-hidden />
      </button>
      {panel}
    </div>
  )
}
