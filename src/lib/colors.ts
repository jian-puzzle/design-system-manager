export interface HueEntry {
  name: string
  hex: string
}

export const DEFAULT_HUE_ORDER = [
  'purple',
  'green',
  'blue',
  'yellow',
  'orange',
  'red',
  'pink',
] as const

export const DEFAULT_HUE_HEXES: Record<string, string> = {
  purple: '#C08FEE',
  green: '#50FAAB',
  blue: '#63C5FF',
  yellow: '#F7DB60',
  orange: '#FC7413',
  red: '#E7366C',
  pink: '#FF63EF',
}

export const HUE_STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const

export type StepPercents = Record<number, number>

export const DEFAULT_STEP_PERCENTS: StepPercents = {
  100: 20,
  200: 40,
  300: 60,
  400: 80,
  600: 80,
  700: 60,
  800: 40,
  900: 20,
}

export function defaultHues(): HueEntry[] {
  return DEFAULT_HUE_ORDER.map((name) => ({ name, hex: DEFAULT_HUE_HEXES[name] }))
}

export function normalizeHex(input: string): string | null {
  if (!input) return null
  let s = input.trim()
  if (!s.startsWith('#')) s = `#${s}`
  if (/^#[0-9a-f]{3}$/i.test(s)) {
    s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
  }
  if (!/^#[0-9a-f]{6}$/i.test(s)) return null
  return s.toUpperCase()
}

export function isValidHueName(name: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(name)
}

export function huesFromJson(json: any): HueEntry[] {
  if (!json || typeof json !== 'object' || !json.hues || typeof json.hues !== 'object') {
    return defaultHues()
  }
  const out: HueEntry[] = []
  for (const [name, value] of Object.entries(json.hues)) {
    const hex = normalizeHex(String(value))
    const slug = name.toLowerCase()
    if (hex && isValidHueName(slug)) {
      out.push({ name: slug, hex })
    }
  }
  return out.length > 0 ? out : defaultHues()
}

function applyHueAllSteps(name: string, hex: string, percents: StepPercents) {
  const root = document.documentElement
  root.style.setProperty(`--${name}-500`, hex)
  for (const step of [100, 200, 300, 400] as const) {
    const pct = percents[step] ?? DEFAULT_STEP_PERCENTS[step]
    root.style.setProperty(
      `--${name}-${step}`,
      `color-mix(in srgb, ${hex} ${pct}%, white)`,
    )
  }
  for (const step of [600, 700, 800, 900] as const) {
    const pct = percents[step] ?? DEFAULT_STEP_PERCENTS[step]
    root.style.setProperty(
      `--${name}-${step}`,
      `color-mix(in srgb, ${hex} ${pct}%, black)`,
    )
  }
}

function clearHueAllSteps(name: string) {
  const root = document.documentElement
  for (const step of HUE_STEPS) {
    root.style.removeProperty(`--${name}-${step}`)
  }
}

/**
 * Apply CSS variables for every hue's nine steps. If `previous` is provided,
 * any hue present in `previous` but missing from `hues` (renamed/deleted)
 * will have its CSS variables cleared. `percents` controls the color-mix
 * ratio per step; falls back to DEFAULT_STEP_PERCENTS when omitted.
 */
export function applyHues(
  hues: HueEntry[],
  previous?: HueEntry[],
  percents: StepPercents = DEFAULT_STEP_PERCENTS,
) {
  if (typeof document === 'undefined') return
  if (previous && previous.length > 0) {
    const current = new Set(hues.map((h) => h.name))
    for (const prev of previous) {
      if (!current.has(prev.name)) clearHueAllSteps(prev.name)
    }
  }
  for (const h of hues) applyHueAllSteps(h.name, h.hex, percents)
}

// ─── Step percents (derived steps) ────────────────────────────────────────

export function defaultStepPercents(): StepPercents {
  return { ...DEFAULT_STEP_PERCENTS }
}

export function stepPercentsFromJson(json: any): StepPercents {
  if (!json || typeof json !== 'object' || !json.stepPercents) {
    return defaultStepPercents()
  }
  const out: StepPercents = {}
  for (const [k, v] of Object.entries(json.stepPercents)) {
    const step = parseInt(String(k), 10)
    const pct = typeof v === 'number' ? v : parseFloat(String(v))
    if (Number.isFinite(step) && step > 0 && step !== 500 && Number.isFinite(pct)) {
      out[step] = pct
    }
  }
  return Object.keys(out).length > 0 ? out : defaultStepPercents()
}

export function buildColorsJsonStepPercents(prevJson: any, percents: StepPercents): any {
  const base = prevJson && typeof prevJson === 'object' ? { ...prevJson } : {}
  const sorted = Object.keys(percents)
    .map((k) => parseInt(k, 10))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b)
  const out: Record<string, number> = {}
  for (const k of sorted) out[String(k)] = percents[k]
  base.stepPercents = out
  // keep the legacy stepFormula + steps fields in sync for downstream consumers
  const formula: Record<string, string> = { '500': 'base' }
  for (const step of sorted) {
    const mixWith = step < 500 ? 'white' : 'black'
    formula[String(step)] = `color-mix(in srgb, base ${percents[step]}%, ${mixWith})`
  }
  base.stepFormula = formula
  base.steps = [...sorted, 500].sort((a, b) => a - b)
  return base
}

