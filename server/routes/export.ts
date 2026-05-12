import { Router } from 'express'
import archiver from 'archiver'
import path from 'node:path'
import fs from 'node:fs/promises'
import { paths } from '../lib/paths.js'
import { listAll, loadItem } from '../lib/fsStore.js'

export const exportRouter = Router()

exportRouter.get('/', async (req, res, next) => {
  try {
    const format = (req.query.format as string) ?? 'md'
    if (format === 'zip') {
      res.setHeader('Content-Type', 'application/zip')
      res.setHeader('Content-Disposition', 'attachment; filename="design-system.zip"')
      const archive = archiver('zip', { zlib: { level: 9 } })
      archive.on('error', (err) => next(err))
      archive.pipe(res)
      archive.directory(paths.designSystem, 'design-system')
      await archive.finalize()
      return
    }

    const md = await buildMarkdownBundle()
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="design-system.md"')
    res.send(md)
  } catch (err) {
    next(err)
  }
})

async function buildMarkdownBundle(): Promise<string> {
  const idx = await listAll()
  const parts: string[] = []
  parts.push(
    `# Design System Bundle\n\nGenerated ${new Date().toISOString()} from \`${paths.designSystem}\`. Use this as context for AI tools so generated UI aligns with the design system.\n`,
  )

  parts.push('\n## Foundations / Tokens\n')
  for (const t of idx.tokens) {
    const detail = await loadItem('tokens', t.name)
    if (!detail) continue
    parts.push(`\n### ${t.name}\n`)
    parts.push(`Source: \`${detail.source}\`\n`)
    if (detail.md) parts.push('\n' + detail.md.trim() + '\n')
    if (detail.json) {
      parts.push('\n```json')
      parts.push(JSON.stringify(detail.json, null, 2))
      parts.push('```\n')
    }
  }

  parts.push('\n## Components\n')
  for (const c of idx.components) {
    const detail = await loadItem('components', c.name)
    if (!detail) continue
    parts.push(`\n### ${c.name}\n`)
    parts.push(`Source: \`${detail.source}\`\n`)
    if (detail.md) parts.push('\n' + detail.md.trim() + '\n')
    if (detail.variants) {
      parts.push('\n#### Variants\n')
      parts.push('```json')
      parts.push(JSON.stringify(detail.variants, null, 2))
      parts.push('```\n')
    }
    if (detail.code && detail.hasTsx) {
      parts.push('\n#### Source (TSX)\n')
      parts.push('```tsx')
      parts.push(detail.code.trim())
      parts.push('```\n')
    }
    if (detail.code && detail.hasHtml) {
      parts.push('\n#### Source (HTML)\n')
      parts.push('```html')
      parts.push(detail.code.trim())
      parts.push('```\n')
    }
  }

  parts.push('\n## Templates\n')
  for (const t of idx.templates) {
    const detail = await loadItem('templates', t.name)
    if (!detail) continue
    parts.push(`\n### ${t.name}\n`)
    parts.push(`Source: \`${detail.source}\`\n`)
    if (detail.md) parts.push('\n' + detail.md.trim() + '\n')
    if (detail.code) {
      const lang = detail.hasTsx ? 'tsx' : detail.hasHtml ? 'html' : ''
      parts.push(`\n\`\`\`${lang}`)
      parts.push(detail.code.trim())
      parts.push('```\n')
    }
  }

  return parts.join('\n')
}
