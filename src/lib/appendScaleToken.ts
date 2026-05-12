import { api } from './api'
import {
  buildJsonScale,
  entriesWithUses,
  renderScaleMarkdownTable,
  renderTwoColumnMarkdownTable,
  type ScaleEntry,
} from './scales'
import {
  THEME_MD_SPECS,
  buildThemeJson,
  flattenThemeFromJson,
  pathForNewToken,
  renderAllThemeMarkdown,
  type ThemeFlatRow,
} from './themeTokens'

/** Nested objects under `design-system/tokens/sizing.json`. */
export type SizingSubsection = 'componentHeight' | 'icon'

const SIZING_MD_HEADING: Record<SizingSubsection, string> = {
  componentHeight: 'Component heights',
  icon: 'Icon sizes',
}

function basenamePath(p: string): string {
  const norm = p.replace(/\\/g, '/')
  const i = norm.lastIndexOf('/')
  return i === -1 ? norm : norm.slice(i + 1)
}

/**
 * Merge a new scale entry into a token group's JSON + markdown (same shape as ScaleEditor).
 */
export async function appendScaleEntryToTokenGroup(
  slug: string,
  entry: ScaleEntry,
  jsonKey: string = 'scale',
  mdSection?: string,
): Promise<void> {
  const d = await api.get('tokens', slug)
  const jsonFile = d.files.find((f) => f.ext === '.json')
  const mdFile = d.files.find((f) => f.ext === '.md')
  if (!jsonFile || !mdFile) throw new Error('Token group must have .json and .md')

  const prevEntries = entriesWithUses(d.json, d.md ?? '', jsonKey, mdSection)
  const taken = new Set(prevEntries.map((e) => e.name))
  if (taken.has(entry.name)) {
    throw new Error(`Token "${entry.name}" already exists in ${slug}`)
  }
  const next: ScaleEntry[] = [...prevEntries, { ...entry, use: entry.use ?? '' }]
  const newJson = buildJsonScale(d.json ?? {}, next, jsonKey)
  const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
  const prevMd = d.md ?? `# ${slug}\n`
  const newMd = renderScaleMarkdownTable(prevMd, next, ['Token', 'Value', 'Use'], mdSection)

  await api.saveFile('tokens', slug, basenamePath(jsonFile.path), newJsonStr)
  if (newMd !== prevMd) {
    await api.saveFile('tokens', slug, basenamePath(mdFile.path), newMd)
  }
}

/** Append one key to `componentHeight` or `icon` in sizing.json and sync the matching ## section in sizing.md. */
export async function appendSizingScaleEntry(
  subsection: SizingSubsection,
  entry: ScaleEntry,
): Promise<void> {
  const slug = 'sizing'
  const jsonKey = subsection === 'componentHeight' ? 'componentHeight' : 'icon'
  const mdHeading = SIZING_MD_HEADING[subsection]

  const d = await api.get('tokens', slug)
  const jsonFile = d.files.find((f) => f.ext === '.json')
  const mdFile = d.files.find((f) => f.ext === '.md')
  if (!jsonFile || !mdFile) throw new Error('Token group must have .json and .md')

  const prevEntries = entriesWithUses(d.json, d.md ?? '', jsonKey, mdHeading)
  const taken = new Set(prevEntries.map((e) => e.name))
  if (taken.has(entry.name)) {
    throw new Error(`Token "${entry.name}" already exists under sizing.${jsonKey}`)
  }
  const nextEntries: ScaleEntry[] = [...prevEntries, { ...entry, use: entry.use ?? '' }]
  const baseJson =
    d.json && typeof d.json === 'object'
      ? ({ ...(d.json as Record<string, unknown>) } as Record<string, unknown>)
      : {}
  const merged: Record<string, string> = {}
  for (const e of nextEntries) merged[e.name] = e.value
  baseJson[jsonKey] = merged

  const newJsonStr = JSON.stringify(baseJson, null, 2) + '\n'
  const prevMd = d.md ?? `# ${slug}\n`
  const newMd = renderTwoColumnMarkdownTable(prevMd, nextEntries, mdHeading)

  await api.saveFile('tokens', slug, basenamePath(jsonFile.path), newJsonStr)
  if (newMd !== prevMd) {
    await api.saveFile('tokens', slug, basenamePath(mdFile.path), newMd)
  }
}

/** Append one semantic row to `theme.json` / `theme.md` (same rules as ThemeEditor). */
export async function appendThemeTokenEntry(
  sectionKey: string,
  slug: string,
  dark: string,
  light: string,
  use: string,
): Promise<string> {
  const group = 'theme'
  const d = await api.get('tokens', group)
  const jsonFile = d.files.find((f) => f.ext === '.json')
  const mdFile = d.files.find((f) => f.ext === '.md')
  if (!jsonFile || !mdFile) throw new Error('theme token group must have .json and .md')

  const rows = flattenThemeFromJson(d.json, d.md ?? '')
  const path = pathForNewToken(sectionKey, slug)
  if (!path) throw new Error('Invalid theme section or token slug')
  const token = '--' + path.join('-')
  if (rows.some((r) => r.token === token)) {
    throw new Error(`Token "${token}" already exists`)
  }
  const { mdTitle, mdLevel } =
    path[0] === 'accent' && path.length >= 2
      ? { mdTitle: path[1]!.charAt(0).toUpperCase() + path[1]!.slice(1), mdLevel: 3 as const }
      : { mdTitle: path[0]!.charAt(0).toUpperCase() + path[0]!.slice(1), mdLevel: 2 as const }
  const newRow: ThemeFlatRow = {
    path,
    token,
    sectionKey,
    mdTitle,
    mdLevel,
    dark,
    light,
    use,
  }
  const next = [...rows, newRow].sort((a, b) => {
    const ai = THEME_MD_SPECS.findIndex((s) => s.sectionKey === a.sectionKey)
    const bi = THEME_MD_SPECS.findIndex((s) => s.sectionKey === b.sectionKey)
    if (ai !== bi) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
    return a.token.localeCompare(b.token)
  })
  const newJson = buildThemeJson(d.json, next)
  const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
  const prevMd = d.md ?? `# ${group}\n`
  const newMd = renderAllThemeMarkdown(prevMd, next)

  await api.saveFile('tokens', group, basenamePath(jsonFile.path), newJsonStr)
  if (newMd !== prevMd) {
    await api.saveFile('tokens', group, basenamePath(mdFile.path), newMd)
  }
  return token
}
