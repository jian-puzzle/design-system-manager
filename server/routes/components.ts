import { Router } from 'express'
import { loadItem, writeItemFile, deleteItem } from '../lib/fsStore.js'

export const componentsRouter = Router()

componentsRouter.get('/:name', async (req, res, next) => {
  try {
    const detail = await loadItem('components', req.params.name)
    if (!detail) return res.status(404).json({ error: 'Not found' })
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
    res.json(detail)
  } catch (err) {
    next(err)
  }
})

componentsRouter.put('/:name/file', async (req, res, next) => {
  try {
    const { file, content } = req.body as { file: string; content: string }
    await writeItemFile('components', req.params.name, file, content)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

componentsRouter.delete('/:name', async (req, res, next) => {
  try {
    await deleteItem('components', req.params.name)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})
