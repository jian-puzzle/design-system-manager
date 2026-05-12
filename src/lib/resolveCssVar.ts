import tokensCssRaw from '../styles/tokens.css?raw'

function normalizeVarName(varName: string): string {
  const t = varName.trim()
  if (!t) return ''
  return t.startsWith('--') ? t : `--${t}`
}

const TOKENS_CSS = tokensCssRaw.replace(/\r\n/g, '\n')

function indexOfDarkThemeBlock(css: string): number {
  const candidates = [':root,\n[data-theme="dark"]', ':root,[data-theme="dark"]']
  for (const c of candidates) {
    const i = css.indexOf(c)
    if (i !== -1) return i
  }
  const m = css.match(/:root\s*,\s*\[data-theme=["']dark["']\s*\]/)
  return m && m.index !== undefined ? m.index : -1
}

function parseVarRefAssignments(cssChunk: string, into: Map<string, string>): void {
  const re = /(--[\w-]+)\s*:\s*var\(\s*(--[\w-]+)\s*\)\s*;/g
  let m: RegExpExecArray | null
  while ((m = re.exec(cssChunk)) !== null) {
    into.set(m[1], m[2])
  }
}

/**
 * Single-step `var(--y)` refs from bundled `tokens.css` (primitives + dark theme + optional
 * light overrides). Used when the DOM no longer exposes `var(--*)` text (some engines resolve
 * custom properties to literals in getPropertyValue).
 */
function buildTokensVarRefMap(): Map<string, string> {
  const map = new Map<string, string>()
  const idxDark = indexOfDarkThemeBlock(TOKENS_CSS)
  const idxLight = TOKENS_CSS.indexOf('[data-theme="light"]')
  if (idxDark === -1) {
    parseVarRefAssignments(TOKENS_CSS, map)
    return map
  }
  const primitives = TOKENS_CSS.slice(0, idxDark)
  const darkPart = idxLight === -1 ? TOKENS_CSS.slice(idxDark) : TOKENS_CSS.slice(idxDark, idxLight)
  const lightPart = idxLight === -1 ? '' : TOKENS_CSS.slice(idxLight)

  parseVarRefAssignments(primitives, map)
  parseVarRefAssignments(darkPart, map)
  const theme =
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') || 'dark' : 'dark'
  if (theme === 'light' && lightPart.trim()) {
    parseVarRefAssignments(lightPart, map)
  }
  return map
}

function followVarRefMap(start: string, map: Map<string, string>): string {
  let current = start
  const seen = new Set<string>()
  for (let i = 0; i < 48; i++) {
    if (seen.has(current)) return current
    seen.add(current)
    const next = map.get(current)
    if (!next) return current
    current = next
  }
  return current
}

function followDomVarChain(start: string): string {
  let current = normalizeVarName(start)
  if (!current || current === '--') return current
  const seen = new Set<string>()
  for (let i = 0; i < 32; i++) {
    if (seen.has(current)) return current
    seen.add(current)
    const raw =
      typeof document !== 'undefined'
        ? getComputedStyle(document.documentElement).getPropertyValue(current).trim()
        : ''
    if (!raw) return current
    const m = raw.match(/^var\(\s*(--[\w-]+)\s*\)(?:\s*,\s*[^)]*)?$/i)
    if (m?.[1]) {
      current = m[1]
      continue
    }
    return current
  }
  return current
}

/** Read custom property value from `:root` / `documentElement` (inherits theme). */
export function resolveCssVariableOnRoot(varName: string): string {
  if (typeof document === 'undefined') return ''
  const n = normalizeVarName(varName)
  if (!n) return ''
  return getComputedStyle(document.documentElement).getPropertyValue(n).trim()
}

/**
 * Last token in a `var(--*)` chain for **display** (e.g. `--green-500` instead of `--accent-positive-base`).
 * Tries the live DOM first, then parses `tokens.css` so it still works when `getPropertyValue` returns a
 * resolved color instead of `var(--…)`.
 */
export function resolveDeclaredColorTokenForDisplay(varName: string): string {
  const start = normalizeVarName(varName)
  if (!start || start === '--') return start

  const fromDom = followDomVarChain(start)
  if (fromDom !== start) return fromDom

  const fromTokens = followVarRefMap(start, buildTokensVarRefMap())
  return fromTokens !== start ? fromTokens : start
}

export function resolveCssVariableComputed(varName: string): string {
  if (typeof document === 'undefined') return ''
  const n = normalizeVarName(varName)
  if (!n) return ''
  const direct = getComputedStyle(document.documentElement).getPropertyValue(n).trim()
  if (direct && !/var\s*\(/i.test(direct)) return direct

  const root = document.documentElement
  const probe = document.createElement('span')
  probe.setAttribute('data-css-var-probe', '')
  probe.style.cssText = `position:absolute;left:-99999px;top:0;width:4px;height:4px;visibility:hidden;pointer-events:none;background:var(${n});border:0;padding:0;margin:0;`
  root.appendChild(probe)
  const bg = getComputedStyle(probe).backgroundColor
  root.removeChild(probe)
  if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg

  const probe2 = document.createElement('span')
  probe2.setAttribute('data-css-var-probe', '')
  probe2.style.cssText = `position:absolute;left:-99999px;color:var(${n});border:0;padding:0;margin:0;`
  root.appendChild(probe2)
  const col = getComputedStyle(probe2).color
  root.removeChild(probe2)
  if (col && col !== 'rgba(0, 0, 0, 0)') return col

  const probe3 = document.createElement('span')
  probe3.setAttribute('data-css-var-probe', '')
  probe3.style.cssText = `position:absolute;left:-99999px;width:12px;height:var(${n});min-height:0;visibility:hidden;border:0;padding:0;margin:0;box-sizing:border-box;`
  root.appendChild(probe3)
  const h = getComputedStyle(probe3).height
  root.removeChild(probe3)
  if (h && h !== 'auto' && h !== '0px') return h

  return direct
}

export type ResolvedTokenKind = 'color' | 'dimension' | 'number' | 'other'

export function classifyResolvedValue(resolved: string): ResolvedTokenKind {
  const t = resolved.trim().toLowerCase()
  if (!t) return 'other'
  if (/^#[0-9a-f]{3,8}$/i.test(t)) return 'color'
  if (/^(rgb|rgba|hsl|hsla|color|oklch|oklab|lab|lch)\(/.test(t)) return 'color'
  if (/^color-mix\(/.test(t)) return 'color'
  if (/^-?[\d.]+\s*(px|rem|em|%|vh|vw|deg|rad|turn|ms|s)\b/.test(t)) return 'dimension'
  if (/^-?[\d.]+$/.test(t)) return 'number'
  if (/^(true|false)$/.test(t)) return 'other'
  return 'other'
}

export function truncateResolved(s: string, max = 44): string {
  const t = s.trim()
  if (t.length <= max) return t
  return `${t.slice(0, max - 1)}…`
}

/** Assumed root font size (px) for rem → px hints in the UI (16px base in design-system docs). */
export const REM_ROOT_FONT_SIZE_PX = 16

/**
 * Appends ` · Npx` after each `…rem` length that is not already followed by a px hint.
 * For display only (token tables, tooltips).
 */
export function augmentRemWithPx(resolved: string): string {
  const t = resolved.trim()
  if (!t || !/rem\b/i.test(t)) return t
  return t.replace(
    /([+-]?(?:\d+\.\d+|\d+\.|\.\d+|\d+))\s*rem(?!\s*·\s*\d+px)\b/gi,
    (full, numPart: string) => {
      const n = parseFloat(numPart)
      if (!Number.isFinite(n)) return full
      return `${full} · ${Math.round(n * REM_ROOT_FONT_SIZE_PX)}px`
    },
  )
}

/** Convert `rgb()` / `rgba()` to `#RRGGBB` (drops alpha). */
export function rgbStringToHex(rgb: string): string | null {
  const m = rgb.trim().match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i)
  if (!m) return null
  const r = Math.round(Number(m[1]))
  const g = Math.round(Number(m[2]))
  const b = Math.round(Number(m[3]))
  if (![r, g, b].every((x) => Number.isFinite(x) && x >= 0 && x <= 255)) return null
  return (
    '#' +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  )
}

export function formatResolvedForTable(varName: string): { main: string; detail: string } {
  const computed = resolveCssVariableComputed(varName)
  if (!computed) return { main: '—', detail: '' }
  const kind = classifyResolvedValue(computed)
  if (kind === 'color') {
    if (/^#[0-9a-f]{3,8}$/i.test(computed.trim())) {
      const h = computed.trim().toUpperCase()
      return { main: h, detail: h }
    }
    const hex = rgbStringToHex(computed)
    if (hex) {
      const H = hex.toUpperCase()
      return { main: H, detail: computed.trim() }
    }
    return { main: truncateResolved(computed, 40), detail: computed.trim() }
  }
  if (kind === 'dimension') {
    const augmented = augmentRemWithPx(computed)
    return { main: truncateResolved(augmented, 56), detail: augmented }
  }
  if (kind === 'number') {
    return { main: truncateResolved(computed, 36), detail: computed.trim() }
  }
  return { main: truncateResolved(computed, 48), detail: computed.trim() }
}
