# Toolbar

Sticky control bar below the Title Bar. Houses filtering, search, pagination, and action controls for table/list views.

---

## Anatomy

```
Toolbar
├── Controls Row ── [Segment?] [Date?] [Search?] [Filter?]  ⟷  [Summary?] [Pagination?] [View?] [Export?] [Add?]
└── Applied Filters ── [Tag ×] [Tag ×] …                        (visible when Pills = True)
```

---

## Props

All boolean toggles controlling slot visibility.

| Prop | Default | Description |
|------|---------|-------------|
| `Segment` | `True` | Segmented Control (e.g. "Invoices" · "Line Items") |
| `Date` | `True` | Date range picker (e.g. "Last 90 days") |
| `Search` | `True` | Inline search input |
| `Filter` | `True` | "Filters" button → filter popover |
| `Summary` | `False` | Aggregate text (e.g. "Total $3,702,873.81") |
| `Pagination` | `False` | Record count + prev/next arrows (e.g. "50 of 200 ‹ ›") |
| `View` | `True` | Column/grouping popover trigger |
| `Export` | `True` | Export/download trigger |
| `Pills` | `False` | Applied-filter tag row below controls |
| `Add` | `True` | Primary circular `+` button → create-action dropdown |

---

## Layout

### Container

| Property | Token | Value |
|----------|-------|-------|
| Padding | `--space-lg` `--space-2xl` | `1rem 1.5rem` |
| Gap (between rows) | `--space-lg` | `1rem` |
| Direction | — | `column` |
| Position | — | `sticky`, `top: 0`, `z-index: 10` |
| Border bottom | `--outline-most-subdue` | `1px solid` |
| Background | `--surface-base` | — |

### Controls Row

`display: flex; justify-content: space-between; align-items: center; align-self: stretch;`

Left group (Segment → Filter) and Right group (Summary → Add) each use `--space-sm` gap.

### Applied Filters Row

`display: flex; gap: var(--space-sm); flex-wrap: wrap; align-self: stretch;`

---

## Slot Components

All slot controls use **Small** size (`--component-height-sm`).

### Segment

**Segmented Control** (per `tabs-tokenized.md`). Same tokens.

### Date

**Button** — Tertiary variant, Small size (per `buttons-tokenized.md`).

| Property | Token |
|----------|-------|
| Height | `--component-height-sm` |
| Padding | `--space-sm` |
| Radius | `--radius-sm` |
| Font | `--font-medium`, `--type-body-size` |
| Icon | Calendar, `--icon-md`, leading |
| Gap | `--space-sm` |
| Default BG / FG | `--surface-base` / `--text-primary` |
| Hover BG / FG | `--surface-lifted` / `--text-highlight` |
| Pressed BG / FG | `--outline-subdue` / `--text-primary` |

### Search

**TextInput** — Size S (per `textinput-tokenized.md`). Same tokens.

### Filter

**Button** — Tertiary variant, Small size (per `buttons-tokenized.md`). Same tokens as Date. Icon: filter, `--icon-md`, leading. Label: "Filters".

### Summary

Read-only text span — not a button.

| Property | Token |
|----------|-------|
| Font | `--font-regular`, `--type-body-size` |
| Color | `--text-secondary` |

### Pagination

Text + two icon-only **Buttons** — Tertiary variant, Small size (per `buttons-tokenized.md`).

Icon-only buttons require `aria-label` and tooltip (per `buttons-tokenized.md`).

### View

**Button** — Tertiary variant, Small size. Icon: settings/view, `--icon-md`, leading. Same tokens as Date.

### Export

**Button** — Tertiary variant, Small size. Icon: download, `--icon-md`, leading. Label: "Export". Same tokens as Date.

### Add

**Button** — Primary variant, icon-only, Small size (per `buttons-tokenized.md`).

| Property | Token |
|----------|-------|
| Size | `--component-height-sm` × `--component-height-sm` (square) |
| Radius | `--radius-full` |
| Icon | Plus, `--icon-md` |
| Default BG / FG | `--accent-positive-base` / `--text-button` |
| Hover BG / FG | `--accent-positive-highlight` / `--text-button` |
| Pressed BG / FG | `--accent-positive-subdue` / `--text-button` |
| Focus | `box-shadow: 0 0 0 2px` at 50% opacity of `--accent-positive-base` |

### Pills (Applied Filters)

**Default Tag** — Size S (per `tags-tokenized.md`), dismissible. Same tokens.

---

## Rules

1. All colors via CSS custom properties — no hard-coded hex.
2. `rem` units only (base 16px).
3. Icons use `currentColor`, `--icon-md` (per `iconography-updated.md`).
4. Toolbar stretches full width (`align-self: stretch`).
5. Pills row wraps when overflowing.
6. Add dropdown aligns to trailing edge; View/Filter popovers below their triggers.
7. Transition on all interactive states: `background-color 150ms ease`.
8. Disabled state for all controls: BG `--surface-lifted`, FG `--text-button-disabled`, `cursor: not-allowed` (per `buttons-tokenized.md`).

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Toolbar · shell

| Property | Type | Token |
| ---------- | ---- | ----- |
| Vertical padding | spacing | --space-lg |
| Horizontal padding | spacing | --space-2xl |
| Background | theme | --surface-base |
| Border bottom | theme | --outline-most-subdue |

## Toolbar · rows

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap | spacing | --space-lg |
| Control group gap | spacing | --space-sm |

## Toolbar · controls

| Property | Type | Token |
| ---------- | ---- | ----- |
| Control height | sizing | --component-height-sm |
