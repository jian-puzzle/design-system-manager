/** Theme token helpers: flatten theme.json, sync markdown, color primitive catalog. */

export interface ThemeFlatRow {
  /** JSON path segments, e.g. ['surface','base'] or ['accent','positive','highlight']. */
  path: string[]
  /** CSS token e.g. `--surface-base`. */
  token: string
  /** Grouping key: `surface` | `icon` | `text` | `outline` | `accent:positive`. */
  sectionKey: string
  /** Markdown heading without hashes, e.g. `Surface` or `Positive`. */
  mdTitle: string
  /** `##` or `###` for markdown section tables. */
  mdLevel: 2 | 3
  dark: string
  light: string
  use: string
}

const DEFAULT_USES: Record<string, string> = {
  '--surface-base': 'Page background; default canvas.',
  '--surface-lifted':
    'Low-opacity overlay layered on the base for cards, popovers, modals.',
  '--icon-primary': 'Default icon fill.',
  '--icon-secondary': 'Supporting icon fill.',
  '--icon-tertiary': 'Quietest icon fill; metadata, hints.',
  '--icon-button': 'Icon inside filled buttons (always black).',
  '--icon-button-disabled': 'Icon inside disabled buttons.',
  '--icon-positive': 'Success icons.',
  '--icon-error': 'Destructive / error icons.',
  '--icon-warning': 'Warning icons.',
  '--icon-link': 'Linked icons.',
  '--icon-link-hover': 'Linked icons on hover.',
  '--icon-highlight': 'Strongest emphasis; hero icons.',
  '--accent-positive-highlight': 'Most prominent (hover, pressed, focus). (Success, confirmation, “healthy” states.)',
  '--accent-positive-base': 'Default fill / text accent. (Success, confirmation, “healthy” states.)',
  '--accent-positive-subdue': 'Subtle backgrounds, secondary chrome. (Success, confirmation, “healthy” states.)',
  '--accent-positive-more-subdue': 'Quietest tint, large fills behind copy. (Success, confirmation, “healthy” states.)',
  '--accent-info-highlight': 'Most prominent (hover, pressed, focus). (Informational surfaces, links, AI affordances.)',
  '--accent-info-base': 'Default fill / text accent. (Informational surfaces, links, AI affordances.)',
  '--accent-info-subdue': 'Subtle backgrounds, secondary chrome. (Informational surfaces, links, AI affordances.)',
  '--accent-info-more-subdue': 'Quietest tint, large fills behind copy. (Informational surfaces, links, AI affordances.)',
  '--accent-error-highlight': 'Most prominent (hover, pressed, focus). (Errors, destructive actions, validation failures.)',
  '--accent-error-base': 'Default fill / text accent. (Errors, destructive actions, validation failures.)',
  '--accent-error-subdue': 'Subtle backgrounds, secondary chrome. (Errors, destructive actions, validation failures.)',
  '--accent-error-more-subdue': 'Quietest tint, large fills behind copy. (Errors, destructive actions, validation failures.)',
  '--accent-warning-highlight': 'Most prominent (hover, pressed, focus). (Warnings, caution, attention without danger.)',
  '--accent-warning-base': 'Default fill / text accent. (Warnings, caution, attention without danger.)',
  '--accent-warning-subdue': 'Subtle backgrounds, secondary chrome. (Warnings, caution, attention without danger.)',
  '--accent-warning-more-subdue': 'Quietest tint, large fills behind copy. (Warnings, caution, attention without danger.)',
  '--accent-special-highlight': 'Most prominent (hover, pressed, focus). (Featured / premium content; AI affordances.)',
  '--accent-special-base': 'Default fill / text accent. (Featured / premium content; AI affordances.)',
  '--accent-special-subdue': 'Subtle backgrounds, secondary chrome. (Featured / premium content; AI affordances.)',
  '--accent-special-more-subdue': 'Quietest tint, large fills behind copy. (Featured / premium content; AI affordances.)',
  '--accent-monetize-highlight': 'Most prominent (hover, pressed, focus). (Pricing, billing, monetization surfaces.)',
  '--accent-monetize-base': 'Default fill / text accent. (Pricing, billing, monetization surfaces.)',
  '--accent-monetize-subdue': 'Subtle backgrounds, secondary chrome. (Pricing, billing, monetization surfaces.)',
  '--accent-monetize-more-subdue': 'Quietest tint, large fills behind copy. (Pricing, billing, monetization surfaces.)',
  '--outline-most-highlight': 'Strongest borders; focus rings.',
  '--outline-more-highlight': 'Strong borders.',
  '--outline-highlight': 'Default emphasized borders.',
  '--outline-base': 'Default outlines on inputs and cards.',
  '--outline-subdue': 'Subtle dividers.',
  '--outline-more-subdue': 'Quieter dividers.',
  '--outline-most-subdue': 'Hairline dividers; section edges.',
  '--outline-error': 'Error-state outlines (same in both modes.)',
  '--text-primary': 'Default body text.',
  '--text-secondary': 'Supporting copy, descriptions.',
  '--text-tertiary': 'Hints, placeholders, metadata.',
  '--text-button': 'Text inside filled buttons.',
  '--text-button-disabled': 'Text inside disabled buttons.',
  '--text-positive': 'Success messages, positive metrics.',
  '--text-error': 'Error messages, destructive copy.',
  '--text-warning': 'Warnings, cautionary copy.',
  '--text-link': 'Inline links.',
  '--text-link-hover': 'Inline links on hover.',
  '--text-highlight': 'Emphasized headings, hero copy.',
}

