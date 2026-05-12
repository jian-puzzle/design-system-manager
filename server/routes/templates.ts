import { Router } from 'express'
import { loadItem, writeItemFile, deleteItem } from '../lib/fsStore.js'

export const templatesRouter = Router()

templatesRouter.get('/:name', async (req, res, next) => {
  try {
    const detail = await loadItem('templates', req.params.name)
    if (!detail) return res.status(404).json({ error: 'Not found' })
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
    res.json(detail)
  } catch (err) {
    next(err)
  }
})

templatesRouter.put('/:name/file', async (req, res, next) => {
  try {
    const { file, content } = req.body as { file: string; content: string }
    await writeItemFile('templates', req.params.name, file, content)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

templatesRouter.delete('/:name', async (req, res, next) => {
  try {
    await deleteItem('templates', req.params.name)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})
