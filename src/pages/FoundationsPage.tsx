import { Link } from 'react-router-dom'
import type { IndexResponse } from '../lib/types'
import {
  ColorScalePreview,
  ThemePreview,
  TypographyPreview,
  SpacingPreview,
  RadiusPreview,
  SizingPreview,
  TokenLivePreview,
} from '../components/TokenSections'

const FOUNDATION_CORE = new Set([
  'colors',
  'theme',
  'typography',
  'spacing',
  'radius',
  'sizing',
])

function prettifyTokenTitle(name: string) {
  return name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

interface Props {
  index: IndexResponse | null
}

export function FoundationsPage({ index }: Props) {
  const extraFoundationTokens =
    index?.tokens
      .filter((t) => !FOUNDATION_CORE.has(t.name))
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name)) ?? []

  return (
    <main className="content">
      <header className="hero">
        <div className="hero-eyebrow">Foundations · Live</div>
        <h1 className="hero-title">
          Tokens are the contract.
          <br />
          <em>Everything else is composition.</em>
        </h1>
        <p className="hero-subtitle">
          Primitives and semantic theme tokens drive every pixel of this app. Toggle the theme in
          the sidebar and watch all of these resolve to a different palette without re-rendering a
          single component.
        </p>
        <div className="hero-meta">
          <div className="hero-meta-item">
            <span>Primitives</span>
            <strong>colors.md</strong>
          </div>
          <div className="hero-meta-item">
            <span>Semantic</span>
            <strong>theme.md</strong>
          </div>
          <div className="hero-meta-item">
            <span>Scales</span>
            <strong>{index?.tokens.length ?? '—'} files</strong>
          </div>
        </div>
      </header>

      <FoundationSection id="colors" title="Colors" source="colors.md">
        <ColorScalePreview />
      </FoundationSection>

      <FoundationSection id="theme" title="Theme tokens" source="theme.md">
        <ThemePreview />
      </FoundationSection>

      <FoundationSection id="typography" title="Typography" source="typography.md">
        <TypographyPreview />
      </FoundationSection>

      <FoundationSection id="spacing" title="Spacing" source="spacing.md">
        <SpacingPreview />
      </FoundationSection>

      <FoundationSection id="radius" title="Radius" source="radius.md">
        <RadiusPreview />
      </FoundationSection>

      <FoundationSection id="sizing" title="Sizing & icons" source="sizing.md">
        <SizingPreview />
      </FoundationSection>

      {extraFoundationTokens.map((t) => (
        <FoundationSection
          key={t.name}
          id={t.name}
          title={prettifyTokenTitle(t.name)}
          source={`${t.name}.md`}
          detailSlug={t.name}
        >
          <TokenLivePreview name={t.name} />
        </FoundationSection>
      ))}
    </main>
  )
}

function FoundationSection({
  id,
  title,
  source,
  detailSlug,
  children,
}: {
  id: string
  title: string
  source: string
  detailSlug?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="section">
      <div className="section-header">
        <h2 className="section-title">
          {detailSlug ? (
            <Link to={`/tokens/${encodeURIComponent(detailSlug)}`}>{title}</Link>
          ) : (
            title
          )}
        </h2>
        <span className="section-source">{source}</span>
      </div>
      {children}
    </section>
  )
}
