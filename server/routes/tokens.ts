import { Router } from 'express'
import { loadItem, writeItemFile, deleteItem } from '../lib/fsStore.js'

export const tokensRouter = Router()

const RESERVED_SLUGS = new Set([
  'colors',
  'theme',
  'typography',
  'spacing',
  'radius',
  'sizing',
])

function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function isValidNewSlug(s: string): boolean {
  return /^[a-z][a-z0-9-]*$/.test(s)
}

function emptyScaleMarkdown(displayTitle: string, description: string): string {
  const desc = description.trim()
  return `# ${displayTitle}\n\n${desc ? `${desc}\n\n` : ''}| Token | Value | Use |\n| ----- | ----- | --- |\n`
}

/** Create `{slug}.json` + `{slug}.md` for a design-token scale group (custom foundations page). */
tokensRouter.post('/', async (req, res, next) => {
  try {
    const body = req.body as { slug?: string; title?: string; description?: string }
    const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : ''
    if (!slug || !isValidNewSlug(slug)) {
      return res.status(400).json({
        error: 'Invalid slug. Use lowercase letters, digits, and dashes (e.g. motion, elevation).',
      })
    }
    if (RESERVED_SLUGS.has(slug)) {
      return res.status(409).json({ error: `The name "${slug}" is reserved for built-in token files.` })
    }
    const existing = await loadItem('tokens', slug)
    if (existing) {
      return res.status(409).json({ error: `Token group "${slug}" already exists.` })
    }
    const title =
      typeof body.title === 'string' && body.title.trim()
        ? body.title.trim()
        : slugToTitle(slug)
    const description = typeof body.description === 'string' ? body.description.trim() : ''
    const jsonDoc = {
      name: title,
      description,
      cssPrefix: slug,
      scale: {} as Record<string, string>,
    }
    const jsonStr = JSON.stringify(jsonDoc, null, 2) + '\n'
    const mdStr = emptyScaleMarkdown(title, description)
    await writeItemFile('tokens', slug, `${slug}.json`, jsonStr)
    await writeItemFile('tokens', slug, `${slug}.md`, mdStr)
    const detail = await loadItem('tokens', slug)
    res.status(201).json(detail)
  } catch (err) {
    next(err)
  }
})

tokensRouter.get('/:name', async (req, res, next) => {
  try {
    const detail = await loadItem('tokens', req.params.name)
    if (!detail) return res.status(404).json({ error: 'Not found' })
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
    res.json(detail)
  } catch (err) {
    next(err)
  }
})

tokensRouter.put('/:name/file', async (req, res, next) => {
  try {
    const { file, content } = req.body as { file: string; content: string }
    if (typeof file !== 'string' || typeof content !== 'string') {
      return res.status(400).json({ error: 'file and content required' })
    }
    await writeItemFile('tokens', req.params.name, file, content)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

tokensRouter.delete('/:name', async (req, res, next) => {
  try {
    await deleteItem('tokens', req.params.name)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})