/** Markdown section specs: order matches theme.md. */
export const THEME_MD_SPECS: { mdTitle: string; mdLevel: 2 | 3; sectionKey: string }[] = [
  { mdTitle: 'Surface', mdLevel: 2, sectionKey: 'surface' },
  { mdTitle: 'Icon', mdLevel: 2, sectionKey: 'icon' },
  { mdTitle: 'Positive', mdLevel: 3, sectionKey: 'accent:positive' },
  { mdTitle: 'Info', mdLevel: 3, sectionKey: 'accent:info' },
  { mdTitle: 'Error', mdLevel: 3, sectionKey: 'accent:error' },
  { mdTitle: 'Warning', mdLevel: 3, sectionKey: 'accent:warning' },
  { mdTitle: 'Special', mdLevel: 3, sectionKey: 'accent:special' },
  { mdTitle: 'Monetize', mdLevel: 3, sectionKey: 'accent:monetize' },
  { mdTitle: 'Outline', mdLevel: 2, sectionKey: 'outline' },
  { mdTitle: 'Text', mdLevel: 2, sectionKey: 'text' },
]

export function sectionKeyFromPath(path: string[]): string {
  if (path[0] === 'accent' && path.length >= 2) return `accent:${path[1]}`
  return path[0] ?? ''
}

export function sectionDisplayTitle(sectionKey: string): string {
  if (sectionKey.startsWith('accent:')) {
    const fam = sectionKey.slice(7)
    const cap = fam.charAt(0).toUpperCase() + fam.slice(1)
    return `Accent · ${cap}`
  }
  const k = sectionKey || 'theme'
  return k.charAt(0).toUpperCase() + k.slice(1)
}

export function mdTitleFromPath(path: string[]): { mdTitle: string; mdLevel: 2 | 3 } {
  if (path[0] === 'accent' && path.length >= 2) {
    const fam = path[1]!
    return { mdTitle: fam.charAt(0).toUpperCase() + fam.slice(1), mdLevel: 3 }
  }
  const top = path[0] ?? ''
  return { mdTitle: top.charAt(0).toUpperCase() + top.slice(1), mdLevel: 2 }
}

function pathToToken(path: string[]): string {
  return '--' + path.join('-')
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}

function getDeep(obj: unknown, path: string[]): string | undefined {
  let cur: unknown = obj
  for (const p of path) {
    if (!isPlainObject(cur)) return undefined
    cur = cur[p]
  }
  return typeof cur === 'string' ? cur : undefined
}

function walkDark(
  obj: Record<string, unknown>,
  path: string[],
  lightRoot: Record<string, unknown>,
  mergedUses: Record<string, string>,
  out: ThemeFlatRow[],
): void {
  for (const key of Object.keys(obj)) {
    const v = obj[key]
    const nextPath = [...path, key]
    if (typeof v === 'string') {
      const lv = getDeep(lightRoot, nextPath)
      if (typeof lv !== 'string') continue
      const sectionKey = sectionKeyFromPath(nextPath)
      const { mdTitle, mdLevel } = mdTitleFromPath(nextPath)
      const tok = pathToToken(nextPath)
      out.push({
        path: nextPath,
        token: tok,
        sectionKey,
        mdTitle,
        mdLevel,
        dark: v,
        light: lv,
        use: mergedUses[tok] ?? '',
      })
    } else if (isPlainObject(v)) {
      walkDark(v as Record<string, unknown>, nextPath, lightRoot, mergedUses, out)
    }
  }
}

