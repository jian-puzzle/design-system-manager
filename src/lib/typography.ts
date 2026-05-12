import { isValidScaleName, isValidScaleValue, sliceMarkdownSection } from './scales'

export interface TypeScaleRow {
  name: string
  size: string
  lineHeight: string
  use: string
}

export interface FontWeightRow {
  name: string
  value: string
  use: string
}

export interface FontFamilyRow {
  name: string
  value: string
  use: string
}

export interface TypographySnapshot {
  scaleKeys: string[]
  weightKeys: string[]
  fontKeys: string[]
}

const DEFAULT_SCALE_USE: Record<string, string> = {
  header: 'Hero / page titles.',
  title: 'Section and card titles.',
  body: 'Body copy, default text.',
  label: 'Labels, captions, metadata.',
}

const DEFAULT_WEIGHT_USE: Record<string, string> = {
  regular: 'Default body weight.',
  medium: 'Subtle emphasis; titles, labels.',
  semibold: 'Strong emphasis; hero headings.',
}

const DEFAULT_FONT_USE: Record<string, string> = {
  sans: 'Default UI font; everything that is not code.',
  mono: 'Code blocks, IDs, token names.',
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function padCell(s: string, w: number): string {
  return s + ' '.repeat(Math.max(0, w - s.length))
}

function stripCell(s: string): string {
  return s.trim().replace(/^`+|`+$/g, '')
}

/** Parse `## Scale` markdown table → use text keyed by step name (header, title, …). */
export function parseScaleUses(md: string): Record<string, string> {
  const out: Record<string, string> = {}
  const section = sliceMarkdownSection(md, 'Scale')
  if (!section) return out
  for (const line of section.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) continue
    const cells = t.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.length < 4) continue
    if (/^token$/i.test(stripCell(cells[0] ?? ''))) continue
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const name = stripCell(cells[0] ?? '')
    if (!name || !isValidScaleName(name)) continue
    out[name] = cells[3] ?? ''
  }
  return out
}

/** Parse `## Weights` table → use keyed by weight name. */
export function parseWeightsUses(md: string): Record<string, string> {
  const out: Record<string, string> = {}
  const section = sliceMarkdownSection(md, 'Weights')
  if (!section) return out
  for (const line of section.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) continue
    const cells = t.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.length < 3) continue
    if (/^token$/i.test(stripCell(cells[0] ?? ''))) continue
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const name = stripCell(cells[0] ?? '')
    if (!name || !isValidScaleName(name)) continue
    out[name] = cells[2] ?? ''
  }
  return out
}

/** Parse `## Families` table if present; otherwise empty. */
export function parseFontsUses(md: string): Record<string, string> {
  const out: Record<string, string> = {}
  const section = sliceMarkdownSection(md, 'Families')
  if (!section) return out
  for (const line of section.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) continue
    const cells = t.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.length < 3) continue
    if (/^token$/i.test(stripCell(cells[0] ?? ''))) continue
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const name = stripCell(cells[0] ?? '')
    if (!name || !isValidScaleName(name)) continue
    out[name] = cells[2] ?? ''
  }
  return out
}

