# Puzzle Design System – Menu Style Guide

Floating popover for actions and options. Two layers: **Menu** is the container (search, sections, action bar). **MenuItem** is the row.

---

## Menu Container

`width: 15rem` (240px), `border-radius: --radius-sm`, `background: --surface-lifted`, `border: 1px solid --outline-most-subdue`, `box-shadow: 0 4px 24px rgba(0,0,0,0.24)`, `backdrop-filter: blur(24px)`. Direction `column`.

### Props

Three independent booleans — all eight combinations valid.

| Prop | Default | Purpose |
|------|---------|---------|
| `grouping` | `true` | Render section titles + dividers |
| `searchBar` | `false` | Pinned input at top |
| `actionBar` | `true` | Pinned button row at bottom |

### Search bar

`height: --component-height-md`, `padding: 0 --space-md`, `gap: --space-sm`, `border-bottom: 1px solid --outline-more-subdue`. Search icon `--icon-md`, `--icon-tertiary`. Placeholder Inter `--font-regular`, `--type-body-size`, `--text-tertiary`. Filled value `--text-primary`.

### Section

Padding: `--space-xs` top and sides, `--space-sm` bottom. Items gap `2px`. Sections separated by `1px solid --outline-more-subdue`.

**Section title** (when `grouping`): `height: --component-height-sm`, `padding: 0 --space-sm`, Inter `--font-medium`, `0.75rem`, `line-height: 1`, `--text-tertiary`, `text-transform: capitalize`.

### Action bar

`border-top: 1px solid --outline-more-subdue`, `padding: --space-xs`, `display: flex`, `justify-content: space-between`. Buttons: ghost, `height: --component-height-sm`, `padding: 0 --space-sm`, `--radius-sm`, Inter `--font-medium`, `--type-body-size`, `--text-primary`. Hover: bg `--outline-more-subdue`, color `--text-highlight`.

---

## MenuItem

Row anatomy: `[Icon?] Label  ⟷  [SecondaryLabel?] [Shortcut?] [Chevron?]`

### Sizes

| Size | Height |
|------|--------|
| S (default) | `--component-height-sm` (28px) |
| L | `--component-height-md` (36px) |

Layout: `padding: 0 --space-xs 0 --space-sm`, `border-radius: --radius-sm`, `gap: --space-sm` (icon ↔ label), right-slot gap `2px`. Icons `--icon-md`, `currentColor`.

### States

| State | Background | Label / icon |
|-------|------------|--------------|
| Default | `transparent` | `--text-primary` |
| Hover | `--outline-more-subdue` | `--text-highlight` |
| Active | `--outline-subdue` | `--text-highlight` |
| Disabled | `transparent` | `--text-tertiary`, `cursor: not-allowed` |
| Dangerous (default) | `transparent` | `--accent-error-base` |
| Dangerous (hover) | `--outline-more-subdue` | `--accent-error-base` |
| Dangerous (active) | `--outline-subdue` | `--accent-error-base` |

Transition: `background-color 150ms ease`.

### Right-slot typography

| Slot | Font | Size | Color |
|------|------|------|-------|
| Secondary label | Inter `--font-regular` | `0.625rem` | `--text-tertiary` |
| Shortcut | Inter `--font-regular` | `0.625rem` | `--text-secondary` |
| Chevron icon | — | `--icon-md` | `currentColor` |

### Props

`label`, `size` (`S | L`), `state` (`Default | Hover | Active | Disabled`), `isDangerous`, `hasLeftIcon`, `hasSecondaryLabel`, `hasShortcut`, `hasChevron`.

---

## Accessibility

Container: `role="menu"`. Items: `role="menuitem"`. Section dividers: `role="separator"`. Keyboard: `↑`/`↓` navigate, `Enter`/`Space` select, `→` opens submenu, `Escape` closes.

## Rules

1. All colors via `theme.md` tokens — never primitives, never hard-coded hex.
2. `rem` units (base 16px). Menu width fixed at `15rem`.
3. Dangerous items use `--accent-error-base` for both label and icon — background follows the regular state pattern.
4. Disabled items don't respond to hover, active, or keyboard activation.

## Menu · panel

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-lifted |
| Border color | theme | --outline-most-subdue |
| Corner radius | radius | --radius-sm |

## Menu · search

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row height | sizing | --component-height-md |
| Horizontal padding | spacing | --space-md |
| Row bottom border | theme | --outline-more-subdue |
| Icon color | theme | --icon-tertiary |
| Placeholder color | theme | --text-tertiary |
| Input text color | theme | --text-primary |

## Menu · section

| Property | Type | Token |
| ---------- | ---- | ----- |
| Section divider | theme | --outline-more-subdue |

## Menu · section title

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title color | theme | --text-tertiary |

## Menu · item

| Property | Type | Token |
| ---------- | ---- | ----- |
| Default label | theme | --text-primary |
| Hover background | theme | --outline-more-subdue |
| Hover label | theme | --text-highlight |
| Active background | theme | --outline-subdue |
| Danger label | theme | --accent-error-base |
| Disabled label | theme | --text-tertiary |

## Menu · shortcut slot

| Property | Type | Token |
| ---------- | ---- | ----- |
| Shortcut text | theme | --text-secondary |

## Menu · action bar

| Property | Type | Token |
| ---------- | ---- | ----- |
| Top border | theme | --outline-more-subdue |
| Button hover background | theme | --outline-more-subdue |
| Button label | theme | --text-primary |
| Button hover label | theme | --text-highlight |
