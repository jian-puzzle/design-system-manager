import React, { useEffect, useMemo, useState } from 'react'
import type { ItemDetail } from '../lib/types'
import { parseTokenPropertySections } from '../lib/componentTokenTable'
import tokensCss from '../styles/tokens.css?raw'
import dsCss from '../styles/ds.css?raw'
import { TokenLivePreview } from './TokenSections'
import { ColorScaleEditor } from './ColorScaleEditor'
import { RadiusEditor } from './RadiusEditor'
import { SpacingEditor } from './SpacingEditor'
import { SizingEditor } from './SizingEditor'
import { ThemeEditor } from './ThemeEditor'
import { TypographyEditor } from './TypographyEditor'
import { ScaleEditor } from './ScaleEditor'
import { getCssPrefixFromTokenJson } from '../lib/customScaleTokens'
import { ButtonMatrixPreview } from './previews/ButtonMatrixPreview'
import { ButtonExperimentMatrixPreview } from './previews/ButtonExperimentMatrixPreview'
import { AccordionMatrixPreview } from './previews/AccordionMatrixPreview'
import { AccordionExperimentMatrixPreview } from './previews/AccordionExperimentMatrixPreview'
import { RadioMatrixPreview } from './previews/RadioMatrixPreview'
import { CheckboxMatrixPreview } from './previews/CheckboxMatrixPreview'
import { SwitchMatrixPreview } from './previews/SwitchMatrixPreview'
import { FieldMatrixPreview } from './previews/FieldMatrixPreview'
import { ModalMatrixPreview } from './previews/ModalMatrixPreview'
import { MenuMatrixPreview } from './previews/MenuMatrixPreview'
import { MetricCardMatrixPreview } from './previews/MetricCardMatrixPreview'
import { ButtonTokenPropertiesTable } from './previews/ButtonTokenPropertiesTable'
import { getNativePreviewComponent } from '../lib/nativePreviewRegistry'
import { augmentPropsForPreview, getDefaultComponentPreview, getMatrixInitialPicked } from '../lib/previewPayload'
import type { ItemKind } from '../lib/types'
import { PreviewFilterSelect, PreviewFiltersBar } from './previews/PreviewFilterSelect'
import { PreviewThemeToggle, type PreviewSurfaceTheme } from './previews/PreviewThemeToggle'
import '../styles/button-matrix-preview.css'

const PREVIEW_BASE_CSS = `${tokensCss}
${dsCss}
body {
  margin: 0;
  font-family: var(--font-sans);
  font-size: var(--type-body-size);
  color: var(--text-primary);
  background: var(--surface-base);
}
.native-html-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-lg);
  flex-wrap: wrap;
  padding: var(--space-3xl);
  min-height: 100vh;
  box-sizing: border-box;
  background-image:
    linear-gradient(var(--outline-most-subdue) 1px, transparent 1px),
    linear-gradient(90deg, var(--outline-most-subdue) 1px, transparent 1px);
  background-size: 1.5rem 1.5rem;
  background-position: -1px -1px;
}
.native-html-stage--tight {
  min-height: 0;
  padding: var(--space-md);
  background: none;
}
`

interface Props {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
  /**
   * When false, interactive previews are not mounted (saves work while another tab is active).
   * Matrix previews (Button, Field, …) always mount so token tables and md-driven CSS stay in sync.
   */
  previewActive?: boolean
}

