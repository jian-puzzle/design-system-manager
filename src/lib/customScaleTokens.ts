import type { IndexItem } from './types'

/** Token JSON files that use the shared `scale` object with dedicated editors / CSS apply paths. */
export const BUILTIN_SCALE_TOKEN_SLUGS = new Set(['spacing', 'radius'])

/** Slugs reserved — cannot create a duplicate token group with these names. */
export const RESERVED_TOKEN_GROUP_SLUGS = new Set([
  'colors',
  'theme',
  'typography',
  'spacing',
  'radius',
  'sizing',
])

export function isValidTokenGroupSlug(slug: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(slug.trim())
}

/** Built-in slug → CSS prefix for `--{prefix}-{key}` (spacing file uses prefix `space`). */
const SLUG_TO_CSS_PREFIX: Record<string, string> = {
  spacing: 'space',
  radius: 'radius',
}

/** CSS variable prefix for `--{prefix}-{scaleKey}` (defaults to file slug; optional `cssPrefix` in JSON). */
export function getCssPrefixFromTokenJson(json: unknown, slug: string): string {
  if (SLUG_TO_CSS_PREFIX[slug]) return SLUG_TO_CSS_PREFIX[slug]
  if (!json || typeof json !== 'object') return slug
  const p = (json as { cssPrefix?: unknown }).cssPrefix
  if (typeof p === 'string' && /^[a-z][a-z0-9-]*$/i.test(p.trim())) {
    return p.trim().replace(/^-+/, '').toLowerCase()
  }
  return slug
}

/** Token groups where “Add token…” can append from the property editor picker (scale tables, sizing maps, or theme semantics). */
export function supportsScaleTokenAppend(slug: string): boolean {
  const s = slug.trim()
  if (!s) return false
  if (s === 'spacing' || s === 'radius' || s === 'sizing' || s === 'theme') return true
  return !RESERVED_TOKEN_GROUP_SLUGS.has(s)
}

export function slugPrefixesFromTokenCatalog(
  tokenIndex: IndexItem[],
  tokenJsonByName: Record<string, unknown>,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const t of tokenIndex) {
    out[t.name] = getCssPrefixFromTokenJson(tokenJsonByName[t.name], t.name)
  }
  return out
}
