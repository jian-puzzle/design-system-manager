import { sliceMarkdownSection, splitMarkdownLevel2Sections } from './scales'

export const COMPONENT_TOKEN_SECTION_TITLE = 'Token properties'

export interface TokenPropertyRow {
  id: string
  property: string
  /** Token group stem from `design-system/tokens/` (e.g. sizing, theme). */
  tokenType: string
  token: string
}

export interface TokenPropertySection {
  sectionTitle: string
  rows: Omit<TokenPropertyRow, 'id'>[]
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stripCell(s: string): string {
  return s.trim().replace(/^`+|`+$/g, '')
}

function escapeMdCell(s: string): string {
  return s.replace(/\|/g, '\\|').replace(/\n/g, ' ')
}

function normalizeVarToken(s: string): string {
  const t = stripCell(s)
  if (!t) return ''
  return t.startsWith('--') ? t : `--${t}`
}

/** True if this pipe row looks like the Property | Type | Token header. */
export function isTokenPropertyHeaderRow(line: string): boolean {
  const t = line.trim()
  if (!t.startsWith('|')) return false
  return /\bProperty\b/i.test(t) && /\bType\b/i.test(t) && /\bToken\b/i.test(t)
}

/** True if the full markdown contains at least one Property | Type | Token table (header row). */
export function hasAnyPropertyTypeTokenTable(md: string): boolean {
  if (!md) return false
  return md.split('\n').some((line) => isTokenPropertyHeaderRow(line))
}

/**
 * Parse a markdown fragment that contains (only) a Property/Type/Token pipe table,
 * or starts with such a table. Rows are data rows only (header skipped).
 */
export function parseTokenPropertyLines(text: string): Omit<TokenPropertyRow, 'id'>[] {
  if (!text) return []
  const out: Omit<TokenPropertyRow, 'id'>[] = []
  for (const line of text.split('\n')) {
    const t = line.trim()
    if (!t.startsWith('|')) continue
    const cells = t.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.length < 2) continue
    if (cells.every((c) => /^[-:\s]+$/.test(c))) continue
    const prop = stripCell(cells[0] ?? '')
    if (!prop) continue

    if (cells.length >= 3) {
      const typ = stripCell(cells[1] ?? '')
      const rawTok = stripCell(cells[2] ?? '')
      if (/^property$/i.test(prop) && /^type$/i.test(typ) && /^token$/i.test(rawTok)) continue
      const tok = normalizeVarToken(rawTok)
      if (!typ || !tok || !isLikelyCssVar(tok)) continue
      out.push({ property: prop, tokenType: typ, token: tok })
      continue
    }

    const rawTok = stripCell(cells[1] ?? '')
    if (/^property$/i.test(prop) && /^token$/i.test(rawTok)) continue
    const tok = normalizeVarToken(rawTok)
    if (!tok || !isLikelyCssVar(tok)) continue
    out.push({ property: prop, tokenType: '', token: tok })
  }
  return out
}

/** Find first Property|Type|Token table in a ## section body; return joined table lines. */
function sliceFirstTokenTableFromSectionBody(sectionBody: string): string | null {
  const lines = sectionBody.replace(/\r\n/g, '\n').split('\n')
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    if (isTokenPropertyHeaderRow(lines[i])) {
      start = i
      break
    }
  }
  if (start < 0) return null
  const tableLines: string[] = []
  for (let i = start; i < lines.length; i++) {
    const raw = lines[i]
    if (!raw.trim().startsWith('|')) break
    tableLines.push(raw)
  }
  return tableLines.length ? tableLines.join('\n') : null
}

/** Parse token rows from the first Property|Type|Token table inside a level-2 section body. */
export function parseTokenTableInSectionBody(sectionBody: string): Omit<TokenPropertyRow, 'id'>[] {
  const slice = sliceFirstTokenTableFromSectionBody(sectionBody)
  if (!slice) return []
  return parseTokenPropertyLines(slice)
}