/** Replace the `### Derived steps` table in colors.md with one derived from `percents`. */
export function renderColorsMarkdownDerivedSteps(prevMd: string, percents: StepPercents): string {
  const sorted = Object.keys(percents)
    .map((k) => parseInt(k, 10))
    .sort((a, b) => a - b)
  const rows: string[] = []
  for (const step of sorted) {
    const pct = percents[step]
    const mixWith = step < 500 ? 'white' : 'black'
    rows.push(`| \`--H-${step}\` | \`color-mix(in srgb, var(--H-500) ${pct}%, ${mixWith})\` |`)
  }
  // splice in --H-500 at the right position
  const block500 = '| `--H-500` | (base) |'
  const out: string[] = []
  let inserted = false
  for (const r of rows) {
    const stepMatch = /--H-(\d+)/.exec(r)
    const step = stepMatch ? parseInt(stepMatch[1], 10) : NaN
    if (!inserted && step > 500) {
      out.push(block500)
      inserted = true
    }
    out.push(r)
  }
  if (!inserted) out.push(block500)

  const block =
    '### Derived steps\n\n' +
    'For any hue `H` in the table above, the derived steps are defined uniformly:\n\n' +
    '| Token | Definition |\n' +
    '|-------|------------|\n' +
    out.join('\n') +
    '\n'

  const re = /### Derived steps[\s\S]*?(?=\n### |\n## |\n---)/m
  if (re.test(prevMd)) return prevMd.replace(re, block)
  return prevMd
}

// ─── Alpha stops (black + white ramps) ────────────────────────────────────

export const DEFAULT_ALPHA_STOPS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900]

export function defaultAlphaStops(): number[] {
  return [...DEFAULT_ALPHA_STOPS]
}

export function alphaStopsFromJson(json: any): number[] {
  const raw = json?.alpha?.stops
  if (!Array.isArray(raw)) return defaultAlphaStops()
  const cleaned = raw
    .map((v) => (typeof v === 'number' ? v : parseFloat(String(v))))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 1000)
  const dedup = Array.from(new Set(cleaned)).sort((a, b) => a - b)
  return dedup.length > 0 ? dedup : defaultAlphaStops()
}

function alphaForStop(stop: number): number {
  // label / 1000 = alpha (e.g. --white-25 → 0.025)
  return stop / 1000
}

function rgbAlphaCss(r: number, g: number, b: number, alpha: number): string {
  const a = Math.round(alpha * 1000) / 1000
  return `rgb(${r} ${g} ${b} / ${a})`
}

function applyAlphaTone(tone: 'black' | 'white', stops: number[]) {
  const root = document.documentElement
  const rgb = tone === 'black' ? [0, 0, 0] : [255, 255, 255]
  for (const stop of stops) {
    root.style.setProperty(`--${tone}-${stop}`, rgbAlphaCss(rgb[0], rgb[1], rgb[2], alphaForStop(stop)))
  }
}

function clearAlphaTone(tone: 'black' | 'white', stops: number[]) {
  const root = document.documentElement
  for (const stop of stops) {
    root.style.removeProperty(`--${tone}-${stop}`)
  }
}

export function applyAlphaStops(stops: number[], previous?: number[]) {
  if (typeof document === 'undefined') return
  if (previous && previous.length > 0) {
    const current = new Set(stops)
    const removed = previous.filter((s) => !current.has(s))
    if (removed.length > 0) {
      clearAlphaTone('black', removed)
      clearAlphaTone('white', removed)
    }
  }
  applyAlphaTone('black', stops)
  applyAlphaTone('white', stops)
}

export function buildColorsJsonAlphaStops(prevJson: any, stops: number[]): any {
  const base = prevJson && typeof prevJson === 'object' ? { ...prevJson } : {}
  const alpha = base.alpha && typeof base.alpha === 'object' ? { ...base.alpha } : {}
  alpha.stops = [...stops].sort((a, b) => a - b)
  base.alpha = alpha
  return base
}

function renderAlphaTable(tone: 'black' | 'white', stops: number[]): string {
  const hex = tone === 'black' ? '#000000' : '#FFFFFF'
  const rgb = tone === 'black' ? '0 0 0' : '255 255 255'
  const rows: string[] = [`| \`--${tone}\` | \`${hex}\` |`]
  const sorted = [...stops].sort((a, b) => b - a)
  for (const stop of sorted) {
    const a = alphaForStop(stop)
    rows.push(`| \`--${tone}-${stop}\` | \`rgb(${rgb} / ${a.toFixed(stop < 100 ? 3 : 2)})\` |`)
  }
  return rows.join('\n')
}