export function typeScaleRowsFromJson(json: any, md?: string): TypeScaleRow[] {
  const scale = json?.scale
  const uses = { ...DEFAULT_SCALE_USE, ...parseScaleUses(md ?? '') }
  if (!scale || typeof scale !== 'object') return []
  return Object.entries(scale)
    .filter(([, v]) => v && typeof v === 'object')
    .map(([name, v]) => {
      const o = v as { size?: string; lineHeight?: string }
      return {
        name,
        size: String(o.size ?? ''),
        lineHeight: String(o.lineHeight ?? ''),
        use: uses[name] ?? '',
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function weightRowsFromJson(json: any, md?: string): FontWeightRow[] {
  const w = json?.weights
  const uses = { ...DEFAULT_WEIGHT_USE, ...parseWeightsUses(md ?? '') }
  if (!w || typeof w !== 'object') return []
  return Object.entries(w)
    .filter(([, v]) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== ''))
    .map(([name, v]) => ({
      name,
      value: String(typeof v === 'number' ? v : parseInt(String(v), 10) || v),
      use: uses[name] ?? '',
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function fontRowsFromJson(json: any, md?: string): FontFamilyRow[] {
  const f = json?.fonts
  const uses = { ...DEFAULT_FONT_USE, ...parseFontsUses(md ?? '') }
  if (!f || typeof f !== 'object') return []
  return Object.entries(f)
    .filter(([, v]) => typeof v === 'string')
    .map(([name, v]) => ({
      name,
      value: String(v),
      use: uses[name] ?? '',
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function snapshotTypographyKeys(json: any): TypographySnapshot {
  return {
    scaleKeys: Object.keys(json?.scale ?? {}),
    weightKeys: Object.keys(json?.weights ?? {}),
    fontKeys: Object.keys(json?.fonts ?? {}),
  }
}

export function applyTypography(json: any, previous?: TypographySnapshot): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const scale = json?.scale && typeof json.scale === 'object' ? json.scale : {}
  const weights = json?.weights && typeof json.weights === 'object' ? json.weights : {}
  const fonts = json?.fonts && typeof json.fonts === 'object' ? json.fonts : {}

  if (previous?.scaleKeys) {
    for (const k of previous.scaleKeys) {
      if (!(k in scale)) {
        root.style.removeProperty(`--type-${k}-size`)
        root.style.removeProperty(`--type-${k}-lh`)
      }
    }
  }
  for (const [k, v] of Object.entries(scale)) {
    if (!v || typeof v !== 'object') continue
    const o = v as { size?: string; lineHeight?: string }
    if (typeof o.size === 'string') root.style.setProperty(`--type-${k}-size`, o.size)
    if (typeof o.lineHeight === 'string') root.style.setProperty(`--type-${k}-lh`, o.lineHeight)
  }

  if (previous?.weightKeys) {
    for (const k of previous.weightKeys) {
      if (!(k in weights)) root.style.removeProperty(`--font-${k}`)
    }
  }
  for (const [k, v] of Object.entries(weights)) {
    root.style.setProperty(`--font-${k}`, String(v))
  }

  if (previous?.fontKeys) {
    for (const k of previous.fontKeys) {
      if (!(k in fonts)) root.style.removeProperty(`--font-${k}`)
    }
  }
  for (const [k, v] of Object.entries(fonts)) {
    if (typeof v === 'string') root.style.setProperty(`--font-${k}`, v)
  }
}

export function buildTypographyJson(
  prevJson: any,
  scale: TypeScaleRow[],
  weights: FontWeightRow[],
  fonts: FontFamilyRow[],
): Record<string, unknown> {
  const base =
    prevJson && typeof prevJson === 'object' && !Array.isArray(prevJson)
      ? { ...prevJson }
      : { name: 'Typography', description: '' }
  const scaleObj: Record<string, { size: string; lineHeight: string }> = {}
  for (const r of scale) {
    scaleObj[r.name] = { size: r.size.trim(), lineHeight: r.lineHeight.trim() }
  }
  const wobj: Record<string, number> = {}
  for (const r of weights) {
    const n = parseInt(r.value, 10)
    wobj[r.name] = Number.isFinite(n) ? n : 400
  }
  const fobj: Record<string, string> = {}
  for (const r of fonts) {
    fobj[r.name] = r.value.trim()
  }
  base.scale = scaleObj
  base.weights = wobj
  base.fonts = fobj
  return base as Record<string, unknown>
}

function replaceFirstTableInSection(prevMd: string, sectionHeading: string, tableBlock: string): string {
  const escaped = escapeRe(sectionHeading)
  const sectionRe = new RegExp(
    `(##\\s+${escaped}[^\\n]*\\n(?:[^|][^\\n]*\\n)*?)\\|[^\\n]+\\|\\s*\\n\\|[\\s:|-]+\\|\\s*\\n(?:\\|[^\\n]+\\|\\s*\\n)+`,
    'im',
  )
  if (sectionRe.test(prevMd)) return prevMd.replace(sectionRe, `$1${tableBlock}`)
  const sectionEndRe = new RegExp(
    `(##\\s+${escaped}[^\\n]*\\n(?:[^\\n]*\\n)*?)(?=\\n##\\s|$)`,
    'im',
  )
  if (sectionEndRe.test(prevMd)) return prevMd.replace(sectionEndRe, `$1\n${tableBlock}\n`)
  const insertion = `\n## ${sectionHeading}\n\n${tableBlock}\n`
  const h1Re = /^(#\s[^\n]*\n)/m
  return h1Re.test(prevMd) ? prevMd.replace(h1Re, `$1${insertion}`) : (prevMd ? prevMd + '\n' : '') + insertion
}

export function renderTypographyScaleMd(prevMd: string, rows: TypeScaleRow[]): string {
  const headers = ['Token', 'Size', 'Line height', 'Use'] as const
  const widths: [number, number, number, number] = [
    Math.max(headers[0].length, ...rows.map((r) => r.name.length + 2)),
    Math.max(headers[1].length, ...rows.map((r) => r.size.length + 2)),
    Math.max(headers[2].length, ...rows.map((r) => r.lineHeight.length + 2)),
    Math.max(headers[3].length, ...rows.map((r) => (r.use ?? '').length)),
  ]
  const lines: string[] = []
  lines.push(
    `| ${padCell(headers[0], widths[0])} | ${padCell(headers[1], widths[1])} | ${padCell(headers[2], widths[2])} | ${padCell(headers[3], widths[3])} |`,
  )
  lines.push(
    `| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} | ${'-'.repeat(widths[2])} | ${'-'.repeat(widths[3])} |`,
  )
  for (const r of rows) {
    lines.push(
      `| ${padCell('`' + r.name + '`', widths[0])} | ${padCell('`' + r.size + '`', widths[1])} | ${padCell('`' + r.lineHeight + '`', widths[2])} | ${padCell(r.use ?? '', widths[3])} |`,
    )
  }
  return replaceFirstTableInSection(prevMd, 'Scale', lines.join('\n') + '\n')
}

export function renderTypographyWeightsMd(prevMd: string, rows: FontWeightRow[]): string {
  const headers = ['Token', 'Value', 'Use'] as const
  const widths: [number, number, number] = [
    Math.max(headers[0].length, ...rows.map((r) => r.name.length + 2)),
    Math.max(headers[1].length, ...rows.map((r) => r.value.length)),
    Math.max(headers[2].length, ...rows.map((r) => (r.use ?? '').length)),
  ]
  const lines: string[] = []
  lines.push(`| ${padCell(headers[0], widths[0])} | ${padCell(headers[1], widths[1])} | ${padCell(headers[2], widths[2])} |`)
  lines.push(`| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} | ${'-'.repeat(widths[2])} |`)
  for (const r of rows) {
    lines.push(
      `| ${padCell('`' + r.name + '`', widths[0])} | ${padCell(r.value.trim(), widths[1])} | ${padCell(r.use ?? '', widths[2])} |`,
    )
  }
  return replaceFirstTableInSection(prevMd, 'Weights', lines.join('\n') + '\n')
}

/** Replace `## Families` body with intro line + table (supports prior bullet-only sections). */
export function renderTypographyFamiliesMd(prevMd: string, rows: FontFamilyRow[]): string {
  const headers = ['Token', 'Value', 'Use'] as const
  const widths: [number, number, number] = [
    Math.max(headers[0].length, ...rows.map((r) => r.name.length + 2)),
    Math.max(headers[1].length, ...rows.map((r) => r.value.length + 2)),
    Math.max(headers[2].length, ...rows.map((r) => (r.use ?? '').length)),
  ]
  const lines: string[] = []
  lines.push(`| ${padCell(headers[0], widths[0])} | ${padCell(headers[1], widths[1])} | ${padCell(headers[2], widths[2])} |`)
  lines.push(`| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} | ${'-'.repeat(widths[2])} |`)
  for (const r of rows) {
    lines.push(
      `| ${padCell('`' + r.name + '`', widths[0])} | ${padCell('`' + r.value + '`', widths[1])} | ${padCell(r.use ?? '', widths[2])} |`,
    )
  }
  const tableBlock = lines.join('\n') + '\n'
  const body = `Sans for UI copy; mono for code and token names.\n\n${tableBlock}`
  const escaped = escapeRe('Families')
  const blockRe = new RegExp(
    `(##\\s+${escaped}\\s*\\n)([\\s\\S]*?)(?=\\n##\\s+Tracking\\b|$)`,
    'im',
  )
  if (blockRe.test(prevMd)) return prevMd.replace(blockRe, `$1${body}`)
  return `${prevMd.trimEnd()}\n\n## Families\n\n${body}`
}

export function isValidFontWeightValue(s: string): boolean {
  const n = parseInt(s.trim(), 10)
  return Number.isFinite(n) && n >= 100 && n <= 900 && n % 50 === 0
}

export function isNonEmptyString(s: string): boolean {
  return s.trim().length > 0
}
