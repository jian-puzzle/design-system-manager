import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { tokensRouter } from './routes/tokens.js'
import { componentsRouter } from './routes/components.js'
import { templatesRouter } from './routes/templates.js'
import { uploadRouter } from './routes/upload.js'
import { figmaRouter } from './routes/figma.js'
import { exportRouter } from './routes/export.js'
import { settingsRouter } from './routes/settings.js'
import { indexRouter } from './routes/index_route.js'
import { eventsRouter, watchDesignSystem } from './routes/events.js'
import { paths } from './lib/paths.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = Number(process.env.PORT ?? 5274)

app.use(cors())
app.use(express.json({ limit: '5mb' }))

/** In dev, the UI is Vite (default :5273). People often open the API port by mistake and see a blank 404. */
if (process.env.NODE_ENV !== 'production') {
  app.get('/', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>Design System Manager — API</title></head>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1.5rem;line-height:1.5;color:#111">
  <h1 style="font-size:1.25rem">This is the API server</h1>
  <p>Open the app in Vite instead:</p>
  <p><a href="http://localhost:5273" style="font-weight:600">http://localhost:5273</a></p>
  <p style="color:#555;font-size:0.9rem">Run <code>npm run dev</code> from the repo root (starts API + Vite together).</p>
</body></html>`)
  })
}

app.get('/api/health', (_req, res) => res.json({ ok: true, designSystem: paths.designSystem }))

app.use('/api/index', indexRouter)
app.use('/api/tokens', tokensRouter)
app.use('/api/components', componentsRouter)
app.use('/api/templates', templatesRouter)
app.use('/api/upload', uploadRouter)
app.use('/api/figma', figmaRouter)
app.use('/api/export', exportRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/events', eventsRouter)

if (process.env.NODE_ENV === 'production') {
  const distDir = path.resolve(__dirname, '..', 'dist')
  app.use(express.static(distDir))
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
}

watchDesignSystem(paths.designSystem)

app.listen(PORT, () => {
  console.log(`design-system-manager api listening on http://localhost:${PORT}`)
  console.log(`source of truth: ${paths.designSystem}`)
})