/** Replace both `## Black` and `## White` alpha tables in colors.md from `stops`. */
export function renderColorsMarkdownAlpha(prevMd: string, stops: number[]): string {
  const blackBlock =
    '## Black\n\n' +
    'Solid black plus an alpha ramp. Convention: **label \u00f7 10 = percent**. So `--black-900` is 90%, `--black-25` is 2.5%.\n\n' +
    '| Token | Value |\n' +
    '|-------|-------|\n' +
    renderAlphaTable('black', stops) +
    '\n'

  const whiteBlock =
    '## White\n\n' +
    'Solid white plus an alpha ramp. Same `label \u00f7 10 = percent` convention.\n\n' +
    '| Token | Value |\n' +
    '|-------|-------|\n' +
    renderAlphaTable('white', stops) +
    '\n'

  let out = prevMd
  const blackRe = /## Black[\s\S]*?(?=\n## |\n---)/m
  if (blackRe.test(out)) out = out.replace(blackRe, blackBlock)
  const whiteRe = /## White[\s\S]*?(?=\n## |\n---)/m
  if (whiteRe.test(out)) out = out.replace(whiteRe, whiteBlock)
  return out
}

export function buildColorsJson(prevJson: any, hues: HueEntry[]): any {
  const base = prevJson && typeof prevJson === 'object' ? { ...prevJson } : {}
  const hueMap: Record<string, string> = {}
  for (const h of hues) hueMap[h.name] = h.hex
  base.hues = hueMap
  return base
}

// ─── Neutrals ──────────────────────────────────────────────────────────────

export interface NeutralEntry {
  name: string
  hex: string
}

export const DEFAULT_NEUTRALS: NeutralEntry[] = [
  { name: 'neutral', hex: '#121221' },
  { name: 'neutral-subdue', hex: '#171629' },
]

export function defaultNeutrals(): NeutralEntry[] {
  return DEFAULT_NEUTRALS.map((n) => ({ ...n }))
}

export function neutralsFromJson(json: any): NeutralEntry[] {
  if (!json || typeof json !== 'object' || !json.neutrals || typeof json.neutrals !== 'object') {
    return defaultNeutrals()
  }
  const out: NeutralEntry[] = []
  for (const [name, value] of Object.entries(json.neutrals)) {
    const hex = normalizeHex(String(value))
    const slug = name.toLowerCase()
    if (hex && isValidHueName(slug)) {
      out.push({ name: slug, hex })
    }
  }
  return out.length > 0 ? out : defaultNeutrals()
}

export function applyNeutrals(neutrals: NeutralEntry[], previous?: NeutralEntry[]) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (previous && previous.length > 0) {
    const current = new Set(neutrals.map((n) => n.name))
    for (const prev of previous) {
      if (!current.has(prev.name)) root.style.removeProperty(`--${prev.name}`)
    }
  }
  for (const n of neutrals) root.style.setProperty(`--${n.name}`, n.hex)
}

export function buildColorsJsonNeutrals(prevJson: any, neutrals: NeutralEntry[]): any {
  const base = prevJson && typeof prevJson === 'object' ? { ...prevJson } : {}
  const map: Record<string, string> = {}
  for (const n of neutrals) map[n.name] = n.hex
  base.neutrals = map
  return base
}

/**
 * Replace the `## Neutral` section's table in colors.md with one derived from
 * the current neutrals list.
 */
export function renderColorsMarkdownNeutrals(prevMd: string, neutrals: NeutralEntry[]): string {
  const tableLines = neutrals
    .map((n) => `| \`--${n.name}\` | \`${n.hex}\` |`)
    .join('\n')
  const block =
    '## Neutral\n\n' +
    'Tinted dark surface values used for the dark-theme app background. Not a full ramp — just two opaque values.\n\n' +
    '| Token | Value |\n' +
    '|-------|-------|\n' +
    tableLines +
    '\n'

  const re = /## Neutral[\s\S]*?(?=\n## |\n---)/m
  if (re.test(prevMd)) return prevMd.replace(re, block)
  return (prevMd ? prevMd.trimEnd() + '\n\n' : '') + block
}

/**
 * Replace the "Base values" table in colors.md with one derived from `hues`.
 */
export function renderColorsMarkdown(prevMd: string, hues: HueEntry[]): string {
  const tableLines = hues.map((h) => `| \`--${h.name}-500\` | \`${h.hex}\` |`).join('\n')
  const block =
    '### Base values\n\n' +
    '| Token | Value |\n' +
    '|-------|-------|\n' +
    `${tableLines}\n\n`

  const re = /### Base values[\s\S]*?(?=\n### |\n## |\n---)/m
  if (re.test(prevMd)) return prevMd.replace(re, block)
  return (prevMd ? prevMd.trimEnd() + '\n\n' : '') + block
}
