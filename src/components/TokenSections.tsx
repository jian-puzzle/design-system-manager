import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Square, Star, Heart, Bell, Plus, Download, Settings, ArrowUpRight } from 'lucide-react'
import { rgbStringToHex } from '../lib/colorFormat'
import { api } from '../lib/api'
import { useFsEvents } from '../lib/sse'
import {
  THEME_MD_SPECS,
  colorPrimitivesFromColorsJson,
  flattenThemeFromJson,
  sectionDisplayTitle,
  type ThemeFlatRow,
} from '../lib/themeTokens'
import { ThemeMappingCell } from './ThemeCells'
import { augmentRemWithPx } from '../lib/resolveCssVar'
import type { ItemDetail } from '../lib/types'
import { entriesWithUses } from '../lib/scales'
import { getCssPrefixFromTokenJson } from '../lib/customScaleTokens'

const HUE_NAMES = ['purple', 'green', 'blue', 'yellow', 'orange', 'red', 'pink'] as const
const STEPS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const
const ALPHA_STOPS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const
const TYPE_SCALE = ['header', 'title', 'body', 'label'] as const
const SPACING_KEYS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const
const RADIUS_KEYS = ['none', 'xs', 'sm', 'md', 'lg', 'xl', 'full'] as const

const SPACING_VALUES: Record<string, string> = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  '2xl': '1.5rem',
  '3xl': '2rem',
  '4xl': '3rem',
}

const RADIUS_VALUES: Record<string, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  full: '9999px',
}

interface ResolvedSwatchProps {
  hue: string
  step: (typeof STEPS)[number]
}

function ResolvedSwatch({ hue, step }: ResolvedSwatchProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [hex, setHex] = useState('')
  useEffect(() => {
    if (!ref.current) return
    const computed = getComputedStyle(ref.current).backgroundColor
    setHex(rgbStringToHex(computed))
  }, [hue, step])
  return (
    <div className="swatch-cell" title={`--${hue}-${step}`}>
      <div
        ref={ref}
        className="swatch"
        data-light={step <= 300 ? undefined : 'true'}
        style={{ background: `var(--${hue}-${step})` }}
      >
        <span className="swatch-step">{step}</span>
      </div>
      <div className="swatch-hex">{hex || '\u00A0'}</div>
    </div>
  )
}

export function TokenLivePreview({ name }: { name: string }) {
  switch (name) {
    case 'colors':
      return <ColorScalePreview />
    case 'theme':
      return <ThemeDualTable />
    case 'typography':
      return <TypographyTable />
    case 'spacing':
      return <SpacingTable />
    case 'radius':
      return <RadiusTable />
    case 'sizing':
      return <SizingTable />
    default:
      return <DynamicScaleFoundationPreview slug={name} />
  }
}

export function DynamicScaleFoundationPreview({ slug }: { slug: string }) {
  const [detail, setDetail] = useState<ItemDetail | null>(null)
  const load = useCallback(async () => {
    try {
      const d = await api.get('tokens', slug)
      setDetail(d)
    } catch {
      setDetail(null)
    }
  }, [slug])

  useEffect(() => {
    void load()
  }, [load])

  useFsEvents(
    useCallback(
      (e) => {
        if (e.kind === 'tokens' && e.name === slug) void load()
      },
      [slug, load],
    ),
  )

  if (!detail) {
    return <p className="subsection-desc">Loading…</p>
  }

  const j = detail.json
  if (
    !j ||
    typeof j !== 'object' ||
    typeof (j as { scale?: unknown }).scale !== 'object' ||
    (j as { scale: unknown }).scale === null ||
    Array.isArray((j as { scale: unknown }).scale)
  ) {
    return (
      <p className="subsection-desc">
        This group has no <code className="token">scale</code> map yet. Add tokens on the{' '}
        <Link className="token-strong" to={`/tokens/${encodeURIComponent(slug)}`}>
          {slug}
        </Link>{' '}
        page.
      </p>
    )
  }

  const rawScale = (j as { scale: Record<string, unknown> }).scale
  const entries = entriesWithUses(j, detail.md ?? '', 'scale')
  if (Object.keys(rawScale).length > 0 && entries.length === 0) {
    return (
      <p className="subsection-desc">
        This file&apos;s <code className="token">scale</code> map is not a flat string dictionary. Inspect or edit it on
        the{' '}
        <Link className="token-strong" to={`/tokens/${encodeURIComponent(slug)}`}>
          detail page
        </Link>
        .
      </p>
    )
  }

  const prefix = getCssPrefixFromTokenJson(j, slug)
  const rows: TokenRow[] = entries.map((e) => ({
    token: `--${prefix}-${e.name}`,
    value: (
      <span className="token-numeric">
        <span className="spacing-bar-inline" style={{ width: `var(--${prefix}-${e.name})` }} />
        <code>{augmentRemWithPx(e.value)}</code>
      </span>
    ),
    use: e.use?.trim() ? e.use : '—',
  }))

  return (
    <>
      <p className="subsection-desc">
        Values from <code className="token">{slug}.json</code> (live on <code className="token">:root</code>). Edit on{' '}
        <Link className="token-strong" to={`/tokens/${encodeURIComponent(slug)}`}>
          the detail page
        </Link>
        .
      </p>
      <div className="spacing-grid">
        {entries.map((e) => (
          <div className="spacing-card" key={e.name}>
            <div className="spacing-vis">
              <div className="spacing-bar" style={{ width: `var(--${prefix}-${e.name})` }} />
            </div>
            <div className="spacing-info">
              <span className="spacing-token">
                --{prefix}-{e.name}
              </span>
              <span className="spacing-value">{augmentRemWithPx(e.value)}</span>
            </div>
          </div>
        ))}
      </div>
      <TokenTable rows={rows} caption="Tokens" />
    </>
  )
}

