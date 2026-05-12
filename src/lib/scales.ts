// Helpers for scale-style token files (radius, spacing, sizing) where each
// token is a `name → value` pair plus an optional `Use` description in the
// sibling markdown table. The on-disk JSON has shape:
//
// { "name": "Radius", "description": "...", "scale": { "name": "value", ... } }
//
// And the markdown documents the same scale via a 3-column table:
//
// | Token | Value | Use |
//
// `RadiusEditor` (and future `SpacingEditor` / `SizingEditor`) use these
// helpers to keep both files in sync and update the runtime CSS variables.

export interface ScaleEntry {
  name: string
  value: string
  use?: string
}

export function isValidScaleName(name: string): boolean {
  return /^[a-z0-9][a-z0-9-]*$/.test(name)
}

const VALID_VALUE_UNIT = /^[+-]?(\d+(\.\d+)?|\.\d+)(rem|em|px|%)?$|^0$/i

/** True if `value` is a single CSS length we can confidently render in a swatch. */
export function isValidScaleValue(value: string): boolean {
  return VALID_VALUE_UNIT.test(value.trim())
}

export function entriesFromJson(json: any, key: string = 'scale'): ScaleEntry[] {
  const obj = json?.[key]
  if (!obj || typeof obj !== 'object') return []
  return Object.entries(obj)
    .filter(([, v]) => typeof v === 'string')
    .map(([name, value]) => ({ name, value: String(value) }))
}

/**
 * Parse a use/usage column from any markdown table. The use is taken to be the
 * LAST cell in each row (after the token name in the first cell). Works for
 * 2-, 3-, or 4-column tables; if the last cell is just a code value it's
 * ignored. If `sectionHeading` is given, only rows under that heading are read.
 */
export function usesFromMarkdown(md: string, sectionHeading?: string): Record<string, string> {
  const out: Record<string, string> = {}
  if (!md) return out
  const scoped = sectionHeading ? sliceMarkdownSection(md, sectionHeading) : md
  if (!scoped) return out
  for (const line of scoped.split('\n')) {
    if (!line.trim().startsWith('|')) continue
    const cells = line.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.length < 2) continue
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const nameMatch = cells[0].match(/^`?([a-z0-9][a-z0-9-]*)`?$/)
    if (!nameMatch) continue
    const name = nameMatch[1]
    if (cells.length === 2) continue
    const last = cells[cells.length - 1]
    if (!last) continue
    if (/^`[^`]+`$/.test(last)) continue
    if (last === '—' || last === '-' || last === '–') continue
    out[name] = last
  }
  return out
}

/** Return the substring of `md` between `## sectionHeading` and the next `## ` (or end). */
export function sliceMarkdownSection(md: string, sectionHeading: string): string {
  const escaped = sectionHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`(^|\\n)##\\s+${escaped}\\s*\\n([\\s\\S]*?)(?=\\n##\\s|$)`, 'i')
  const m = re.exec(md)
  return m ? m[2] : ''
}

/** One `## …` block: title (without hashes) and body up to the next `##` or EOF. */
export interface MarkdownLevel2Section {
  title: string
  body: string
}

/** Split markdown on level-2 headings (order preserved). */
export function splitMarkdownLevel2Sections(md: string): MarkdownLevel2Section[] {
  if (!md) return []
  const normalized = md.replace(/\r\n/g, '\n')
  const re = /(^|\n)##\s+([^\n]+)\n/gm
  const hits: { title: string; contentStart: number; absStart: number }[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(normalized)) !== null) {
    hits.push({
      title: m[2].trim(),
      absStart: m.index,
      contentStart: m.index + m[0].length,
    })
  }
  const out: MarkdownLevel2Section[] = []
  for (let i = 0; i < hits.length; i++) {
    const end = i + 1 < hits.length ? hits[i + 1].absStart : normalized.length
    out.push({ title: hits[i].title, body: normalized.slice(hits[i].contentStart, end) })
  }
  return out
}

export function entriesWithUses(
  json: any,
  md: string,
  key: string = 'scale',
  sectionHeading?: string,
): ScaleEntry[] {
  const base = entriesFromJson(json, key)
  const uses = usesFromMarkdown(md, sectionHeading)
  return base.map((e) => ({ ...e, use: uses[e.name] ?? '' }))
}

export function applyScale(prefix: string, entries: ScaleEntry[], previous?: ScaleEntry[]) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (previous && previous.length > 0) {
    const current = new Set(entries.map((e) => e.name))
    for (const p of previous) {
      if (!current.has(p.name)) {
        root.style.removeProperty(`--${prefix}-${p.name}`)
      }
    }
  }
  for (const e of entries) {
    root.style.setProperty(`--${prefix}-${e.name}`, e.value)
  }
}

export function buildJsonScale(prevJson: any, entries: ScaleEntry[], key: string = 'scale'): any {
  const base = prevJson && typeof prevJson === 'object' ? { ...prevJson } : {}
  const out: Record<string, string> = {}
  for (const e of entries) out[e.name] = e.value
  base[key] = out
  return base
}

/**
 * Render a 3-column markdown table replacing an existing one in `prevMd`. When
 * `sectionHeading` is given the replacement is scoped to the table that follows
 * `## {sectionHeading}`. Otherwise the first table in the file is replaced.
 */
