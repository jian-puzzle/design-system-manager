import { useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { Home } from './pages/Home'
import { FoundationsPage } from './pages/FoundationsPage'
import { ComponentsBrowser } from './pages/ComponentsBrowser'
import { TemplatesBrowser } from './pages/TemplatesBrowser'
import { DetailView } from './pages/DetailView'
import { SettingsPage } from './pages/SettingsPage'
import { api } from './lib/api'
import type { IndexResponse } from './lib/types'
import { getStoredTheme, setTheme } from './lib/theme'
import { useFsEvents } from './lib/sse'
import { ToastProvider } from './components/Toast'
import { ConfirmProvider } from './components/ConfirmDialog'
import {
  alphaStopsFromJson,
  applyAlphaStops,
  applyHues,
  applyNeutrals,
  huesFromJson,
  neutralsFromJson,
  stepPercentsFromJson,
  type HueEntry,
  type NeutralEntry,
} from './lib/colors'
import {
  applyScale,
  entriesFromJson as scaleEntriesFromJson,
  type ScaleEntry,
} from './lib/scales'
import { getCssPrefixFromTokenJson } from './lib/customScaleTokens'
import { applyTypography, snapshotTypographyKeys } from './lib/typography'
import { flattenThemeFromJson } from './lib/themeTokens'
import { applyThemeRuntime } from './lib/themeRuntime'

export function App() {
  const [index, setIndex] = useState<IndexResponse | null>(null)
  const [indexLoadError, setIndexLoadError] = useState<string | null>(null)
  const [theme, setThemeState] = useState(getStoredTheme())

  useEffect(() => {
    setTheme(theme)
  }, [theme])

  const refreshIndex = useCallback(async () => {
    try {
      const data = await api.index()
      setIndex(data)
      setIndexLoadError(null)
    } catch (err) {
      console.error('Failed to load index', err)
      const msg = err instanceof Error ? err.message : String(err)
      setIndexLoadError(msg)
    }
  }, [])

  useEffect(() => {
    refreshIndex()
  }, [refreshIndex])

  const prevHuesRef = useRef<HueEntry[]>([])
  const prevNeutralsRef = useRef<NeutralEntry[]>([])
  const prevAlphaStopsRef = useRef<number[]>([])
  const refreshColorOverrides = useCallback(async () => {
    try {
      const detail = await api.get('tokens', 'colors')
      const percents = stepPercentsFromJson(detail.json)

      const hues = huesFromJson(detail.json)
      applyHues(hues, prevHuesRef.current, percents)
      prevHuesRef.current = hues

      const neutrals = neutralsFromJson(detail.json)
      applyNeutrals(neutrals, prevNeutralsRef.current)
      prevNeutralsRef.current = neutrals

      const stops = alphaStopsFromJson(detail.json)
      applyAlphaStops(stops, prevAlphaStopsRef.current)
      prevAlphaStopsRef.current = stops
    } catch {
      // colors token missing — fall back to compiled tokens.css defaults
    }
  }, [])

  const prevRadiusRef = useRef<ScaleEntry[]>([])
  const prevSpaceRef = useRef<ScaleEntry[]>([])
  const prevHeightRef = useRef<ScaleEntry[]>([])
  const prevIconRef = useRef<ScaleEntry[]>([])
  const prevTypographySnapRef = useRef(snapshotTypographyKeys({}))
  const refreshTypographyOverrides = useCallback(async () => {
    try {
      const d = await api.get('tokens', 'typography')
      applyTypography(d.json, prevTypographySnapRef.current)
      prevTypographySnapRef.current = snapshotTypographyKeys(d.json)
    } catch {
      /* typography token missing */
    }
  }, [])

  const refreshThemeOverrides = useCallback(async () => {
    try {
      const d = await api.get('tokens', 'theme')
      const rows = flattenThemeFromJson(d.json, d.md)
      applyThemeRuntime(rows)
    } catch {
      applyThemeRuntime([])
    }
  }, [])
  const refreshScaleOverrides = useCallback(async (only?: 'radius' | 'spacing' | 'sizing') => {
    const tasks: Promise<unknown>[] = []
    if (!only || only === 'radius') {
      tasks.push(
        api.get('tokens', 'radius').then((d) => {
          const entries = scaleEntriesFromJson(d.json, 'scale')
          applyScale('radius', entries, prevRadiusRef.current)
          prevRadiusRef.current = entries
        }).catch(() => {}),
      )
    }
    if (!only || only === 'spacing') {
      tasks.push(
        api.get('tokens', 'spacing').then((d) => {
          const entries = scaleEntriesFromJson(d.json, 'scale')
          applyScale('space', entries, prevSpaceRef.current)
          prevSpaceRef.current = entries
        }).catch(() => {}),
      )
    }
    if (!only || only === 'sizing') {
      tasks.push(
        api.get('tokens', 'sizing').then((d) => {
          const heights = scaleEntriesFromJson(d.json, 'componentHeight')
          applyScale('component-height', heights, prevHeightRef.current)
          prevHeightRef.current = heights
          const icons = scaleEntriesFromJson(d.json, 'icon')
          applyScale('icon', icons, prevIconRef.current)
          prevIconRef.current = icons
        }).catch(() => {}),
      )
    }
    await Promise.all(tasks)
  }, [])

  const prevDynamicScaleRef = useRef<Record<string, { prefix: string; entries: ScaleEntry[] }>>({})
  const DYNAMIC_SCALE_SKIP = new Set([
    'colors',
    'theme',
    'typography',
    'spacing',
    'radius',
    'sizing',
  ])
  const refreshDynamicScaleTokens = useCallback(async () => {
    try {
      const idx = await api.index()
      const seen = new Set<string>()
      for (const t of idx.tokens) {
        if (DYNAMIC_SCALE_SKIP.has(t.name)) continue
        const d = await api.get('tokens', t.name)
        const j = d.json
        if (
          !j ||
          typeof j !== 'object' ||
          typeof (j as { scale?: unknown }).scale !== 'object' ||
          (j as { scale: unknown }).scale === null ||
          Array.isArray((j as { scale: unknown }).scale)
        ) {
          continue
        }
        const prefix = getCssPrefixFromTokenJson(j, t.name)
        const entries = scaleEntriesFromJson(j, 'scale')
        const prev = prevDynamicScaleRef.current[t.name]
        applyScale(prefix, entries, prev?.entries)
        prevDynamicScaleRef.current[t.name] = { prefix, entries: entries.map((e) => ({ ...e })) }
        seen.add(t.name)
      }
      for (const slug of Object.keys(prevDynamicScaleRef.current)) {
        if (!seen.has(slug)) {
          const prev = prevDynamicScaleRef.current[slug]
          applyScale(prev.prefix, [], prev.entries)
          delete prevDynamicScaleRef.current[slug]
        }
      }
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    refreshColorOverrides()
    refreshScaleOverrides()
    refreshTypographyOverrides()
    refreshThemeOverrides()
    void refreshDynamicScaleTokens()
  }, [
    refreshColorOverrides,
    refreshScaleOverrides,
    refreshTypographyOverrides,
    refreshThemeOverrides,
    refreshDynamicScaleTokens,
  ])

  useFsEvents(
    useCallback(
      (e) => {
        refreshIndex()
        if (e.kind === 'tokens' && e.name === 'colors') {
          refreshColorOverrides()
        }
        if (
          e.kind === 'tokens' &&
          (e.name === 'radius' || e.name === 'spacing' || e.name === 'sizing')
        ) {
          refreshScaleOverrides(e.name)
        }
        if (e.kind === 'tokens' && e.name === 'typography') {
          refreshTypographyOverrides()
        }
        if (e.kind === 'tokens' && e.name === 'theme') {
          refreshThemeOverrides()
        }
        if (e.kind === 'tokens') {
          void refreshDynamicScaleTokens()
        }
      },
      [
        refreshIndex,
        refreshColorOverrides,
        refreshScaleOverrides,
        refreshTypographyOverrides,
        refreshThemeOverrides,
        refreshDynamicScaleTokens,
      ],
    ),
  )

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="app">
          <Sidebar index={index} theme={theme} onThemeChange={setThemeState} onIndexChange={refreshIndex} />
          <div className="app-main">
            {indexLoadError ? (
              <div
                className="api-offline-banner"
                role="alert"
                style={{
                  padding: 'var(--space-md) var(--space-xl)',
                  background: 'var(--accent-error-more-subdue)',
                  borderBottom: '1px solid var(--accent-error-base)',
                  color: 'var(--text-primary)',
                  fontSize: 'var(--type-body-size)',
                }}
              >
                <strong style={{ display: 'block', marginBottom: 'var(--space-xs)' }}>
                  Could not load the design-system index from the API.
                </strong>
                <span style={{ color: 'var(--text-secondary)' }}>{indexLoadError}</span>
                <p style={{ marginTop: 'var(--space-sm)', color: 'var(--text-secondary)' }}>
                  From the project root run <code className="token-strong">npm run dev</code> so both Vite (this page)
                  and the API on port 5274 are running. If you only started the API, open{' '}
                  <a href="http://localhost:5273" style={{ color: 'var(--text-link)' }}>
                    http://localhost:5273
                  </a>{' '}
                  in dev.
                </p>
              </div>
            ) : null}
            <TopBar />
            <Routes>
              <Route path="/" element={<Home index={index} />} />
              <Route path="/foundations" element={<FoundationsPage index={index} />} />
              <Route path="/components" element={<ComponentsBrowser index={index} />} />
              <Route path="/templates" element={<TemplatesBrowser index={index} />} />
              <Route path="/tokens/:name" element={<DetailView kind="tokens" />} />
              <Route path="/components/:name" element={<DetailView kind="components" />} />
              <Route path="/templates/:name" element={<DetailView kind="templates" />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </ConfirmProvider>
    </ToastProvider>
  )
}