function useResolvedColor(varName: string) {
  const [hex, setHex] = useState('')
  useEffect(() => {
    const probe = document.createElement('div')
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;'
    document.body.appendChild(probe)
    const update = () => {
      probe.style.background = `var(${varName})`
      const computed = getComputedStyle(probe).backgroundColor
      setHex(rgbStringToHex(computed))
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => {
      observer.disconnect()
      probe.remove()
    }
  }, [varName])
  return hex
}

export interface TokenRow {
  token: string
  value: ReactNode
  use: string
}

export function TokenTable({
  rows,
  caption,
  valueLabel = 'Value',
}: {
  rows: TokenRow[]
  caption?: string
  valueLabel?: string
}) {
  return (
    <div className="token-table-wrap">
      {caption && <h3 className="subsection-title">{caption}</h3>}
      <table className="token-table">
        <thead>
          <tr>
            <th>Token</th>
            <th>{valueLabel}</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.token}>
              <td>
                <code className="token-cell">{r.token}</code>
              </td>
              <td>{r.value}</td>
              <td className="token-use">{r.use}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ResolvedColorValue({ varName }: { varName: string }) {
  const hex = useResolvedColor(varName)
  return (
    <span className="token-color-value">
      <span className="token-color-chip" style={{ background: `var(${varName})` }} />
      <code>{hex || '—'}</code>
    </span>
  )
}

const SPACING_USE: Record<string, string> = {
  xs: 'Tight inline gaps; icon-to-text spacing.',
  sm: 'Compact rows; control padding-x.',
  md: 'Default control padding.',
  lg: 'Section breathing; default gap.',
  xl: 'Card and panel inner padding.',
  '2xl': 'Between subsections.',
  '3xl': 'Between sections.',
  '4xl': 'Hero / page edge padding.',
}

const RADIUS_USE: Record<string, string> = {
  none: 'Square corners; tables, cells.',
  xs: 'Tags, dense controls.',
  sm: 'Inputs, default buttons.',
  md: 'Cards, popovers.',
  lg: 'Panels, modals.',
  xl: 'Hero / login cards.',
  full: 'Pills, avatars, switches.',
}

const COMPONENT_HEIGHT_USE: Record<string, string> = {
  sm: 'Dense controls; toolbar buttons.',
  md: 'Default buttons, inputs, tags.',
  lg: 'Primary CTAs, hero forms.',
}

const ICON_USE: Record<string, string> = {
  sm: 'Inline glyphs in body text.',
  md: 'Default action icons.',
  lg: 'Navigation, prominent buttons.',
  xl: 'Hero / header icons.',
}

const TYPE_USE: Record<string, string> = {
  header: 'Hero / page titles.',
  title: 'Section and card titles.',
  body: 'Body copy, default text.',
  label: 'Labels, captions, metadata.',
}

const FONT_WEIGHT_USE: Record<string, string> = {
  regular: 'Default body weight.',
  medium: 'Subtle emphasis; titles, labels.',
  semibold: 'Strong emphasis; hero headings.',
}

export function SpacingTable() {
  const rows: TokenRow[] = SPACING_KEYS.map((k) => ({
    token: `--space-${k}`,
    value: (
      <span className="token-numeric">
        <span className="spacing-bar-inline" style={{ width: `var(--space-${k})` }} />
        <code>
          {augmentRemWithPx(SPACING_VALUES[k])}
        </code>
      </span>
    ),
    use: SPACING_USE[k],
  }))
  return <TokenTable rows={rows} />
}

export function RadiusTable() {
  const rows: TokenRow[] = RADIUS_KEYS.map((k) => ({
    token: `--radius-${k}`,
    value: (
      <span className="token-numeric">
        <span
          className="radius-chip"
          style={{ borderRadius: `var(--radius-${k})` }}
          aria-hidden
        />
        <code>{augmentRemWithPx(RADIUS_VALUES[k])}</code>
      </span>
    ),
    use: RADIUS_USE[k],
  }))
  return <TokenTable rows={rows} />
}

const COMPONENT_HEIGHTS: Record<string, string> = {
  sm: '1.75rem',
  md: '2.25rem',
  lg: '2.75rem',
}

const ICON_SIZES: Record<string, string> = {
  sm: '0.75rem',
  md: '1rem',
  lg: '1.25rem',
  xl: '1.5rem',
}

export function SizingTable() {
  const componentRows: TokenRow[] = (['sm', 'md', 'lg'] as const).map((k) => ({
    token: `--component-height-${k}`,
    value: (
      <code>
        {augmentRemWithPx(COMPONENT_HEIGHTS[k])}
      </code>
    ),
    use: COMPONENT_HEIGHT_USE[k],
  }))
  const iconRows: TokenRow[] = (['sm', 'md', 'lg', 'xl'] as const).map((k) => ({
    token: `--icon-${k}`,
    value: (
      <code>
        {augmentRemWithPx(ICON_SIZES[k])}
      </code>
    ),
    use: ICON_USE[k],
  }))
  return (
    <>
      <TokenTable rows={componentRows} caption="Component heights" />
      <TokenTable rows={iconRows} caption="Icon sizes" />
    </>
  )
}

export function TypographyTable() {
  const scaleRows: TokenRow[] = TYPE_SCALE.flatMap((t) => {
    const sizes: Record<string, { size: string; lh: string }> = {
      header: { size: '1.25rem', lh: '1.75rem' },
      title: { size: '1rem', lh: '1.5rem' },
      body: { size: '0.8125rem', lh: '1.25rem' },
      label: { size: '0.6875rem', lh: '1rem' },
    }
    const s = sizes[t]
    return [
      {
        token: `--type-${t}-size`,
        value: (
          <code>
            {augmentRemWithPx(s.size)}
          </code>
        ),
        use: TYPE_USE[t],
      },
      {
        token: `--type-${t}-lh`,
        value: (
          <code>
            {augmentRemWithPx(s.lh)}
          </code>
        ),
        use: `Line height for ${t}.`,
      },
    ]
  })
  const weightRows: TokenRow[] = (['regular', 'medium', 'semibold'] as const).map((w) => ({
    token: `--font-${w}`,
    value: <code>{w === 'regular' ? 400 : w === 'medium' ? 500 : 600}</code>,
    use: FONT_WEIGHT_USE[w],
  }))
  const familyRows: TokenRow[] = [
    {
      token: '--font-sans',
      value: <code>Inter, -apple-system, sans-serif</code>,
      use: 'Default UI font; everything that is not code.',
    },
    {
      token: '--font-mono',
      value: <code>'JetBrains Mono', 'SF Mono', Menlo, monospace</code>,
      use: 'Code blocks, IDs, token names.',
    },
  ]
  return (
    <>
      <TokenTable rows={scaleRows} caption="Type scale" />
      <TokenTable rows={weightRows} caption="Weights" />
      <TokenTable rows={familyRows} caption="Families" />
    </>
  )
}

const ACCENT_FAMILIES: { name: string; use: string }[] = [
  { name: 'positive', use: 'Success states, confirmations, positive metrics.' },
  { name: 'info', use: 'Informational callouts, neutral status.' },
  { name: 'error', use: 'Destructive actions, errors, danger states.' },
  { name: 'warning', use: 'Cautions, pending states, soft alerts.' },
  { name: 'special', use: 'Featured / premium content; AI affordances.' },
  { name: 'monetize', use: 'Pricing, billing, monetization surfaces.' },
]

const ACCENT_LEVEL_USE: Record<string, string> = {
  highlight: 'Most prominent (hover, pressed, focus).',
  base: 'Default fill / text accent.',
  subdue: 'Subtle backgrounds, secondary chrome.',
  'more-subdue': 'Quietest tint, large fills behind copy.',
}

const THEME_TABLE_GROUPS: { title: string; items: { name: string; use: string }[] }[] = [
  {
    title: 'Surface',
    items: [
      { name: '--surface-base', use: 'Page background; default canvas.' },
      { name: '--surface-lifted', use: 'Low-opacity overlay layered on the base for cards, popovers, modals.' },
    ],
  },
  {
    title: 'Icon',
    items: [
      { name: '--icon-primary', use: 'Default icon fill.' },
      { name: '--icon-secondary', use: 'Supporting icon fill.' },
      { name: '--icon-tertiary', use: 'Quietest icon fill; metadata, hints.' },
      { name: '--icon-button', use: 'Icon inside filled buttons (always black).' },
      { name: '--icon-button-disabled', use: 'Icon inside disabled buttons.' },
      { name: '--icon-positive', use: 'Success icons.' },
      { name: '--icon-error', use: 'Destructive / error icons.' },
      { name: '--icon-warning', use: 'Warning icons.' },
      { name: '--icon-link', use: 'Linked icons.' },
      { name: '--icon-link-hover', use: 'Linked icons on hover.' },
      { name: '--icon-highlight', use: 'Strongest emphasis; hero icons.' },
    ],
  },
  ...ACCENT_FAMILIES.map((family) => ({
    title: `Accent · ${family.name}`,
    items: (['highlight', 'base', 'subdue', 'more-subdue'] as const).map((level) => ({
      name: `--accent-${family.name}-${level}`,
      use: `${ACCENT_LEVEL_USE[level]} (${family.use})`,
    })),
  })),
  {
    title: 'Outline',
    items: [
      { name: '--outline-most-highlight', use: 'Strongest borders; focus rings.' },
      { name: '--outline-more-highlight', use: 'Strong borders.' },
      { name: '--outline-highlight', use: 'Default emphasized borders.' },
      { name: '--outline-base', use: 'Default outlines on inputs and cards.' },
      { name: '--outline-subdue', use: 'Subtle dividers.' },
      { name: '--outline-more-subdue', use: 'Quieter dividers.' },
      { name: '--outline-most-subdue', use: 'Hairline dividers; section edges.' },
      { name: '--outline-error', use: 'Error-state outlines (same in both modes).' },
    ],
  },
  {
    title: 'Text',
    items: [
      { name: '--text-primary', use: 'Default body text.' },
      { name: '--text-secondary', use: 'Supporting copy, descriptions.' },
      { name: '--text-tertiary', use: 'Hints, placeholders, metadata.' },
      { name: '--text-button', use: 'Text inside filled buttons.' },
      { name: '--text-button-disabled', use: 'Text inside disabled buttons.' },
      { name: '--text-positive', use: 'Success messages, positive metrics.' },
      { name: '--text-error', use: 'Error messages, destructive copy.' },
      { name: '--text-warning', use: 'Warnings, cautionary copy.' },
      { name: '--text-link', use: 'Inline links.' },
      { name: '--text-link-hover', use: 'Inline links on hover.' },
      { name: '--text-highlight', use: 'Emphasized headings, hero copy.' },
    ],
  },
]

export function ThemeTable() {
  return (
    <>
      <p className="subsection-desc">
        Semantic tokens that resolve to primitives. Components reference these — never{' '}
        <code>colors.md</code> primitives directly. Toggle dark/light in the sidebar to watch
        values flip.
      </p>
      {THEME_TABLE_GROUPS.map((group) => {
        const rows: TokenRow[] = group.items.map((it) => ({
          token: it.name,
          value: <ResolvedColorValue varName={it.name} />,
          use: it.use,
        }))
        return <TokenTable key={group.title} rows={rows} caption={group.title} />
      })}
    </>
  )
}

export function ThemeDualTable() {
  const [flat, setFlat] = useState<ThemeFlatRow[]>([])
  const [colorsJson, setColorsJson] = useState<unknown>(null)
  const load = useCallback(async () => {
    try {
      const [t, c] = await Promise.all([
        api.get('tokens', 'theme'),
        api.get('tokens', 'colors'),
      ])
      setFlat(flattenThemeFromJson(t.json, t.md))
      setColorsJson(c.json)
    } catch {
      setFlat([])
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])
  useFsEvents(
    useCallback(
      (e) => {
        if (e.kind === 'tokens' && (e.name === 'theme' || e.name === 'colors')) load()
      },
      [load],
    ),
  )
  const primSet = useMemo(
    () => new Set(colorPrimitivesFromColorsJson(colorsJson)),
    [colorsJson],
  )
  const groups = useMemo(() => {
    const m = new Map<string, ThemeFlatRow[]>()
    for (const r of flat) {
      const list = m.get(r.sectionKey)
      if (list) list.push(r)
      else m.set(r.sectionKey, [r])
    }
    return THEME_MD_SPECS.map((spec) => ({
      spec,
      rows: m.get(spec.sectionKey) ?? [],
    })).filter((g) => g.rows.length > 0)
  }, [flat])

  return (
    <>
      <p className="subsection-desc">
        Semantic tokens that resolve to primitives. Each row shows the color mapping (
        <code className="token">var(--…)</code>) and the resolved hex for light and dark
        themes. Values follow <code className="token">theme.json</code> and stay in sync when
        you edit the Colors page. Missing primitives are flagged.
      </p>
      {groups.map(({ spec, rows }) => (
        <div className="token-table-wrap" key={spec.sectionKey}>
          <h3 className="subsection-title">{sectionDisplayTitle(spec.sectionKey)}</h3>
          <table className="token-table theme-dual-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Light mode</th>
                <th>Dark mode</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((it) => (
                <tr key={it.token}>
                  <td>
                    <code className="token-cell">{it.token}</code>
                  </td>
                  <td className="theme-dual-td">
                    <ThemeMappingCell
                      semanticToken={it.token}
                      mapping={it.light}
                      surfaceMode="light"
                      primitives={primSet}
                    />
                  </td>
                  <td className="theme-dual-td">
                    <ThemeMappingCell
                      semanticToken={it.token}
                      mapping={it.dark}
                      surfaceMode="dark"
                      primitives={primSet}
                    />
                  </td>
                  <td className="token-use">{it.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  )
}

export function ColorScaleHuesHeader() {
  return (
    <div className="subsection">
      <h3 className="subsection-title">Hues</h3>
      <p className="subsection-desc">
        Each hue has nine steps. Step <span className="token-strong">500</span> is the base; the
        others derive from it via{' '}
        <span className="token-strong">color-mix(in srgb, base 80%, white|black)</span>. Change a
        base and the ramp recomputes — no manual updates.
      </p>
    </div>
  )
}

export function ColorScaleSwatchGrid({
  hueNames,
}: {
  hueNames?: readonly string[]
} = {}) {
  const names = hueNames ?? HUE_NAMES
  return (
    <>
      {names.map((hue) => (
        <div className="hue-row" key={hue}>
          <div className="hue-label">{hue}</div>
          {STEPS.map((step) => (
            <ResolvedSwatch key={step} hue={hue} step={step} />
          ))}
        </div>
      ))}
    </>
  )
}

export function ColorScaleAlphaSection() {
  return (
    <div className="subsection">
      <h3 className="subsection-title">Black & white alpha</h3>
      <p className="subsection-desc">
        Alpha ramps for overlays and tinted backgrounds. Convention:{' '}
        <span className="token-strong">label ÷ 10 = percent</span>. So{' '}
        <span className="token-strong">--white-25</span> resolves to 2.5%.
      </p>
      {(['black', 'white'] as const).map((tone) => (
        <div className="alpha-row" key={tone}>
          <div className="hue-label">{tone}</div>
          {ALPHA_STOPS.map((stop) => (
            <div
              key={stop}
              className="alpha-swatch"
              style={{
                background: `var(--${tone}-${stop})`,
                color: tone === 'black' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)',
              }}
            >
              {stop}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function ColorScaleNeutralsSection() {
  return (
    <div className="subsection">
      <h3 className="subsection-title">Neutrals</h3>
      <p className="subsection-desc">
        Tinted dark surfaces. Used to back the dark-theme app surface and lifted overlays.
      </p>
      <div className="theme-grid">
        {[
          { name: '--neutral', value: '#121221' },
          { name: '--neutral-subdue', value: '#171629' },
        ].map((t) => (
          <div className="theme-card" key={t.name}>
            <div className="theme-card-swatch" style={{ background: `var(${t.name})` }} />
            <div className="theme-card-info">
              <div className="theme-card-name">{t.name}</div>
              <div className="theme-card-resolved">{t.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface ColorScalePreviewProps {
  hueNames?: readonly string[]
  omitHuesHeader?: boolean
}

export function ColorScalePreview({
  hueNames,
  omitHuesHeader,
}: ColorScalePreviewProps = {}) {
  return (
    <>
      <div className="subsection">
        {!omitHuesHeader && (
          <>
            <h3 className="subsection-title">Hues</h3>
            <p className="subsection-desc">
              Each hue has nine steps. Step <span className="token-strong">500</span> is the base;
              the others derive from it via{' '}
              <span className="token-strong">color-mix(in srgb, base 80%, white|black)</span>.
              Change a base and the ramp recomputes — no manual updates.
            </p>
          </>
        )}
        <ColorScaleSwatchGrid hueNames={hueNames} />
      </div>
      <ColorScaleAlphaSection />
      <ColorScaleNeutralsSection />
    </>
  )
}

type ThemeKind = 'swatch' | 'text'
type ThemeGroup = { title: string; items: { name: string; kind: ThemeKind }[] }

const THEME_GROUPS: ThemeGroup[] = [
  {
    title: 'Surface',
    items: [
      { name: '--surface-base', kind: 'swatch' },
      { name: '--surface-lifted', kind: 'swatch' },
    ],
  },
  {
    title: 'Text',
    items: [
      '--text-primary',
      '--text-secondary',
      '--text-tertiary',
      '--text-button',
      '--text-button-disabled',
      '--text-positive',
      '--text-error',
      '--text-warning',
      '--text-link',
      '--text-link-hover',
      '--text-highlight',
    ].map((name) => ({ name, kind: 'text' as const })),
  },
  {
    title: 'Accent',
    items: [
      '--accent-positive-base',
      '--accent-positive-highlight',
      '--accent-positive-subdue',
      '--accent-info-base',
      '--accent-info-highlight',
      '--accent-error-base',
      '--accent-error-highlight',
      '--accent-warning-base',
      '--accent-special-base',
      '--accent-monetize-base',
    ].map((name) => ({ name, kind: 'swatch' as const })),
  },
  {
    title: 'Outline',
    items: [
      '--outline-most-highlight',
      '--outline-more-highlight',
      '--outline-highlight',
      '--outline-base',
      '--outline-subdue',
      '--outline-more-subdue',
      '--outline-most-subdue',
      '--outline-error',
    ].map((name) => ({ name, kind: 'swatch' as const })),
  },
]

export function ThemePreview() {
  return (
    <>
      <p className="subsection-desc">
        Semantic tokens that resolve to primitives. Components reference these — never the
        underlying primitives. Toggle dark/light in the sidebar to see them flip.
      </p>
      {THEME_GROUPS.map((group) => (
        <div className="theme-group" key={group.title}>
          <div className="theme-group-title">{group.title}</div>
          <div className="theme-grid">
            {group.items.map((item) =>
              item.kind === 'swatch' ? (
                <div className="theme-card" key={item.name}>
                  <div className="theme-card-swatch" style={{ background: `var(${item.name})` }} />
                  <div className="theme-card-info">
                    <div className="theme-card-name">{item.name}</div>
                  </div>
                </div>
              ) : (
                <div className="theme-card" key={item.name}>
                  <div
                    className="theme-card-text"
                    style={{ color: `var(${item.name})` }}
                    aria-hidden
                  >
                    Aa
                  </div>
                  <div className="theme-card-info">
                    <div className="theme-card-name">{item.name}</div>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      ))}
    </>
  )
}

export function TypographyPreview() {
  return (
    <>
      {TYPE_SCALE.map((token) => (
        <div className="type-row" key={token}>
          <div className="type-meta">
            <div className="type-meta-name">{token}</div>
            <div className="type-meta-token">
              --type-{token}-size / --type-{token}-lh
            </div>
          </div>
          <div
            className="type-sample"
            style={{
              fontSize: `var(--type-${token}-size)`,
              lineHeight: `var(--type-${token}-lh)`,
              fontWeight:
                token === 'header' || token === 'title'
                  ? 'var(--font-medium)'
                  : 'var(--font-regular)',
              color:
                token === 'header' || token === 'title'
                  ? 'var(--text-highlight)'
                  : 'var(--text-primary)',
            }}
          >
            The system that documents itself — typography is decided once, applied everywhere.
          </div>
        </div>
      ))}
    </>
  )
}

export function SpacingPreview() {
  return (
    <>
      <p className="subsection-desc">
        Eight T-shirt sizes from <span className="token-strong">xs</span> to{' '}
        <span className="token-strong">4xl</span>. Use them for padding, gap, and margin. Pixel
        values in components are a code-review smell.
      </p>
      <div className="spacing-grid">
        {SPACING_KEYS.map((k) => (
          <div className="spacing-card" key={k}>
            <div className="spacing-vis">
              <div className="spacing-bar" style={{ width: `var(--space-${k})` }} />
            </div>
            <div className="spacing-info">
              <span className="spacing-token">--space-{k}</span>
              <span className="spacing-value">
                {augmentRemWithPx(SPACING_VALUES[k])}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function RadiusPreview() {
  return (
    <div className="radius-grid">
      {RADIUS_KEYS.map((k) => (
        <div className="radius-card" key={k}>
          <div className="radius-vis" style={{ borderRadius: `var(--radius-${k})` }} />
          <div className="radius-info">
            <span className="radius-token">--radius-{k}</span>
            <span className="radius-value">{augmentRemWithPx(RADIUS_VALUES[k])}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function SizingPreview() {
  return (
    <>
      <h3 className="subsection-title">Icon sizes</h3>
      <p className="subsection-desc">
        Four icon sizes drive the rhythm of inline action affordances. Use{' '}
        <span className="token-strong">md</span> as the default; bump up only when the icon is the
        primary affordance.
      </p>
      <div className="icon-sizes">
        {(['sm', 'md', 'lg', 'xl'] as const).map((size) => {
          const px = { sm: 12, md: 16, lg: 20, xl: 24 }[size]
          return (
            <div className="icon-size-card" key={size}>
              <Star size={px} />
              <div className="token">--icon-{size}</div>
              <div className="token-strong">{px}px</div>
            </div>
          )
        })}
      </div>

      <h3 className="subsection-title" style={{ marginTop: 'var(--space-3xl)' }}>
        Component heights
      </h3>
      <p className="subsection-desc">
        Three sizes for buttons, inputs, tags, and similar interactive elements.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))',
          gap: 'var(--space-md)',
        }}
      >
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div
            key={size}
            style={{
              padding: 'var(--space-lg)',
              border: '1px solid var(--outline-most-subdue)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 'var(--space-sm)',
              background: 'var(--surface-base)',
            }}
          >
            <button className={`btn btn-primary btn-${size}`}>Button</button>
            <div className="token">--component-height-{size}</div>
          </div>
        ))}
      </div>

      <h3 className="subsection-title" style={{ marginTop: 'var(--space-3xl)' }}>
        Sample glyphs
      </h3>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(7rem, 1fr))',
          gap: 'var(--space-sm)',
        }}
      >
        {[
          { Icon: Square, name: 'square' },
          { Icon: Star, name: 'star' },
          { Icon: Heart, name: 'heart' },
          { Icon: Bell, name: 'bell' },
          { Icon: Plus, name: 'plus' },
          { Icon: Download, name: 'download' },
          { Icon: Settings, name: 'settings' },
          { Icon: ArrowUpRight, name: 'arrow-up-right' },
        ].map(({ Icon, name }) => (
          <div
            key={name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md)',
              background: 'var(--surface-base)',
              border: '1px solid var(--outline-most-subdue)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <Icon size={16} color="var(--icon-primary)" />
            <span className="token">{name}</span>
          </div>
        ))}
      </div>
    </>
  )
}