export function LivePreview({ detail, onSaved, previewActive = true }: Props) {
  const sourceFile = detail.files.find((f) =>
    ['.tsx', '.jsx', '.html'].includes(f.ext),
  )

  if (detail.kind === 'tokens') {
    return <TokenPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Button') {
    return <ButtonMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'ButtonExperiment') {
    return <ButtonExperimentMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Accordion') {
    return <AccordionMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'AccordionExperiment') {
    return <AccordionExperimentMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Radio') {
    return <RadioMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Checkbox') {
    return <CheckboxMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Switch') {
    return <SwitchMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Field') {
    return <FieldMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Modal') {
    return <ModalMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'Menu') {
    return <MenuMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (detail.kind === 'components' && detail.name === 'MetricCard') {
    return <MetricCardMatrixPreview detail={detail} onSaved={onSaved} />
  }

  if (!sourceFile || !detail.code) {
    return <div className="empty">No source file to preview yet.</div>
  }

  const isHtml = sourceFile.ext === '.html'
  const isReact = sourceFile.ext === '.tsx' || sourceFile.ext === '.jsx'

  const showComponentTokenTable =
    detail.kind === 'components' && parseTokenPropertySections(detail.md ?? '').length > 0

  if (!previewActive) {
    return (
      <div>
        <div className="empty" style={{ padding: 'var(--space-lg)' }} aria-hidden>
          Open the <strong>WYSIWYG</strong> tab to show the live preview. Markdown, token tables, and matrix previews
          still update from disk while you work in other tabs.
        </div>
        {showComponentTokenTable ? (
          <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
            <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
          </div>
        ) : null}
      </div>
    )
  }

  const isComponent = detail.kind === 'components'

  return (
    <div key={`live-${detail.name}-${detail.mtime}`}>
      {!isComponent && detail.variants?.matrix && Object.keys(detail.variants.matrix).length > 0 && (
        <VariantPlayground detail={detail} isReact={isReact} isHtml={isHtml} />
      )}
      {!isComponent && !detail.variants?.matrix && (
        <>
          {isReact ? (
            <ThemedStudioPreview detail={detail}>
              <NativeDemoRenderer kind={detail.kind} name={detail.name} {...getDefaultComponentPreview(detail)} />
            </ThemedStudioPreview>
          ) : (
            <ThemedHtmlPreview html={detail.code} tight={false} />
          )}
        </>
      )}

      {isComponent &&
        isReact &&
        (detail.code ? (
          <ThemedStudioPreview detail={detail}>
            <NativeDemoRenderer kind={detail.kind} name={detail.name} {...getDefaultComponentPreview(detail)} />
          </ThemedStudioPreview>
        ) : null)}
      {isComponent && !isReact && detail.code ? <ThemedHtmlPreview html={detail.code} tight={false} /> : null}

      {!isComponent && detail.variants?.examples && detail.variants.examples.length > 0 && (
        <ExamplesGrid detail={detail} isReact={isReact} isHtml={isHtml} />
      )}
      {showComponentTokenTable ? (
        <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
          <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
        </div>
      ) : null}
    </div>
  )
}

function ThemedStudioPreview({ detail, children }: { detail: ItemDetail; children: React.ReactNode }) {
  const [theme, setTheme] = useState<PreviewSurfaceTheme>('dark')
  return (
    <>
      <PreviewFiltersBar onReset={() => setTheme('dark')}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>
      <section className="btn-preview-stage" data-theme={theme} aria-label={`${detail.name} preview (${theme})`}>
        {children}
      </section>
    </>
  )
}

function NativeDemoRenderer({
  kind,
  name,
  props,
  children,
}: {
  kind: ItemKind
  name: string
  props: Record<string, unknown>
  children?: React.ReactNode
}) {
  const Cmp = getNativePreviewComponent(kind, name)
  if (!Cmp) {
    return (
      <div className="empty">
        No in-app preview for <code style={{ marginInline: 4 }}>{name}</code>. Register the component in{' '}
        <code style={{ marginInline: 4 }}>nativePreviewRegistry.tsx</code>.
      </div>
    )
  }
  const p = augmentPropsForPreview(name, props)
  return React.createElement(Cmp, p as Record<string, unknown> & Record<string, never>, children)
}

function HtmlPreviewIframe({ html, tight, theme }: { html: string; tight: boolean; theme: PreviewSurfaceTheme }) {
  const srcDoc = useMemo(
    () =>
      `<!DOCTYPE html>
<html data-theme="${theme}">
<head>
  <meta charset="utf-8" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>${PREVIEW_BASE_CSS}</style>
</head>
<body>
  <div class="${tight ? 'native-html-stage native-html-stage--tight' : 'native-html-stage'}">${html}</div>
</body>
</html>`,
    [html, tight, theme],
  )
  return (
    <iframe
      title="HTML preview"
      className="native-html-iframe"
      sandbox=""
      srcDoc={srcDoc}
      style={{
        width: '100%',
        minHeight: tight ? 140 : 360,
        border: '1px solid var(--outline-most-subdue)',
        borderRadius: 'var(--radius-md)',
        background: theme === 'dark' ? 'var(--neutral-subdue)' : 'var(--white)',
      }}
    />
  )
}

function ThemedHtmlPreview({ html, tight }: { html: string; tight: boolean }) {
  const [theme, setTheme] = useState<PreviewSurfaceTheme>('dark')
  return (
    <>
      <PreviewFiltersBar onReset={() => setTheme('dark')}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>
      <HtmlPreviewIframe html={html} tight={tight} theme={theme} />
    </>
  )
}

function TokenPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const KNOWN = new Set(['colors', 'theme', 'typography', 'spacing', 'radius', 'sizing'])
  const reload = onSaved ?? (() => null)

  if (detail.name === 'colors') {
    return <ColorScaleEditor detail={detail} onSaved={reload} />
  }

  if (detail.name === 'theme') {
    return <ThemeEditor detail={detail} onSaved={reload} />
  }

  if (detail.name === 'radius') {
    return <RadiusEditor detail={detail} onSaved={reload} />
  }

  if (detail.name === 'spacing') {
    return <SpacingEditor detail={detail} onSaved={reload} />
  }

  if (detail.name === 'sizing') {
    return <SizingEditor detail={detail} onSaved={reload} />
  }

  if (detail.name === 'typography') {
    return <TypographyEditor detail={detail} onSaved={reload} />
  }

  const j = detail.json
  if (
    j &&
    typeof j === 'object' &&
    typeof (j as { scale?: unknown }).scale === 'object' &&
    (j as { scale: unknown }).scale !== null &&
    !Array.isArray((j as { scale: unknown }).scale)
  ) {
    const prefix = getCssPrefixFromTokenJson(j, detail.name)
    return (
      <ScaleEditor
        detail={detail}
        onSaved={reload}
        prefix={prefix}
        jsonKey="scale"
        previewKind="bar"
        previewTitle="Preview"
        previewDescription={`Each bar reflects the live --${prefix}-{name} value.`}
        title="Tokens"
        description={`Edit token names, CSS values, and usage notes. Keeps ${detail.name}.json and ${detail.name}.md in sync.`}
        defaultValue="1rem"
      />
    )
  }

  if (KNOWN.has(detail.name)) {
    return <TokenLivePreview name={detail.name} />
  }

  return (
    <div className="empty">
      No live demo for <code style={{ marginLeft: 4, marginRight: 4 }}>{detail.name}</code>
      yet — open the JSON tab to see the raw token values.
    </div>
  )
}

