import { Router } from 'express'
import axios from 'axios'
import fs from 'node:fs/promises'
import path from 'node:path'
import { paths } from '../lib/paths.js'
import { config } from '../lib/config.js'

export const figmaRouter = Router()

interface FigmaPaint {
  type: string
  color?: { r: number; g: number; b: number; a?: number }
  opacity?: number
}

interface FigmaTypeStyle {
  fontFamily: string
  fontWeight: number
  fontSize: number
  lineHeightPx?: number
}

figmaRouter.post('/import', async (req, res, next) => {
  try {
    const cfg = await config.read()
    if (!cfg.figmaPat) {
      return res.status(400).json({ error: 'No Figma PAT set. Add one in Settings.' })
    }
    const { fileKey, nodeId } = req.body as { fileKey?: string; nodeId?: string }
    if (!fileKey) return res.status(400).json({ error: 'fileKey required' })

    const stylesUrl = `https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}/styles`
    const stylesRes = await axios.get(stylesUrl, {
      headers: { 'X-Figma-Token': cfg.figmaPat },
    })
    const styles = (stylesRes.data?.meta?.styles ?? []) as Array<{
      key: string
      file_key: string
      node_id: string
      style_type: 'FILL' | 'TEXT' | 'EFFECT' | 'GRID'
      name: string
      description: string
    }>

    const fillIds = styles.filter((s) => s.style_type === 'FILL').map((s) => s.node_id)
    const textIds = styles.filter((s) => s.style_type === 'TEXT').map((s) => s.node_id)

    const colors: Record<string, string> = {}
    if (fillIds.length > 0) {
      const nodesRes = await axios.get(
        `https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}/nodes?ids=${fillIds.join(',')}`,
        { headers: { 'X-Figma-Token': cfg.figmaPat } },
      )
      const nodeMap = nodesRes.data?.nodes ?? {}
      for (const s of styles.filter((x) => x.style_type === 'FILL')) {
        const node = nodeMap[s.node_id]?.document
        const fill: FigmaPaint | undefined = node?.fills?.[0]
        if (fill?.type === 'SOLID' && fill.color) {
          colors[slugify(s.name)] = rgbToHex(fill.color, fill.opacity)
        }
      }
    }

    const typography: Record<string, any> = {}
    if (textIds.length > 0) {
      const nodesRes = await axios.get(
        `https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}/nodes?ids=${textIds.join(',')}`,
        { headers: { 'X-Figma-Token': cfg.figmaPat } },
      )
      const nodeMap = nodesRes.data?.nodes ?? {}
      for (const s of styles.filter((x) => x.style_type === 'TEXT')) {
        const node = nodeMap[s.node_id]?.document
        const ts: FigmaTypeStyle | undefined = node?.style
        if (ts) {
          typography[slugify(s.name)] = {
            fontFamily: ts.fontFamily,
            weight: ts.fontWeight,
            size: `${ts.fontSize}px`,
            lineHeight: ts.lineHeightPx ? `${ts.lineHeightPx}px` : undefined,
          }
        }
      }
    }

    const importedTokens: string[] = []
    if (Object.keys(colors).length > 0) {
      const out = path.join(paths.tokens, 'figma-colors.json')
      await fs.writeFile(
        out,
        JSON.stringify(
          { name: 'Figma colors', source: { fileKey, nodeId }, hues: colors },
          null,
          2,
        ),
        'utf8',
      )
      const md = path.join(paths.tokens, 'figma-colors.md')
      await fs.writeFile(
        md,
        `# Figma colors\n\nImported from Figma file \`${fileKey}\` on ${new Date().toISOString()}.\n\n${Object.entries(
          colors,
        )
          .map(([k, v]) => `- \`${k}\`: \`${v}\``)
          .join('\n')}\n`,
        'utf8',
      )
      importedTokens.push('figma-colors.json', 'figma-colors.md')
    }
    if (Object.keys(typography).length > 0) {
      const out = path.join(paths.tokens, 'figma-typography.json')
      await fs.writeFile(
        out,
        JSON.stringify({ name: 'Figma typography', source: { fileKey, nodeId }, scale: typography }, null, 2),
        'utf8',
      )
      importedTokens.push('figma-typography.json')
    }

    res.json({ importedTokens, importedComponents: [] })
  } catch (err: any) {
    if (axios.isAxiosError(err)) {
      return res.status(err.response?.status ?? 500).json({
        error: err.response?.data?.err ?? err.message,
      })
    }
    next(err)
  }
})

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }, opacity = 1) {
  const to255 = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0')
  const hex = `#${to255(r)}${to255(g)}${to255(b)}`
  if (opacity != null && opacity < 1) {
    const a = Math.round(opacity * 255)
      .toString(16)
      .padStart(2, '0')
    return `${hex}${a}`.toUpperCase()
  }
  return hex.toUpperCase()
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[\s_/\\]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}
