import fs from 'node:fs/promises'
import path from 'node:path'
import { paths } from './paths.js'

export type ItemKind = 'tokens' | 'components' | 'templates'

export interface IndexItem {
  kind: ItemKind
  name: string
  source: string
  hasMd: boolean
  hasTsx: boolean
  hasHtml: boolean
  hasJson: boolean
  mtime: number
}

export interface ItemDetail extends IndexItem {
  files: { path: string; ext: string; bytes: number }[]
  md?: string
  code?: string
  json?: any
  variants?: any
}

function rootFor(kind: ItemKind) {
  if (kind === 'tokens') return paths.tokens
  if (kind === 'components') return paths.components
  return paths.templates
}

async function pathExists(p: string) {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

export async function listAll(): Promise<{ tokens: IndexItem[]; components: IndexItem[]; templates: IndexItem[] }> {
  const [tokens, components, templates] = await Promise.all([
    listKind('tokens'),
    listKind('components'),
    listKind('templates'),
  ])
  return { tokens, components, templates }
}

export async function listKind(kind: ItemKind): Promise<IndexItem[]> {
  const root = rootFor(kind)
  if (!(await pathExists(root))) return []

  if (kind === 'tokens') {
    const entries = await fs.readdir(root, { withFileTypes: true })
    const items: IndexItem[] = []
    const groupNames = new Set<string>()

    for (const e of entries) {
      if (e.isFile()) {
        const ext = path.extname(e.name)
        const stem = e.name.slice(0, -ext.length)
        if (['.json', '.md'].includes(ext)) groupNames.add(stem)
      }
    }

    for (const name of groupNames) {
      const item = await loadItem(kind, name)
      if (item) items.push(item)
    }
    return items.sort((a, b) => a.name.localeCompare(b.name))
  }

  // components & templates: each item is a folder
  const entries = await fs.readdir(root, { withFileTypes: true })
  const items: IndexItem[] = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    // Implementation-only folders (shared primitives, etc.) — not listed in the UI.
    if (e.name.startsWith('_') || e.name.startsWith('.')) continue
    const item = await loadItem(kind, e.name)
    if (item) items.push(item)
  }
  return items.sort((a, b) => a.name.localeCompare(b.name))
}

async function tokenFiles(name: string) {
  const root = rootFor('tokens')
  const json = path.join(root, `${name}.json`)
  const md = path.join(root, `${name}.md`)
  const files: { path: string; ext: string; bytes: number; mtime: number }[] = []
  for (const p of [json, md]) {
    if (await pathExists(p)) {
      const stat = await fs.stat(p)
      files.push({ path: p, ext: path.extname(p), bytes: stat.size, mtime: stat.mtimeMs })
    }
  }
  return files
}

async function folderFiles(kind: 'components' | 'templates', name: string) {
  const dir = path.join(rootFor(kind), name)
  if (!(await pathExists(dir))) return []
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const out: { path: string; ext: string; bytes: number; mtime: number }[] = []
  for (const e of entries) {
    if (!e.isFile()) continue
    const full = path.join(dir, e.name)
    const stat = await fs.stat(full)
    out.push({ path: full, ext: path.extname(e.name), bytes: stat.size, mtime: stat.mtimeMs })
  }
  return out
}

export async function loadItem(kind: ItemKind, name: string): Promise<ItemDetail | null> {
  const files =
    kind === 'tokens' ? await tokenFiles(name) : await folderFiles(kind, name)
  if (files.length === 0) return null

  const md = files.find((f) => f.ext === '.md')
  const tsx = files.find((f) => f.ext === '.tsx' || f.ext === '.jsx')
  const html = files.find((f) => f.ext === '.html')
  const json = files.find((f) => f.ext === '.json' && path.basename(f.path).toLowerCase() !== 'variants.json')
  const variantsFile = files.find((f) => path.basename(f.path).toLowerCase() === 'variants.json')

  const mtime = files.reduce((m, f) => Math.max(m, f.mtime), 0)
  const sourceFile = tsx ?? html ?? json
  const detail: ItemDetail = {
    kind,
    name,
    source: sourceFile ? path.basename(sourceFile.path) : `${name}.md`,
    hasMd: !!md,
    hasTsx: !!tsx,
    hasHtml: !!html,
    hasJson: !!json,
    mtime,
    files: files.map((f) => ({ path: f.path, ext: f.ext, bytes: f.bytes })),
  }

  if (md) detail.md = await fs.readFile(md.path, 'utf8')
  if (tsx) detail.code = await fs.readFile(tsx.path, 'utf8')
  else if (html) detail.code = await fs.readFile(html.path, 'utf8')
  if (json) {
    const raw = await fs.readFile(json.path, 'utf8')
    try {
      detail.json = JSON.parse(raw)
    } catch {
      detail.json = { _raw: raw }
    }
  }
  if (variantsFile) {
    const raw = await fs.readFile(variantsFile.path, 'utf8')
    try {
      detail.variants = JSON.parse(raw)
    } catch {
      detail.variants = undefined
    }
  }

  return detail
}

export async function writeItemFile(kind: ItemKind, name: string, file: string, content: unknown) {
  const text =
    typeof content === 'string'
      ? content
      : content === null || content === undefined
        ? ''
        : String(content)

  if (typeof file !== 'string' || !file.trim()) {
    throw new Error('Missing file')
  }

  // Resolve by basename under the item directory so saves work even when the client
  // path string differs from the server's (symlinks, /private/var vs /var, etc.).
  const base = path.basename(file.replace(/\\/g, '/'))
  if (!base || base === '.' || base === '..') {
    throw new Error('Invalid file name')
  }

  const root = rootFor(kind)
  let resolved: string
  if (kind === 'tokens') {
    if (base !== `${name}.json` && base !== `${name}.md`) {
      throw new Error(`Invalid token file name: ${base}`)
    }
    resolved = path.resolve(path.join(root, base))
  } else {
    resolved = path.resolve(path.join(root, name, base))
  }

  const safeRoot = path.resolve(kind === 'tokens' ? root : path.join(root, name))
  if (resolved !== safeRoot && !resolved.startsWith(safeRoot + path.sep)) {
    throw new Error('Refusing to write outside design-system root')
  }

  await fs.mkdir(path.dirname(resolved), { recursive: true })
  await fs.writeFile(resolved, text, 'utf8')
}

export async function deleteItem(kind: ItemKind, name: string) {
  if (kind === 'tokens') {
    const json = path.join(rootFor('tokens'), `${name}.json`)
    const md = path.join(rootFor('tokens'), `${name}.md`)
    for (const p of [json, md]) {
      if (await pathExists(p)) await fs.unlink(p)
    }
  } else {
    const dir = path.join(rootFor(kind), name)
    if (await pathExists(dir)) await fs.rm(dir, { recursive: true, force: true })
  }
}

export async function ensureFolderItem(
  kind: 'components' | 'templates',
  name: string,
  scaffoldMd?: string,
  scaffoldVariants?: any,
) {
  const dir = path.join(rootFor(kind), name)
  await fs.mkdir(dir, { recursive: true })
  const mdPath = path.join(dir, `${name}.md`)
  if (!(await pathExists(mdPath)) && scaffoldMd != null) {
    await fs.writeFile(mdPath, scaffoldMd, 'utf8')
  }
  if (kind === 'components' && scaffoldVariants) {
    const v = path.join(dir, 'variants.json')
    if (!(await pathExists(v))) {
      await fs.writeFile(v, JSON.stringify(scaffoldVariants, null, 2), 'utf8')
    }
  }
  return dir
}