export function renderScaleMarkdownTable(
  prevMd: string,
  entries: ScaleEntry[],
  headers: [string, string, string] = ['Token', 'Value', 'Use'],
  sectionHeading?: string,
): string {
  const widths: [number, number, number] = [
    Math.max(headers[0].length, ...entries.map((e) => e.name.length + 2)),
    Math.max(headers[1].length, ...entries.map((e) => e.value.length + 2)),
    Math.max(headers[2].length, ...entries.map((e) => (e.use ?? '').length)),
  ]
  const pad = (s: string, w: number) => s + ' '.repeat(Math.max(0, w - s.length))
  const rows: string[] = []
  rows.push(`| ${pad(headers[0], widths[0])} | ${pad(headers[1], widths[1])} | ${pad(headers[2], widths[2])} |`)
  rows.push(`| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} | ${'-'.repeat(widths[2])} |`)
  for (const e of entries) {
    rows.push(
      `| ${pad('`' + e.name + '`', widths[0])} | ${pad('`' + e.value + '`', widths[1])} | ${pad(e.use ?? '', widths[2])} |`,
    )
  }
  const tableBlock = rows.join('\n') + '\n'

  if (sectionHeading) {
    const escaped = sectionHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // find a markdown table inside the named ## section and replace it
    const sectionRe = new RegExp(
      `(##\\s+${escaped}[^\\n]*\\n(?:[^|][^\\n]*\\n)*?)\\|[^\\n]+\\|\\s*\\n\\|[\\s:|-]+\\|\\s*\\n(?:\\|[^\\n]+\\|\\s*\\n)+`,
      'm',
    )
    if (sectionRe.test(prevMd)) {
      return prevMd.replace(sectionRe, `$1${tableBlock}`)
    }
    // section exists but no table yet: append at end of section
    const sectionEndRe = new RegExp(
      `(##\\s+${escaped}[^\\n]*\\n(?:[^\\n]*\\n)*?)(?=\\n##\\s|$)`,
      'm',
    )
    if (sectionEndRe.test(prevMd)) {
      return prevMd.replace(sectionEndRe, `$1${tableBlock}\n`)
    }
    // section missing entirely — append after the first H1 (or at end)
    const insertion = `\n## ${sectionHeading}\n\n${tableBlock}`
    const h1Re = /^(#\s[^\n]*\n)/m
    return h1Re.test(prevMd)
      ? prevMd.replace(h1Re, `$1${insertion}`)
      : (prevMd ? prevMd + '\n' : '') + insertion
  }

  const tableRe = /(^\|[^\n]+\|\s*\n\|[\s:|-]+\|\s*\n(?:\|[^\n]+\|\s*\n)+)/m
  if (tableRe.test(prevMd)) return prevMd.replace(tableRe, tableBlock)
  const headerRe = /^(#[^\n]*\n)/m
  if (headerRe.test(prevMd)) return prevMd.replace(headerRe, `$1\n${tableBlock}`)
  return (prevMd ? prevMd + '\n' : '') + tableBlock
}

/** Replace or insert a two-column `| Token | Value |` table under `## sectionHeading` (sizing.md style). */
export function renderTwoColumnMarkdownTable(
  prevMd: string,
  entries: ScaleEntry[],
  sectionHeading: string,
): string {
  const headers = ['Token', 'Value'] as const
  const widths: [number, number] = [
    Math.max(headers[0].length, ...entries.map((e) => e.name.length + 2)),
    Math.max(headers[1].length, ...entries.map((e) => e.value.length + 2)),
  ]
  const pad = (s: string, w: number) => s + ' '.repeat(Math.max(0, w - s.length))
  const rows: string[] = []
  rows.push(`| ${pad(headers[0], widths[0])} | ${pad(headers[1], widths[1])} |`)
  rows.push(`| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} |`)
  for (const e of entries) {
    rows.push(
      `| ${pad('`' + e.name + '`', widths[0])} | ${pad('`' + e.value + '`', widths[1])} |`,
    )
  }
  const tableBlock = rows.join('\n') + '\n'

  const escaped = sectionHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const sectionRe = new RegExp(
    `(##\\s+${escaped}[^\\n]*\\n(?:[^|][^\\n]*\\n)*?)\\|[^\\n]+\\|\\s*\\n\\|[\\s:|-]+\\|\\s*\\n(?:\\|[^\\n]+\\|\\s*\\n)+`,
    'm',
  )
  if (sectionRe.test(prevMd)) {
    return prevMd.replace(sectionRe, `$1${tableBlock}`)
  }
  const sectionEndRe = new RegExp(
    `(##\\s+${escaped}[^\\n]*\\n(?:[^\\n]*\\n)*?)(?=\\n##\\s|$)`,
    'm',
  )
  if (sectionEndRe.test(prevMd)) {
    return prevMd.replace(sectionEndRe, `$1${tableBlock}\n`)
  }
  const insertion = `\n## ${sectionHeading}\n\n${tableBlock}`
  const h1Re = /^(#\s[^\n]*\n)/m
  return h1Re.test(prevMd) ? prevMd.replace(h1Re, `$1${insertion}`) : (prevMd ? prevMd + '\n' : '') + insertion
}
