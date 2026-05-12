# Puzzle Design System – Accordion Style Guide

Collapsible sections for FAQs, settings, and dense help content. Each item is a title row (`<button class="accordion-trigger">`) and a body region; only one item stays open at a time (single-expand). Layout and motion match `ds.css` (chevron rotates **180deg** when open).

## Container

Spacing and shape for the accordion list wrapper and each item shell.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Column gap | spacing | --space-md |
| Item corner radius | radius | --radius-sm |
| Outlined border | theme | --outline-base |
| Filled group shell background | theme | --outline-more-subdue |

## Title row

Trigger row: padding, type ramp, and emphasis for the summary line.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Title color | theme | --text-highlight |
| Title size | typography | --type-body-size |
| Row horizontal padding | spacing | --space-lg |
| Row vertical padding | spacing | --space-md |
| Row gap | spacing | --space-sm |

## Content area

Body copy when a panel is expanded.

| Property | Type | Token |
| ---------- | ---- | ----- |
| Body text color | theme | --text-secondary |
| Body horizontal padding | spacing | --space-lg |
| Body bottom padding | spacing | --space-md |

## Props

| Name              | Type              | Default |
| ----------------- | ----------------- | ------- |
| `items`           | `AccordionItem[]` | _(required)_ |
| `filled`          | `boolean`         | `false` |
| `filledTone`      | `'default' \| 'subdued'` | `default` (only when `filled`) |
| `defaultOpen`     | `string \| null` (item `id`) | first item `id`; `null` starts collapsed |
| `showChevron`     | `boolean`         | `true` |
| `showLeadingIcon` | `boolean`         | `false` (optional **leading** sparkle before the title) |
| `colors`          | `'white' \| 'transparent'` | _(optional)_ |
| `level`           | `'widget' \| 'page'` | _(optional)_ |
| `className`       | `string`          | _(optional)_ |

Each `AccordionItem`: `id`, `title` (`ReactNode`, often a string), `body` (`ReactNode`), optional `showLeadingIcon` to override the root `showLeadingIcon` flag per row.

**Filled:** `filled={true}` renders a **single grouped panel** with a **borderless** rounded shell (fill only — `--outline-more-subdue`), per Figma; there is **no hairline under the title** when a row is open.

**Page section:** `level="page"` renders **flat rows** with **hairline dividers** above the first row, between rows, and below the last (works with `filled={false}` or **`filled={true}`** for a grouped shell that still uses page-level row rules inside). The **leading icon column is always reserved** so “Title” lines up whether `showLeadingIcon` is on or off; the chevron sits **right after the title** (not pushed to the far end like widget rows). Expanded body copy is indented to match the title column. Open panels do **not** use a divider under the trigger.

## Accessibility

Trigger: `aria-expanded` reflects open state. Prefer wiring `aria-controls` / `role="region"` on the panel with a stable id when you extend the component for production.

## Implementation rules

1. Use semantic tokens only — no raw hex in accordion styles.
2. Use **rem** for spacing and type; icons follow `currentColor`.
3. Single-expand is the default contract for this preview; multi-expand can be a future prop if product needs it.