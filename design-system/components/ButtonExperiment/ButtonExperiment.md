# Button (experiment)

Alternate **Button** documentation layout aligned with Figma component properties: **Type**, **Size**, **State**, **Label** (text + typography), **Left icon**, **Right icon**. The live control is still `Button` from `Button.tsx` / `ds.css`; this page only changes how the studio preview is filtered and how token tables are grouped.

**Figma (dev mode):** [Button properties — node 11188:54613](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11188-54613&m=dev) · [Related — node 11188:55919](https://www.figma.com/design/iCdbLR4BUS0OI4fPD5kbTh/Jigsaw-2--Official-?node-id=11188-55919&m=dev)

Use **Settings → Figma** in the app for API access; do not paste personal access tokens into markdown or source files.

---

## WYSIWYG preview

- **Type:** every variant is listed at once (Primary, Secondary, Tertiary, Special, Monetize, Destructive, Destructive secondary).
- **Filters:** **Size** (Figma L / M / S / XS — XS uses the `sm` token ramp until a dedicated `xs` size exists on `Button`), **State** (Default, Disabled, Focused, Hover, Loading, Pressed — Focused / Hover / Pressed are simulated on the preview stage to mirror `ds.css`), **hasLabel?** + **Label** text, **hasLeftIcon?** / **hasRightIcon?**, and **Left icon** / **Right icon** instance swaps (**Sparkles**, **Star**, **Plus**, **Chevron**).

---

## Type

Default (non-hover) fills and labels — matches Figma **Type** variants. **Tertiary** default background is `transparent` in `ds.css` (not a separate token row).

| Property | Type | Token |
| ---------- | ---- | ----- |
| Primary fill | theme | --accent-positive-base |
| Primary label | theme | --text-button |
| Special fill | theme | --accent-special-base |
| Monetize fill | theme | --accent-monetize-base |
| Destructive fill | theme | --accent-error-base |
| Secondary surface | theme | --surface-base |
| Secondary label | theme | --text-primary |
| Secondary outline | theme | --outline-base |
| Tertiary label | theme | --text-primary |
| Destructive secondary surface | theme | --surface-base |
| Destructive secondary label | theme | --accent-error-base |
| Destructive secondary outline | theme | --outline-base |

---


## Size

Heights, padding, and square icon-only widths (Figma **Size**: L / M / S / XS). **XS (20)** in the studio maps to the same `ButtonSize` as **S** today (`sm`); add a dedicated `xs` size to `Button.tsx` when engineering catches up to Figma.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Small height | sizing | --component-height-sm |
| Default height | sizing | --component-height-md |
| Large height | sizing | --component-height-lg |
| Horizontal padding (sm, md) | spacing | --space-sm |
| Horizontal padding (lg) | spacing | --space-md |
| Icon-only width (sm) | sizing | --component-height-sm |
| Icon-only width (md) | sizing | --component-height-md |
| Icon-only width (lg) | sizing | --component-height-lg |

---


## State

Figma **State** variants: Default (no simulation), **Disabled** (native `disabled`), **Loading** (`aria-busy` + spinner), **Focused** / **Hover** / **Pressed** (preview uses `data-button-preview-state` + CSS aligned with `ds.css`). Edit tokens below to override the simulated chrome from markdown.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Disabled background | theme | --surface-lifted |
| Disabled label | theme | --text-button-disabled |
| Primary hover background | theme | --accent-positive-highlight |
| Primary pressed background | theme | --accent-positive-subdue |
| Primary focus ring | theme | --accent-positive-base |
| Special hover background | theme | --accent-special-highlight |
| Special pressed background | theme | --accent-special-subdue |
| Special focus ring | theme | --accent-special-base |
| Monetize hover background | theme | --accent-monetize-highlight |
| Monetize pressed background | theme | --accent-monetize-subdue |
| Monetize focus ring | theme | --accent-monetize-base |
| Secondary hover background | theme | --outline-subdue |
| Secondary hover label | theme | --text-highlight |
| Secondary pressed background | theme | --outline-base |
| Secondary pressed label | theme | --text-primary |
| Secondary focus ring | theme | --text-highlight |
| Tertiary hover background | theme | --surface-lifted |
| Tertiary hover label | theme | --text-highlight |
| Tertiary pressed background | theme | --outline-subdue |
| Tertiary pressed label | theme | --text-primary |
| Tertiary focus ring | theme | --outline-most-highlight |
| Destructive hover background | theme | --accent-error-highlight |
| Destructive pressed background | theme | --accent-error-subdue |
| Destructive focus ring | theme | --accent-error-base |
| Destructive secondary hover background | theme | --surface-lifted |
| Destructive secondary pressed background | theme | --outline-subdue |
| Destructive secondary pressed label | theme | --accent-error-base |
| Destructive secondary focus ring | theme | --accent-error-base |

---


## Label

Typography for the visible label (Figma **Label** text + type styles). Shared **global** chrome that also applies without a label is under **Base layout** in the canonical Button doc; here we focus on label-related tokens.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Label font family | typography | --font-sans |
| Label font weight | typography | --font-medium |
| Label font size | typography | --type-body-size |

---


## Left icon

Leading icon slot (Figma **hasLeftIcon** + **Left Icon** swap). Studio swaps: **Sparkles**, **Star**, **Plus**, **Chevron**. Icons use `currentColor`; size maps to the button size ramp.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Slot icon size | sizing | --icon-md |
| Glyph color | theme | --text-button |

---


## Right icon

Trailing icon slot (Figma **hasRightIcon** + **Right Icon** swap). Same swap set as **Left icon**.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Slot icon size | sizing | --icon-md |
| Glyph color | theme | --icon-primary |

---


## Base layout (shared)

Row gap, radius, and icon size on `.btn` (optional second place for **Icon size** if you prefer not to duplicate under Left/Right).

| Property | Type | Token |
| ---------- | ---- | ----- |
| Row gap | spacing | --space-sm |
| Corner radius | radius | --radius-sm |
| Icon size (slots) | sizing | --icon-md |

---


## Accessibility

Same as **Button**: native `<button>`, visible focus, `disabled` reflected in the DOM.

## Implementation rules

1. Tokens reference `theme.md` / scale JSON — no raw hex in component docs.
2. This experiment page does not change runtime `Button` behavior; it is a documentation + studio layout experiment.
