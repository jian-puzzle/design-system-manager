# Puzzle Design System – Modal Window

Dialog overlay for confirmations, forms, and focused tasks. Font: Inter `--font-regular` for title and body, `--font-medium` for buttons. Transition: `opacity 150ms ease, transform 150ms ease` (scale `0.95→1` on enter).

## Container

| Property | Value |
|----------|-------|
| Width | `480px` default (cap `90vw` on small screens) |
| Background | `--surface-base` |
| Border | `1px solid --outline-most-subdue` |
| Radius | `--radius-md` |
| Shadow | `0 4px 12px rgba(18,23,24,0.1), 0 16px 40px rgba(18,23,24,0.2)` |
| Overflow | `clip` |
| Backdrop | `rgba(0,0,0,0.5)` fixed full-viewport |

## Anatomy

```
┌──────────────────────────────────┐
│  Title                        ×  │  ← title bar
├──────────────────────────────────┤
│  Content area (scrollable)       │
│                                  │
├──────────────────────────────────┤
│  [Destructive]   [Cancel] [Submit]│  ← footer
└──────────────────────────────────┘
```

## Title Bar

| Property | Value |
|----------|-------|
| Height | `48px` |
| Padding | `--space-md` horizontal, `--space-sm` vertical |
| Border bottom | `1px solid --outline-most-subdue` |
| Title font | `--type-body-size`, `--font-regular`, `--text-secondary` |
| Close icon | `24px`, `--text-secondary` (hover: `--text-highlight`) |

## Content Area

| Property | Value |
|----------|-------|
| Padding | `--space-lg` all sides |
| Gap | `--space-lg` |
| Body font | `--type-body-size`, `--font-regular`, `--text-primary` |
| Overflow | `auto` when content exceeds max height |

## Footer

| Property | Value |
|----------|-------|
| Padding | `--space-sm` all sides |
| Layout | `flex`, spacer between left and right groups |
| Right-side gap | `--space-sm` |

All buttons use size Default (`--component-height-md`) per `buttons-tokenized.md`.

| Slot | Variant | Example |
|------|---------|---------|
| Left (optional) | Destructive primary | Delete |
| Right secondary | Tertiary | Cancel |
| Right primary | Primary | Submit |

## Behavior

1. Focus trapped inside; `Escape` closes. Backdrop click closes (unless persistent).
2. `overflow: hidden` on `<body>` while open. Return focus to trigger on close.
3. `role="dialog"`, `aria-modal="true"`, `aria-labelledby` → title element.

## Rules

1. All colors via CSS custom properties — never hard-code.
2. `rem` units (base 16px). Import Inter (`wght@400;500;600`).
3. Buttons follow `buttons-tokenized.md` — no duplicated button styles.
4. Destructive button slot is optional; omit for non-destructive dialogs.

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Modal · shell

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --surface-base |
| Border | theme | --outline-most-subdue |
| Corner radius | radius | --radius-md |

## Modal · title bar

| Property | Type | Token |
| ---------- | ---- | ----- |
| Border bottom | theme | --outline-most-subdue |
| Title color | theme | --text-secondary |

## Modal · content

| Property | Type | Token |
| ---------- | ---- | ----- |
| Padding | spacing | --space-lg |
| Body color | theme | --text-primary |

## Modal · footer

| Property | Type | Token |
| ---------- | ---- | ----- |
| Padding | spacing | --space-sm |
