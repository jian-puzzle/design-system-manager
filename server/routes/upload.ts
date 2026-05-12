import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs/promises'
import { paths } from '../lib/paths.js'
import type { ItemKind } from '../lib/fsStore.js'
import { ensureFolderItem } from '../lib/fsStore.js'

export const uploadRouter = Router()

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

uploadRouter.post('/', upload.array('files'), async (req, res, next) => {
  try {
    const kind = ((req.body?.kind as string) ?? '') as ItemKind
    if (!['tokens', 'components', 'templates'].includes(kind)) {
      return res.status(400).json({ error: 'invalid kind' })
    }
    const files = (req.files as Express.Multer.File[]) ?? []
    const created: string[] = []

    for (const f of files) {
      const ext = path.extname(f.originalname).toLowerCase()
      const base = path.basename(f.originalname, ext)
      const safeName = base.replace(/[^a-zA-Z0-9_-]/g, '_')

      if (kind === 'tokens') {
        if (!['.json', '.md'].includes(ext)) {
          // For tokens, accept only json/md. Otherwise skip.
          continue
        }
        const dest = path.join(paths.tokens, `${safeName}${ext}`)
        await fs.writeFile(dest, f.buffer)
        created.push(path.relative(paths.designSystem, dest))
        // ensure sibling md/json scaffold
        const sibling = ext === '.json'
          ? path.join(paths.tokens, `${safeName}.md`)
          : path.join(paths.tokens, `${safeName}.json`)
        try {
          await fs.access(sibling)
        } catch {
          if (sibling.endsWith('.md')) {
            await fs.writeFile(
              sibling,
              `# ${safeName}\n\nDocs for the \`${safeName}\` token group. Edit this file to describe what each token is for and when to use it.\n`,
            )
            created.push(path.relative(paths.designSystem, sibling))
          }
        }
        continue
      }

      // components / templates
      const componentName = pascalCase(safeName)
      await ensureFolderItem(
        kind as 'components' | 'templates',
        componentName,
        scaffoldMd(componentName),
        kind === 'components' ? scaffoldVariants(componentName) : undefined,
      )
      const dir = path.join(kind === 'components' ? paths.components : paths.templates, componentName)
      const destName = ext === '.md'
        ? `${componentName}.md`
        : ext === '.tsx' || ext === '.jsx'
          ? `${componentName}${ext}`
          : ext === '.html'
            ? `${componentName}.html`
            : f.originalname
      const dest = path.join(dir, destName)
      await fs.writeFile(dest, f.buffer)
      created.push(path.relative(paths.designSystem, dest))
    }

    res.json({ created })
  } catch (err) {
    next(err)
  }
})

function pascalCase(s: string) {
  return s
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^./, (c) => c.toUpperCase())
}

function scaffoldMd(name: string) {
  return `# ${name}

Brief description of \`${name}\`.

## Anatomy

Outline the parts of this component.

## Props

| Name | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
|      |      |         |             |

## Usage

\`\`\`tsx
<${name} />
\`\`\`

## Variants

See \`variants.json\` for the prop matrix rendered in the live preview.
`
}

function scaffoldVariants(_name: string) {
  return {
    props: [],
    matrix: {},
    examples: [],
  }
}