/**
 * Discover token tables: any `## Section` whose body contains a Property|Type|Token table
 * (including an empty table with only header + separator rows).
 * If none found, fall back to legacy single section `## Token properties` (may be empty).
 */
export function parseTokenPropertySections(md: string): TokenPropertySection[] {
  const blocks = splitMarkdownLevel2Sections(md)
  const discovered: TokenPropertySection[] = []
  for (const b of blocks) {
    const slice = sliceFirstTokenTableFromSectionBody(b.body)
    if (slice === null) continue
    discovered.push({ sectionTitle: b.title, rows: parseTokenPropertyLines(slice) })
  }
  if (discovered.length > 0) return discovered
  const legacy = parseTokenPropertyRows(md)
  return [{ sectionTitle: COMPONENT_TOKEN_SECTION_TITLE, rows: legacy }]
}

/** Parse `## Token properties` pipe table → rows (no ids). Supports legacy 2-column (Property | Token). */
export function parseTokenPropertyRows(md: string): Omit<TokenPropertyRow, 'id'>[] {
  const section = sliceMarkdownSection(md, COMPONENT_TOKEN_SECTION_TITLE)
  if (!section) return []
  const slice = sliceFirstTokenTableFromSectionBody(section) ?? section
  return parseTokenPropertyLines(slice)
}

export function withRowIds(rows: Omit<TokenPropertyRow, 'id'>[]): TokenPropertyRow[] {
  return rows.map((r, i) => ({ ...r, id: `p-${i}` }))
}

export function newRowId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `tp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

/** Markdown body: table only (no heading). */
export function buildTokenPropertyTableBody(rows: Pick<TokenPropertyRow, 'property' | 'tokenType' | 'token'>[]): string {
  const lines = [
    '| Property | Type | Token |',
    '| ---------- | ---- | ----- |',
    ...rows.map(
      (r) =>
        `| ${escapeMdCell(r.property)} | ${escapeMdCell(r.tokenType)} | ${escapeMdCell(r.token)} |`,
    ),
  ]
  return lines.join('\n')
}

/**
 * Replace or append `## Token properties` with the given table rows.
 * `body` should be from `buildTokenPropertyTableBody`.
 */
export function replaceTokenPropertiesSection(md: string, body: string): string {
  const norm = md.replace(/\r\n/g, '\n')
  const heading = `## ${COMPONENT_TOKEN_SECTION_TITLE}`
  const re = new RegExp(`(^|\\n)${escapeRe(heading)}\\s*\\n([\\s\\S]*?)(?=\\n##\\s|$)`, 'i')
  const block = `${heading}\n\n${body.trim()}\n`
  if (re.test(norm)) {
    return norm.replace(re, (_m, lead: string) => `${lead}${block}`)
  }
  return `${norm.trimEnd()}\n\n${block}\n`
}

/**
 * Within one `## {sectionTitle}` block, replace the first Property|Type|Token table
 * or append the table if none exists. `tableBody` = output of `buildTokenPropertyTableBody`.
 */
export function injectOrReplaceTokenTableInSectionBody(sectionBody: string, tableBody: string): string {
  const body = sectionBody.replace(/\r\n/g, '\n')
  const lines = body.split('\n')
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    if (isTokenPropertyHeaderRow(lines[i])) {
      start = i
      break
    }
  }
  const tableMd = tableBody.trim()
  if (start < 0) {
    const t = body.trimEnd()
    return t + (t ? '\n\n' : '') + tableMd + '\n'
  }
  let end = start
  while (end + 1 < lines.length && lines[end + 1].trim().startsWith('|')) {
    end++
  }
  const before = lines.slice(0, start).join('\n').trimEnd()
  const after = lines.slice(end + 1).join('\n').trimStart()
  const parts = [before, tableMd, after].filter((p) => p.length > 0)
  return parts.join('\n\n') + '\n'
}

