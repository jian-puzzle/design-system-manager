# Puzzle Design System – Button Style Guide

Action control for forms, dialogs, and toolbars. Each row in the studio preview is a real `<button class="btn …">` from `**Button.tsx**`; hover, active, focus, and disabled styles come from `**ds.css**`. Tokens below map the shared chrome, sizing, and default (non-hover) fills to semantic variables on `:root`.

**Global chrome:** Inter via `--font-sans`, label weight `--font-medium`, label size `--type-body-size`. All buttons: `border-radius: var(--radius-sm)`, `gap: var(--space-sm)`, icons `--icon-md`, `white-space: nowrap`, `display: inline-flex; align-items: center`. **Secondary** / **destructive secondary:** default fill **`--surface-base`**, stroke **`--outline-base`** (theme: default outlines on inputs/cards), hover lifts to **`--surface-lifted`** with **`--outline-highlight`**. **Tertiary:** default fill **transparent**, hover **`--surface-lifted`**. **Focus (neutral variants):** ring uses **`--outline-most-highlight`** (theme: strongest borders / focus rings). Filled primaries keep an accent-tinted ring. Transition: `background-color`, `color`, and `border-color` **150ms ease**.

## Base chrome

Shared rules on `.btn`: inline layout, type ramp, motion, and radius.


| Property          | Type       | Token            |
| ----------------- | ---------- | ---------------- |
| Row gap           | spacing    | --space-sm       |
| Corner radius     | radius     | --radius-sm      |
| Icon size (slots) | sizing     | --icon-md        |
| Label font family | typography | --font-sans      |
| Label font weight | typography | --font-medium    |
| Label font size   | typography | --type-body-size |


## Heights & padding

`.btn-sm` / `.btn-md` / `.btn-lg` map to component heights and horizontal padding.


| Property                    | Type    | Token                 |
| --------------------------- | ------- | --------------------- |
| Small height                | sizing  | --component-height-sm |
| Default height              | sizing  | --component-height-md |
| Large height                | sizing  | --component-height-lg |
| Horizontal padding (sm, md) | spacing | --space-sm            |
| Horizontal padding (lg)     | spacing | --space-md            |
| Icon-only width (md)        | sizing  | --component-height-md |
| Icon-only width (sm)        | sizing  | --component-height-sm |
| Icon-only width (lg)        | sizing  | --component-height-lg |


## Default fills & labels

Default (non-hover) background and text for each variant. Hover/active use related `--accent-*-highlight`, `--accent-*-subdue`, `--surface-lifted`, and `--outline-*` tokens in CSS.


| Property                      | Type  | Token                  |
| ----------------------------- | ----- | ---------------------- |
| Primary fill                  | theme | --accent-positive-base |
| Primary label                 | theme | --text-button          |
| Special fill                  | theme | --accent-special-base  |
| Monetize fill                 | theme | --accent-monetize-base |
| Destructive fill              | theme | --accent-error-base    |
| Secondary surface             | theme | --surface-base         |
| Secondary label               | theme | --text-primary         |
| Secondary outline             | theme | --outline-base         |
| Tertiary label                | theme | --text-primary         |
| Destructive secondary surface | theme | --surface-base         |
| Destructive secondary label   | theme | --accent-error-base    |
| Destructive secondary outline | theme | --outline-base         |
| Disabled background           | theme | --surface-lifted       |
| Disabled label                | theme | --text-button-disabled |

**Tertiary default fill** is `transparent` in CSS (not driven by a token row — avoids fighting the hover token).

**Disabled (all variants):** no hover or pressed visuals — keep disabled background and label; `cursor: not-allowed`.


## Props


| Name       | Type            | Default     |
| ---------- | --------------- | ----------- |
| `variant`  | `ButtonVariant` | `'primary'` |
| `size`     | `ButtonSize`    | `'md'`      |
| `iconOnly` | `boolean`       | `false`     |


`ButtonVariant`: `primary` | `secondary` | `tertiary` | `special` | `monetize` | `destructive` | `destructive-secondary`.  
`ButtonSize`: `sm` | `md` | `lg`.

## Layout presets

Icon only · Text only · Icon + text · Text + icon · Icon + text + icon — combine `iconOnly` with children and optional icons in JSX.

## Variant matrix (reference)


| Variant               | Default                                    | Hover                                           | Pressed                                      |
| --------------------- | ------------------------------------------ | ----------------------------------------------- | -------------------------------------------- |
| Primary               | `--accent-positive-base` / `--text-button` | `--accent-positive-highlight` / `--text-button` | `--accent-positive-subdue` / `--text-button` |
| Special               | `--accent-special-base` / `--text-button`  | `--accent-special-highlight` / `--text-button`  | `--accent-special-subdue` / `--text-button`  |
| Secondary             | `--surface-base` / `--text-primary` (`--outline-base` stroke) | `--surface-lifted` / `--text-highlight` (`--outline-highlight`) | `--outline-subdue` / `--text-primary` (`--outline-base`) |
| Tertiary              | *transparent* / `--text-primary`             | `--surface-lifted` / `--text-highlight`         | `--outline-subdue` / `--text-primary`        |
| Monetize              | `--accent-monetize-base` / `--text-button` | `--accent-monetize-highlight` / `--text-button` | `--accent-monetize-subdue` / `--text-button` |
| Destructive primary   | `--accent-error-base` / `--text-button`    | `--accent-error-highlight` / `--text-button`    | `--accent-error-subdue` / `--text-button`    |
| Destructive secondary | `--surface-base` / `--accent-error-base` (`--outline-base`) | `--surface-lifted` / `--accent-error-base` (`--outline-highlight`) | `--outline-subdue` / `--accent-error-base` (`--outline-base`) |


## Accessibility

Use native `<button>` with a visible focus ring (see `ds.css` focus styles). Reflect `disabled` in DOM and style; do not rely on `cursor: not-allowed` alone for assistive tech.

## Implementation rules

1. Define variant colors as CSS custom properties; reference global theme tokens, not raw hex in component CSS.
2. Use **rem** for spacing and type. Import Inter from Google Fonts (`wght@400;500;600`) at app level. Icons follow `currentColor` where applicable.
3. Icon-only buttons: square (`width` = `height` from `--component-height-*`). **Focus:** `box-shadow: 0 0 0 2px` with `color-mix`: filled variants use their accent at **50%**; secondary, tertiary, and destructive-secondary use **`--outline-most-highlight`** or error at **45%** (see `ds.css`).