export function themeUsesFromMarkdown(md: string): Record<string, string> {
  const out: Record<string, string> = {}
  if (!md) return out
  let expectCols = 0
  for (const line of md.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) {
      expectCols = 0
      continue
    }
    const cells = t
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim().replace(/^`+|`+$/g, ''))
    if (cells.length < 2) continue
    const first = (cells[0] ?? '').toLowerCase()
    if (first === 'token') {
      expectCols = cells.length
      continue
    }
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const tok = cells[0] ?? ''
    if (!tok.startsWith('--')) continue
    if (expectCols >= 4 && cells.length >= 4) {
      out[tok] = cells[cells.length - 1] ?? ''
    }
  }
  return out
}

export function flattenThemeFromJson(json: unknown, md?: string): ThemeFlatRow[] {
  const j = json as { themes?: { dark?: unknown; light?: unknown } }
  const dark = j?.themes?.dark
  const light = j?.themes?.light
  if (!isPlainObject(dark) || !isPlainObject(light)) return []
  const mergedUses = { ...DEFAULT_USES, ...themeUsesFromMarkdown(md ?? '') }
  const out: ThemeFlatRow[] = []
  walkDark(dark as Record<string, unknown>, [], light as Record<string, unknown>, mergedUses, out)
  return out.sort((a, b) => {
    const ai = THEME_MD_SPECS.findIndex((s) => s.sectionKey === a.sectionKey)
    const bi = THEME_MD_SPECS.findIndex((s) => s.sectionKey === b.sectionKey)
    if (ai !== bi) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
    return a.token.localeCompare(b.token)
  })
}

function setDeep(root: Record<string, unknown>, path: string[], value: string): void {
  let cur: Record<string, unknown> = root
  for (let i = 0; i < path.length - 1; i++) {
    const k = path[i]!
    const next = cur[k]
    if (!isPlainObject(next)) cur[k] = {}
    cur = cur[k] as Record<string, unknown>
  }
  cur[path[path.length - 1]!] = value
}

export function deleteDeep(root: Record<string, unknown>, path: string[]): void {
  if (path.length === 0) return
  const parentPath = path.slice(0, -1)
  const leaf = path[path.length - 1]!
  let cur: Record<string, unknown> = root
  for (const k of parentPath) {
    const next = cur[k]
    if (!isPlainObject(next)) return
    cur = next as Record<string, unknown>
  }
  delete cur[leaf]
}

export function buildThemeJson(prevJson: unknown, rows: ThemeFlatRow[]): Record<string, unknown> {
  const base =
    prevJson && typeof prevJson === 'object' && !Array.isArray(prevJson)
      ? { ...(prevJson as Record<string, unknown>) }
      : {}
  const dark: Record<string, unknown> = {}
  const light: Record<string, unknown> = {}
  for (const r of rows) {
    setDeep(dark, r.path, r.dark)
    setDeep(light, r.path, r.light)
  }
  base.themes = { dark, light }
  return base
}

export function colorPrimitivesFromColorsJson(json: unknown): string[] {
  const out = new Set<string>(['--black', '--white'])
  const j = json as {
    hues?: Record<string, string>
    steps?: number[]
    neutrals?: Record<string, string>
    alpha?: { stops?: number[] }
  }
  const steps = Array.isArray(j?.steps) ? j.steps : [100, 200, 300, 400, 500, 600, 700, 800, 900]
  const hues = j?.hues && typeof j.hues === 'object' ? Object.keys(j.hues) : []
  for (const h of hues) {
    for (const s of steps) out.add(`--${h}-${s}`)
  }
  const neutrals = j?.neutrals && typeof j.neutrals === 'object' ? Object.keys(j.neutrals) : []
  for (const n of neutrals) out.add(`--${n}`)
  const stops = Array.isArray(j?.alpha?.stops) ? j.alpha!.stops! : []
  for (const n of stops) {
    out.add(`--black-${n}`)
    out.add(`--white-${n}`)
  }
  return [...out].sort((a, b) => a.localeCompare(b))
}

export function parseVarMapping(s: string): string | null {
  const m = s.trim().match(/^var\((--[a-z0-9-]+)\)\s*$/i)
  return m ? m[1]! : null
}

export function isValidThemeMapping(s: string): boolean {
  return /^var\(--[a-z0-9-]+\)\s*$/i.test(s.trim())
}

