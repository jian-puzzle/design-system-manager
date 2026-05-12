# Puzzle Design System – Metric Card Style Guide

Compact card showing a single metric — title, value, trend indicator, and an inline chart. Composed on the dashboard in a 3-column grid (per `page-layouts-tokenized.md`).

---

## Container

| Property | Value |
|----------|-------|
| Background | `--surface-lifted` |
| Border | `1px solid --outline-most-subdue` |
| Radius | `--radius-md` |
| Padding | `--space-lg` (header); chart fills remaining height |
| Layout | `flex-direction: column` |
| Overflow | `clip` |

Two sizes:

| Size | Height | Notes |
|------|--------|-------|
| Small | `5.375rem` (86px) | Header + inline mini-chart (graphical sparkline), single row |
| Default | `12.5rem` (200px) | Header + full-width chart below |

---

## Header

`padding: --space-lg`, `gap: --space-xs`, `flex-direction: column`.

### Title row

`display: flex`, `align-items: center`, `justify-content: space-between`, `gap: --space-sm`.

| Slot | Spec |
|------|------|
| Title | Inter `--font-medium`, `0.875rem`, `--text-primary` |
| Trailing icon | Chevron-down (default) or kebab (`⋯`). `--icon-md`, `--icon-tertiary`. Toggles to chevron-up when expanded |

### Value row

`display: flex`, `align-items: center`, `gap: 0.625rem`, `padding-right: --space-sm`.

| Slot | Spec |
|------|------|
| Value | Inter `--font-medium`, `1.5rem`, `line-height: 1.875rem`, `--text-highlight` |
| Trend | See below |
| Estimated tag | See below |

---

## Trend Indicator (`Metric Trend`)

Inline arrow + percentage. Four variants from two axes — **direction** (data movement) and **sentiment** (whether that movement is good in context).

| Variant | Arrow | Text color |
|---------|-------|------------|
| Up positive | `▲` | `--text-positive` |
| Up negative | `▲` | `--text-error` |
| Down positive | `▼` | `--text-positive` |
| Down negative | `▼` | `--text-error` |

Arrow icon `--icon-sm` (12px). Text Inter `--font-medium`, `0.75rem`, color matches the arrow.

> Sentiment is context-dependent. Burn going up is **Up negative** (bad). Revenue going up is **Up positive** (good). Wire `trendSentiment` explicitly — never derive it from the sign of the value alone.

---

## Estimated Tag

Pill flag for projected/estimated values. `border: 1px solid --outline-most-subdue`, `border-radius: --radius-full`, `padding: 0.125rem --space-sm`, `gap: --space-xs`. Info icon `0.75rem`, `--icon-tertiary`. Label Inter `--font-regular`, `0.6875rem`, `--text-primary`.

---

## Chart

The chart fills the remaining card height below the header. Multiple types — pick by data shape:

### Common tokens

| Element | Token |
|---------|-------|
| Primary line / bar fill | `--accent-special-base` |
| Today marker dot | `--icon-highlight` (4px circle) |
| X-axis label | Inter `--font-regular`, `0.625rem`, `--text-tertiary` |
| Zero-axis line | `1px dashed --outline-more-subdue` |
| Estimated bar overlay | Diagonal-stripe pattern over `--accent-special-base` |

### Types

| Type | Use for |
|------|---------|
| Line (gradient area) | Continuous metrics (cash, revenue trend) |
| Bar | Period totals |
| Bar w/ negatives | Metrics that can go below zero (net burn) |
| Stacked | Two cohorts compared |
| Multi-line | Two simple series compared |
| Step / Runway | Single declining line + marker |

### Stacked color order

1. `--accent-special-base` (purple)  
2. `--accent-info-base` (blue)  
3. `--accent-monetize-base` (yellow)

> If a fourth color is needed, add a pink accent family to `theme.md` first — do not pull raw values from `color-scale.md`.

---

## Graphical Trend (Sparkline)

