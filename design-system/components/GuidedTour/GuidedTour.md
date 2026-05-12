# Puzzle Design System – Guided Tour Style Guide

Step-by-step popover that introduces features on first visit or walks users through new capabilities. A tour is an ordered sequence of **steps**, each anchored to a target with a dimmed **backdrop** spotlighting it.

## Anatomy

```
┌─ Tour Step ──────────────────────────────────┐
│  Title                                   ×   │
│  Description                                 │
│  • • • • •                   [ Back ] [Next ]│
└─────────────────────────────────────────▶────┘
```

## Variants

| Variant | Use for |
|---------|---------|
| **Anchored** | Tied to an element. Arrow points at the target; backdrop spotlights it. |
| **Centered** | Intro / summary steps with no target. Flat dim, no arrow. |

## Container

| Property | Value |
|----------|-------|
| Width | `22.5rem` (max `28rem`) |
| Background | `--surface-lifted` |
| Border | `1px solid var(--outline-most-subdue)` |
| Radius | `--radius-md` |
| Padding | `--space-2xl` |
| Shadow | `var(--surface-raised-shadow)` |
| Gap | `--space-lg` |
| Z-index | `45` |

## Header

`display: flex`, `justify-content: space-between`, `gap: --space-md`.

| Slot | Spec |
|------|------|
| Title | Inter `--font-semibold`, `--type-header-size`, `--text-highlight` |
| Close (×) | Icon-only ghost, `--component-height-sm` square, `--icon-md`. Sole dismiss control — no separate Skip button. |

## Body

Inter `--font-regular`, `--type-title-size`, `--text-primary`. May contain inline links (`--accent-info-base`) or a leading media block (`--radius-sm`, `aspect-ratio: 16/9`).

## Footer

`display: flex`, `justify-content: space-between`. Dots on the left, actions on the right.

### Pagination Dots

| State | Size | Color |
|-------|------|-------|
| Active | `0.5rem` | `--text-highlight` |
| Visited | `0.375rem` | `--text-tertiary` |
| Unvisited | `0.375rem` | `--text-button-disabled` |

`border-radius: --radius-full`. Click any dot to jump. Hide when `steps.length < 2`.

### Actions

Buttons follow `buttons-tokenized.md`, Default size.

| Slot | Variant | When |
|------|---------|------|
| Back | Tertiary | `step > 0` |
| Next | Primary | not last step |
| Finish | Primary ("Got it") | last step |

## Arrow

Anchored variant only. `0.75rem × 0.5rem` triangle, fill `--surface-lifted`, border continues the container border. Auto-flips with placement; offset `--space-md` from corners.

## Backdrop

Full-viewport dim at `rgba(0,0,0,0.5)`, z-index `44`. Spotlight cutout: target rect with `--space-sm` inset and `--radius-sm` corners. Cutout transitions `300ms cubic-bezier(0.4, 0, 0.2, 1)`. Centered variants use a flat dim, no cutout.

## Behavior

1. Tours auto-launch on first visit (gated by `tour:{id}:completed`) or via a "Take the tour" trigger.
2. Backdrop click does **not** dismiss. `Escape` and × both open an end-tour confirmation Modal (per `modal-tokenized.md`).
3. Next / Back advance and retreat. `←` `→` step; `Enter` activates the focused button.
4. Off-screen targets smooth-scroll into view before the popover renders.
5. One tour per session — launching a new one dismisses the previous.

## Accessibility

- Container: `role="dialog"`, `aria-modal="false"`, `aria-labelledby` + `aria-describedby`.
- Focus moves to popover on open, returns to trigger on close. **Not** trapped — users may interact with the highlighted target.
- Step changes announced via `aria-live="polite"`.
- Dots: `role="tablist"` + `role="tab"` + `aria-current="step"`.

## Rules

1. All colors via CSS custom properties.
2. `rem` units (base 16px). Icons use `currentColor`.
3. Buttons follow `buttons-tokenized.md`.
4. Keep tours to **5–7 steps max** — longer tours fatigue users.
5. Targets must be visible or scrollable-into-view — never anchor to hidden nodes.
6. Cross-references: `buttons-tokenized.md`, `modal-tokenized.md` (end-tour confirm), `launchpad-tokenized.md` (sibling onboarding — checklists vs walkthroughs).

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Guided tour · container

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-lifted |
| Border | theme | --outline-most-subdue |
| Corner radius | radius | --radius-md |
| Padding | spacing | --space-2xl |
| Gap | spacing | --space-lg |

## Guided tour · header

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title weight | typography | --font-semibold |
| Title size | typography | --type-header-size |
| Title color | theme | --text-highlight |

## Guided tour · body

| Property | Type | Token |
| ---------- | ---- | ----- |
| Body color | theme | --text-primary |
| Body size | typography | --type-title-size |
| Link color | theme | --accent-info-base |

## Guided tour · backdrop

| Property | Type | Token |
| ---------- | ---- | ----- |
| Overlay | theme | --black-500 |
