import type { IndexItem } from './types'
import { getCssPrefixFromTokenJson } from './customScaleTokens'

const VAR_IN_STRING = /--[a-zA-Z0-9-]+/g

/** Pull `--*` references from JSON string leaves (for custom token files). */
export function extractVarRefsFromJson(value: unknown): string[] {
  const out: string[] = []
  const walk = (v: unknown) => {
    if (v == null) return
    if (typeof v === 'string') {
      for (const m of v.matchAll(VAR_IN_STRING)) {
        if (m[0]) out.push(m[0])
      }
      return
    }
    if (Array.isArray(v)) {
      v.forEach(walk)
      return
    }
    if (typeof v === 'object') {
      Object.values(v as Record<string, unknown>).forEach(walk)
    }
  }
  walk(value)
  return [...new Set(out)]
}

type Rule = { group: string; test: (name: string) => boolean }

/** First matching rule wins (most specific rules first). */
const ORDERED_RULES: Rule[] = [
  { group: 'spacing', test: (n) => /^--space-/.test(n) },
  { group: 'radius', test: (n) => /^--radius-/.test(n) },
  { group: 'sizing', test: (n) => /^--component-/.test(n) || /^--icon-(sm|md|lg|xl)$/.test(n) },
  { group: 'typography', test: (n) => /^--type-/.test(n) || /^--font-/.test(n) },
  {
    group: 'colors',
    test: (n) =>
      /^--(purple|green|blue|yellow|orange|red|pink)-/.test(n) ||
      /^--(black|white)(-\d+)?$/.test(n) ||
      n === '--neutral' ||
      n === '--neutral-subdue',
  },
  {
    group: 'theme',
    test: (n) =>
      /^--(surface|text|accent|outline)/.test(n) ||
      (/^--icon-/.test(n) && !/^--icon-(sm|md|lg|xl)$/.test(n)),
  },
]

export function inferTokenTypeFromVarName(
  varName: string,
  slugPrefixes?: Record<string, string>,
): string {
  const n = varName.trim().startsWith('--') ? varName.trim() : `--${varName.trim()}`
  for (const r of ORDERED_RULES) {
    if (r.test(n)) return r.group
  }
  if (slugPrefixes && Object.keys(slugPrefixes).length > 0) {
    const sorted = Object.entries(slugPrefixes).sort((a, b) => b[1].length - a[1].length)
    for (const [slug, pxRaw] of sorted) {
      const px = pxRaw.startsWith('--') ? pxRaw.slice(2) : pxRaw
      if (n === `--${px}` || n.startsWith(`--${px}-`)) return slug
    }
  }
  return 'theme'
}

/** Map token file stem → CSS vars that belong to that group (subset of `allVars`). */
export function buildVarsByGroup(
  allVars: string[],
  tokenIndex: IndexItem[],
  tokenJsonByName: Record<string, unknown>,
): Record<string, string[]> {
  const set = new Set(allVars)
  const out: Record<string, string[]> = {}

  for (const r of ORDERED_RULES) {
    out[r.group] = allVars.filter((v) => r.test(v)).sort((a, b) => a.localeCompare(b))
  }

  for (const item of tokenIndex) {
    const { name } = item
    if (ORDERED_RULES.some((r) => r.group === name)) continue
    const json = tokenJsonByName[name]
    const fromJson = json !== undefined ? extractVarRefsFromJson(json).filter((v) => set.has(v)) : []
    const stem = name.replace(/\s+/g, '-').toLowerCase()
    const prefixMatch = allVars.filter((v) => {
      const rest = v.slice(2)
      return rest.startsWith(`${stem}-`) || rest.startsWith(`${stem}_`)
    })
    const prefix = getCssPrefixFromTokenJson(json, name)
    let fromScale: string[] = []
    if (
      json &&
      typeof json === 'object' &&
      'scale' in json &&
      typeof (json as { scale?: unknown }).scale === 'object' &&
      (json as { scale: Record<string, unknown> }).scale !== null
    ) {
      const scale = (json as { scale: Record<string, unknown> }).scale
      fromScale = Object.keys(scale).map((k) => `--${prefix}-${k}`)
    }
    out[name] = [...new Set([...fromJson, ...fromScale, ...prefixMatch])].sort((a, b) =>
      a.localeCompare(b),
    )
  }

  for (const item of tokenIndex) {
    if (!out[item.name]) out[item.name] = []
  }

  const used = new Set<string>()
  for (const r of ORDERED_RULES) {
    for (const v of out[r.group] ?? []) used.add(v)
  }
  for (const item of tokenIndex) {
    if (ORDERED_RULES.some((r) => r.group === item.name)) continue
    for (const v of out[item.name] ?? []) used.add(v)
  }
  const other = allVars.filter((v) => !used.has(v)).sort((a, b) => a.localeCompare(b))
  if (other.length) out.other = other

  return out
}

export function tokenAllowedForType(
  token: string,
  tokenType: string,
  varsByGroup: Record<string, string[]>,
): boolean {
  const t = token.trim().startsWith('--') ? token.trim() : `--${token.trim()}`
  const list = varsByGroup[tokenType]
  if (!list || list.length === 0) return false
  return list.includes(t)
}
