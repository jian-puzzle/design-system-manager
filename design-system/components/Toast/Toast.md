# Toast

A brief, non-blocking notification that appears at the **bottom-center** of the viewport. Auto-dismisses after 5 s or can be closed manually.

---

## Anatomy

```
┌─ Container (368px) ──────────────────────────┐
│  [Icon 18×18]  Title              [Close 20×20] │
│                Description                       │
│                [Action Button]                   │
└──────────────────────────────────────────────┘
```

| Slot | Required | Details |
|------|----------|---------|
| Icon | Yes | 18 × 18, variant-driven color |
| Title | No | Toggle via `hasTitle?` |
| Description | No | Toggle via `hasDescription?` |
| Action button | No | Toggle via `actionButton`; Secondary variant / Size S |
| Close icon | Yes | 20 × 20, `crossed-small` icon |

---

## Types

| Type | Icon | Icon Color |
|------|------|------------|
| Success | `check-circle` | `--accent-positive-base` |
| Error | `x-circle` | `--accent-error-base` |
| Warning | `alert-triangle` | `--accent-warning-base` |
| Information | `info-circle` | `--accent-info-base` |
| In progress | Spinner | `--accent-positive-base` |

---

## Container

| Property | Value |
|----------|-------|
| Width | `368px` |
| Padding | `var(--space-md)` — 16 px |
| Gap | `var(--space-md)` — 16 px |
| Align items | `flex-start` |
| Border radius | `8px` |
| Border | `1px solid var(--outline-most-subdue)` |
| Background | `var(--outline-more-subdue)` |
| Backdrop filter | `blur(24px)` |

---

## Inner Layout

**Content row** (icon + text + close): `display: flex`, `gap: var(--space-sm, 12px)`, `align-items: flex-start`, `flex: 1 0 0`.

**Text group**: `flex-direction: column`, `gap: var(--space-xs, 8px)`, `flex: 1 0 0`.

---

## Typography

| Element | Size | Weight | Line Height | Color |
|---------|------|--------|-------------|-------|
| Title | 14 px | `--font-medium` (500) | 18 px | `--text-highlight` |
| Description | `--type-body-size` (13 px) | `--font-regular` (400) | `--type-title-lh` (24 px) | `--text-primary` |

---

## Positioning

```css
position: fixed;
bottom: var(--space-md, 16px);
left: 50%;
transform: translateX(-50%);
z-index: 1000;
```

---

## Behavior

- **Auto-dismiss:** 5 000 ms default; hover pauses timer.
- **Stacking:** Up to 3 visible; stack upward with `var(--space-xs)` gap.
- **Animation:** Slide-up + fade in / slide-down + fade out, `200ms ease`. Respect `prefers-reduced-motion`.
- **Close:** Click ✕ or action button dismisses.

---

## Props

| Prop | Type | Default |
|------|------|---------|
| `type` | `success \| error \| warning \| information \| in-progress` | `success` |
| `hasTitle` | `boolean` | `true` |
| `title` | `string` | — |
| `hasDescription` | `boolean` | `true` |
| `description` | `string` | — |
| `actionButton` | `boolean` | `true` |
| `actionLabel` | `string` | `Review` |
| `onAction` | `() => void` | — |
| `onDismiss` | `() => void` | — |
| `duration` | `number` | `5000` |

---

## Accessibility

- `role="status"` + `aria-live="polite"` (success, info, in-progress).
- `aria-live="assertive"` for error and warning.
- Close button: `aria-label="Dismiss notification"`.
- Does not steal focus on appear.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Toast · container

| Property | Type | Token |
| ---------- | ---- | ----- |
| Padding | spacing | --space-md |
| Gap | spacing | --space-md |
| Background | theme | --outline-more-subdue |
| Border | theme | --outline-most-subdue |

## Toast · typography

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title weight | typography | --font-medium |
| Title color | theme | --text-highlight |
| Description color | theme | --text-primary |

## Toast · accents

| Property | Type | Token |
| ---------- | ---- | ----- |
| Success icon | theme | --accent-positive-base |
| Error icon | theme | --accent-error-base |
| Warning icon | theme | --accent-warning-base |
| Info icon | theme | --accent-info-base |