/** Apply a token table to a named `##` section (case-insensitive heading match). */
export function replaceSectionTokenTableInMarkdown(md: string, sectionTitle: string, tableBody: string): string {
  const norm = md.replace(/\r\n/g, '\n')
  const escaped = escapeRe(sectionTitle.trim())
  const re = new RegExp(`(^|\\n)(##\\s+${escaped}\\s*\\n)([\\s\\S]*?)(?=\\n##\\s|$)`, 'i')
  return norm.replace(re, (_full, lead: string, heading: string, body: string) => {
    return `${lead}${heading}${injectOrReplaceTokenTableInSectionBody(body, tableBody)}`
  })
}

/** True if markdown already has a matching level-2 heading (trimmed, case-insensitive). */
export function hasMarkdownLevel2Section(md: string, sectionTitle: string): boolean {
  const t = sectionTitle.trim().toLowerCase()
  if (!t) return false
  return splitMarkdownLevel2Sections(md).some((b) => b.title.trim().toLowerCase() === t)
}

/** Append `## title` + blank line + table body at end of document. */
export function appendTokenPropertySectionBlock(md: string, sectionTitle: string, tableBody: string): string {
  const title = sectionTitle.trim()
  const block = `## ${title}\n\n${tableBody.trim()}\n`
  const norm = md.replace(/\r\n/g, '\n').trimEnd()
  return norm ? `${norm}\n\n${block}` : `${block}`
}

/** Append every studio section (heading + table body) to the end of the markdown file. */
export function appendAllTokenPropertySectionBlocks(
  md: string,
  sections: { sectionTitle: string; tableBody: string }[],
): string {
  let out = md.replace(/\r\n/g, '\n')
  for (const s of sections) {
    out = appendTokenPropertySectionBlock(out, s.sectionTitle, s.tableBody)
  }
  return out
}

/** Append only missing `## title` + table blocks (safe if two saves race with the same source). */
export function ensureAllTokenPropertySectionsInMd(
  md: string,
  sections: { sectionTitle: string; tableBody: string }[],
): string {
  let out = md.replace(/\r\n/g, '\n')
  for (const s of sections) {
    if (hasMarkdownLevel2Section(out, s.sectionTitle)) continue
    out = appendTokenPropertySectionBlock(out, s.sectionTitle, s.tableBody)
  }
  return out
}

/**
 * Remove entire `## SectionTitle` block through the next `##` or EOF.
 * Heading match is case-insensitive.
 */
export function removeMarkdownLevel2Section(md: string, sectionTitle: string): string {
  const norm = md.replace(/\r\n/g, '\n')
  const escaped = escapeRe(sectionTitle.trim())
  const re = new RegExp(`(^|\\n)(##\\s+${escaped}\\s*\\n)([\\s\\S]*?)(?=\\n##\\s|$)`, 'i')
  const out = norm.replace(re, (_full, lead: string) => (lead === '\n' ? '\n' : ''))
  return out.replace(/\n{3,}/g, '\n\n').trimEnd()
}

/** Persist several section tables: update existing `##` blocks, append any new titles at EOF. */
export function replaceMultipleSectionTokenTables(
  md: string,
  updates: { sectionTitle: string; tableBody: string }[],
): string {
  let out = md.replace(/\r\n/g, '\n')
  const toAppend: { sectionTitle: string; tableBody: string }[] = []
  for (const u of updates) {
    if (hasMarkdownLevel2Section(out, u.sectionTitle)) {
      out = replaceSectionTokenTableInMarkdown(out, u.sectionTitle, u.tableBody)
    } else {
      toAppend.push(u)
    }
  }
  for (const u of toAppend) {
    out = appendTokenPropertySectionBlock(out, u.sectionTitle, u.tableBody)
  }
  return out
}

export function isLikelyCssVar(s: string): boolean {
  const t = s.trim()
  return /^--[a-zA-Z0-9-]+$/.test(t)
}