export function mappingOrphans(mapping: string, primitives: Set<string>): string[] {
  const inner = parseVarMapping(mapping)
  if (!inner) return ['invalid']
  if (!primitives.has(inner)) return [inner]
  return []
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function padCell(s: string, w: number): string {
  return s + ' '.repeat(Math.max(0, w - s.length))
}

export function buildThemeMarkdownTable(rows: ThemeFlatRow[]): string {
  const headers = ['Token', 'Dark', 'Light', 'Use'] as const
  const widths: [number, number, number, number] = [
    Math.max(headers[0].length, ...rows.map((r) => r.token.length + 2)),
    Math.max(headers[1].length, ...rows.map((r) => r.dark.length + 2)),
    Math.max(headers[2].length, ...rows.map((r) => r.light.length + 2)),
    Math.max(headers[3].length, ...rows.map((r) => (r.use ?? '').length)),
  ]
  const lines: string[] = []
  lines.push(
    `| ${padCell(headers[0], widths[0])} | ${padCell(headers[1], widths[1])} | ${padCell(headers[2], widths[2])} | ${padCell(headers[3], widths[3])} |`,
  )
  lines.push(`| ${'-'.repeat(widths[0])} | ${'-'.repeat(widths[1])} | ${'-'.repeat(widths[2])} | ${'-'.repeat(widths[3])} |`)
  for (const r of rows) {
    lines.push(
      `| ${padCell('`' + r.token + '`', widths[0])} | ${padCell('`' + r.dark + '`', widths[1])} | ${padCell('`' + r.light + '`', widths[2])} | ${padCell(r.use ?? '', widths[3])} |`,
    )
  }
  return lines.join('\n') + '\n'
}

/**
 * Replace the first markdown table after `## Title` or `### Title` with a new 4-column table.
 */
export function replaceThemeTableInSection(
  prevMd: string,
  mdTitle: string,
  mdLevel: 2 | 3,
  rows: ThemeFlatRow[],
): string {
  const hashes = '#'.repeat(mdLevel)
  const headingLine = `${hashes} ${mdTitle}`
  const tableBlock = buildThemeMarkdownTable(rows)
  const re = new RegExp(
    `(${escapeRe(headingLine)}\\n(?:[^\\n]*\\n)*?)(\\| Token \\|[^\\n]*\\n\\|[-:\\s|]+\\|\\s*\\n(?:\\|[^\\n]+\\|\\s*\\n)+)`,
    'm',
  )
  if (re.test(prevMd)) return prevMd.replace(re, `$1${tableBlock}`)
  const insertRe = new RegExp(
    `(${escapeRe(headingLine)}\\n(?:[^#\\n][^\\n]*\\n)*?)(?=\\n#{1,3}\\s|\\n---|$)`,
    'm',
  )
  if (insertRe.test(prevMd)) return prevMd.replace(insertRe, `$1\n${tableBlock}\n`)
  return prevMd + `\n\n${headingLine}\n\n${tableBlock}\n`
}

export function renderAllThemeMarkdown(prevMd: string, rows: ThemeFlatRow[]): string {
  let md = prevMd
  for (const spec of THEME_MD_SPECS) {
    const sectionRows = rows.filter((r) => r.sectionKey === spec.sectionKey)
    if (sectionRows.length === 0) continue
    md = replaceThemeTableInSection(md, spec.mdTitle, spec.mdLevel, sectionRows)
  }
  return md
}

export function isValidThemeSlug(slug: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(slug)
}

const ACCENT_FAMILIES = new Set(['positive', 'info', 'error', 'warning', 'special', 'monetize'])

/** Guess theme.md section from a CSS var (e.g. `--accent-positive-base` → `accent:positive`). */
export function inferThemeSectionKeyFromCssVar(token: string): string {
  const t = token.trim().toLowerCase()
  const body = (t.startsWith('--') ? t.slice(2) : t).replace(/^-+/, '')
  const parts = body.split('-').filter(Boolean)
  if (parts[0] === 'accent' && parts[1] && ACCENT_FAMILIES.has(parts[1])) {
    return `accent:${parts[1]}`
  }
  const top = parts[0]
  if (top && ['surface', 'icon', 'text', 'outline'].includes(top)) return top
  return 'icon'
}

/** Build initial path for a new token under a section key (surface, icon, accent:positive, …). */
export function pathForNewToken(sectionKey: string, slug: string): string[] | null {
  if (!isValidThemeSlug(slug)) return null
  if (sectionKey.startsWith('accent:')) {
    const fam = sectionKey.slice(7)
    if (!isValidThemeSlug(fam)) return null
    return ['accent', fam, slug]
  }
  if (['surface', 'icon', 'text', 'outline'].includes(sectionKey)) {
    return [sectionKey, slug]
  }
  return null
}
