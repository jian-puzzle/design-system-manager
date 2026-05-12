import { Router } from 'express'
import { config } from '../lib/config.js'
import { paths } from '../lib/paths.js'

export const settingsRouter = Router()

settingsRouter.get('/', async (_req, res, next) => {
  try {
    const cfg = await config.read()
    res.json({
      figmaPatSet: !!cfg.figmaPat,
      designSystemPath: paths.designSystem,
    })
  } catch (err) {
    next(err)
  }
})

settingsRouter.post('/', async (req, res, next) => {
  try {
    const { figmaPat } = req.body as { figmaPat?: string }
    const cfg = await config.read()
    if (typeof figmaPat === 'string' && figmaPat.length > 0) {
      cfg.figmaPat = figmaPat
    }
    await config.write(cfg)
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})
