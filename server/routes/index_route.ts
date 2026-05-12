import { Router } from 'express'
import { listAll } from '../lib/fsStore.js'

export const indexRouter = Router()

indexRouter.get('/', async (_req, res, next) => {
  try {
    const data = await listAll()
    res.json(data)
  } catch (err) {
    next(err)
  }
})
