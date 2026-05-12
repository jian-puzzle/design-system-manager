import { Router, type Response } from 'express'
import chokidar from 'chokidar'
import path from 'node:path'
import { paths } from '../lib/paths.js'

export const eventsRouter = Router()

const clients = new Set<Response>()

eventsRouter.get('/', (_req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders?.()
  res.write(': connected\n\n')
  clients.add(res)
  const heartbeat = setInterval(() => {
    res.write(`: ping ${Date.now()}\n\n`)
  }, 25000)
  res.on('close', () => {
    clearInterval(heartbeat)
    clients.delete(res)
  })
})

function broadcast(event: string, data: Record<string, unknown>) {
  const payload = JSON.stringify(data)
  for (const r of clients) {
    r.write(`event: ${event}\n`)
    r.write(`data: ${payload}\n\n`)
  }
}

export function watchDesignSystem(root: string) {
  const watcher = chokidar.watch(root, {
    ignoreInitial: true,
    persistent: true,
    awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 50 },
  })
  watcher
    .on('add', (p) => emitFs('add', p))
    .on('change', (p) => emitFs('change', p))
    .on('unlink', (p) => emitFs('unlink', p))
    .on('error', (err) => console.error('watcher error', err))

  function emitFs(type: 'add' | 'change' | 'unlink', file: string) {
    const rel = path.relative(root, file)
    const segs = rel.split(path.sep)
    const kind = segs[0] as 'tokens' | 'components' | 'templates'
    let name: string | undefined
    if (kind === 'tokens') {
      name = path.basename(segs[1] ?? '', path.extname(segs[1] ?? ''))
    } else {
      name = segs[1]
    }
    broadcast('fs', { type, kind, path: rel, name })
  }
}