Tiny inline sparkline for **Small** size. Stroke `1.5px`; end-cap dot ~`0.5rem`. Line + dot use `--text-positive` or `--text-error` according to **sentiment** (same rule as the text trend).

---

## States

| State | Difference from Default |
|-------|--------------------------|
| Default | As specified above |
| Hide value | Value blurred (`blur(8px)` via `--metric-value-blur`). Trend and Estimated tag still render. |
| Loading | Skeleton value; chart area shows centered “Syncing latest data” pill. |
| Empty | Chart area shows “No data available” + link (`--accent-special-base`). |
| Partial gating | Value/trend visible; chart covered by **Upgrade to view** (`btn-secondary`). |
| Full gating | Value blurred + upgrade over chart. |

---

## Props

| Prop | Type | Default | Purpose |
|------|------|---------|---------|
| `size` | `"sm" \| "default"` | `"default"` | Card height |
| `state` | `"default" \| "hideValue" \| "loading" \| "empty" \| "partialGating" \| "fullGating"` | `"default"` | Visual / data state |
| `title` | `string` | — | Header title |
| `value` | `string` | — | Formatted metric value |
| `hasTrend` | `boolean` | `false` | Inline trend |
| `trendDirection` | `"up" \| "down"` | — | Data movement |
| `trendSentiment` | `"positive" \| "negative"` | — | Whether movement is good in context |
| `trendValue` | `string` | — | e.g. `"12.4%"` |
| `isEstimated` | `boolean` | `false` | Estimated tag |
| `chartType` | `"line" \| "bar" \| "barNegatives" \| "stacked" \| "multiLine" \| "step"` | `"line"` | Chart variant |
| `headerAction` | `"chevron" \| "kebab" \| "none"` | `"chevron"` | Trailing title control |

---

## Privacy / Hide Value

Apply blur to the value via `--metric-value-blur` on the card root (`8px` when hiding) so a page-level toggle can target every metric consistently.

---

## Accessibility

- Card root: `<article>` with `aria-labelledby` → title.
- Loading: `aria-busy` on the root and chart shell.
- Empty / gating: real `<button>` / `<a>` with descriptive labels.
- Trend: screen-reader sentence (direction + value + sentiment); visible arrow + percent marked `aria-hidden`.
- Hide value: real value in `aria-label` on the value element.

## Rules

1. All colors via `theme.md` tokens — never primitives, never hard-coded hex (except documented RGBA shadows where tokens exist).
2. `rem` units (base 16px). Fixed card heights as specified.
3. Trend **sentiment** reflects business meaning — expose `trendSentiment` explicitly in data / props.
4. Estimated bars use a diagonal stripe pattern over `--accent-special-base`.
5. Cross-references: `page-layouts-tokenized.md`, `buttons-tokenized.md`, `tags-tokenized.md`.

---

## Metric card · shell

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-lifted |
| Border | theme | --outline-most-subdue |
| Corner radius | radius | --radius-md |

## Metric card · title

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title weight | typography | --font-medium |
| Title color | theme | --text-primary |

## Metric card · header icon

| Property | Type | Token |
| ---------- | ---- | ----- |
| Icon color | theme | --icon-tertiary |

## Metric card · value

| Property | Type | Token |
| ---------- | ---- | ----- |
| Value color | theme | --text-highlight |

## Metric card · trend

| Property | Type | Token |
| ---------- | ---- | ----- |
| Positive sentiment text | theme | --text-positive |
| Negative sentiment text | theme | --text-error |

## Metric card · estimated

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border | theme | --outline-most-subdue |
| Label color | theme | --text-primary |
| Info icon color | theme | --icon-tertiary |

## Metric card · chart

| Property | Type | Token |
| ---------- | ---- | ----- |
| Primary stroke | theme | --accent-special-base |
| Primary fill base | theme | --accent-special-base |
| Today marker | theme | --icon-highlight |