function VariantPlayground({
  detail,
  isReact,
  isHtml,
}: {
  detail: ItemDetail
  isReact: boolean
  isHtml: boolean
}) {
  const matrix = detail.variants?.matrix ?? {}
  const propKeys = Object.keys(matrix)
  const [picked, setPicked] = useState<Record<string, unknown>>(() => getMatrixInitialPicked(detail.variants))
  const [theme, setTheme] = useState<PreviewSurfaceTheme>('dark')

  useEffect(() => {
    setPicked(getMatrixInitialPicked(detail.variants))
  }, [detail.mtime, detail.variants])

  const demoChildren =
    detail.variants?.examples?.[0]?.children !== undefined && detail.variants?.examples?.[0]?.children !== null
      ? detail.variants.examples[0].children
      : detail.name

  const resetPlayground = () => {
    setPicked(getMatrixInitialPicked(detail.variants))
    setTheme('dark')
  }

  return (
    <div className="variant-playground-wrap" style={{ marginBottom: 'var(--space-2xl)' }}>
      <PreviewFiltersBar onReset={resetPlayground}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        {propKeys.map((k) => (
          <PreviewFilterSelect
            key={k}
            id={`variant-playground-${detail.name}-${k}`}
            label={k}
            value={String(picked[k])}
            onChange={(str) => {
              const match = matrix[k].find((v) => String(v) === str)
              if (match !== undefined) setPicked((p) => ({ ...p, [k]: match }))
            }}
            options={matrix[k].map((v: unknown) => ({ value: String(v), label: String(v) }))}
          />
        ))}
      </PreviewFiltersBar>
      {isReact && (
        <section className="btn-preview-stage" data-theme={theme} aria-label={`${detail.name} variant preview (${theme})`}>
          <NativeDemoRenderer kind={detail.kind} name={detail.name} props={picked} children={demoChildren} />
        </section>
      )}
      {isHtml && detail.code ? <HtmlPreviewIframe html={detail.code} tight={false} theme={theme} /> : null}
    </div>
  )
}

function ExamplesGrid({
  detail,
  isReact,
  isHtml,
}: {
  detail: ItemDetail
  isReact: boolean
  isHtml: boolean
}) {
  const examples = detail.variants?.examples ?? []
  const [theme, setTheme] = useState<PreviewSurfaceTheme>('dark')
  return (
    <div>
      <PreviewFiltersBar onReset={() => setTheme('dark')}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
      </PreviewFiltersBar>
      <h3 className="subsection-title" style={{ marginBottom: 'var(--space-md)' }}>
        Variants
      </h3>
      <div className="variant-grid">
        {examples.map((ex, i) => (
          <div className="variant-card" key={i}>
            <div className="variant-stage" style={{ minHeight: '6rem' }}>
              {isReact && (
                <section
                  className="btn-preview-stage btn-preview-stage--tight"
                  data-theme={theme}
                  aria-label={`${ex.label} (${theme})`}
                >
                  <NativeDemoRenderer
                    kind={detail.kind}
                    name={detail.name}
                    props={(ex.props ?? {}) as Record<string, unknown>}
                    children={ex.children ?? detail.name}
                  />
                </section>
              )}
              {isHtml && detail.code ? <HtmlPreviewIframe html={detail.code} tight theme={theme} /> : null}
            </div>
            <div className="variant-meta">
              <div className="variant-meta-label">{ex.label}</div>
              <div className="variant-meta-props">{JSON.stringify(ex.props)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
