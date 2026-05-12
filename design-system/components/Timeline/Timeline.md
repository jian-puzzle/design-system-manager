# Puzzle Design System – Activity Timeline Style Guide

Vertical timeline showing chronological events and comments on a record (e.g. transaction). Two event types: **standard events** (icon + inline text) and **comments** (full-width card with avatar).

## Timeline Container

`flex-direction: column`, `gap: --space-sm`, `padding-bottom: --space-2xl`.

## Standard Event

Two-column layout: Left (icon + connector) and Right (text).

**Left column:** `padding-left: --space-md`, `gap: --space-sm`, `align-items: center`, `flex-direction: column`. Icon: `--icon-md`, `currentColor`. Connector line: `width: 2px`, `background: --outline-more-subdue`, `border-radius: --radius-xs`, stretches to fill remaining height.

**Right column:** `flex: 1`, `padding: --space-xs 0 --space-md 0`, `gap: --space-md --space-xs`, `flex-wrap: wrap`, `min-height: 2rem`.

### Text Anatomy

Events use inline mixed-weight text:

| Segment | Font | Size | Color |
|---------|------|------|-------|
| Body text | Inter `--font-regular` | `--type-body-size` (13px) | `--text-primary` |
| Strong text (names, values) | Inter `--font-medium` | `--type-body-size` (13px) | `--text-highlight` |
| Timestamp | Inter `--font-regular` | `0.75rem` (12px) | `--text-secondary` |

Timestamps are prefixed with `· ` (middle dot + space). Line height: `--type-body-lh` (20px) for body/strong, `1rem` for timestamp.

### Icon Types

Icons indicate the event category. All `--icon-md`, `currentColor`:

| Icon | Usage |
|------|-------|
| Circle (placeholder) | Generic / system event |
| Sparkles (AI) | Bot suggestion (category, vendor) |
| Person+ (add user) | User request / assignment |
| Check-circle | Resolved / completed action |
| Store | Vendor-related update |

## Comment Event

Full-width card, no icon column. A short connector line segment (`8px` tall, `padding-left: 1.3125rem`) appears below the card to continue the timeline.

### Comment Card

`background: --outline-more-subdue`, `border-radius: --radius-sm`, `overflow: clip`. Inner: `px: --space-md`, `py: --space-lg`, `gap: --space-md`, `flex-direction: column`.

**Header row:** `gap: --space-sm`, `height: 1.5rem`, `align-items: center`.

| Element | Spec |
|---------|------|
| Avatar | `1.25rem` circle, `border-radius: --radius-full`, brand-color background, initials Inter `--font-semibold` ~8px `--text-button` |
| Name | Inter `--font-medium` `--type-body-size`, `--text-highlight` |
| Date | Inter `--font-regular` `0.75rem` (12px), `--text-secondary` |

Avatar background uses a per-user brand color from the palette (`--accent-positive-base`, `--accent-monetize-base`, `--accent-special-base`, etc.).

**Body:** Inter `--font-regular` `--type-body-size`, `--text-highlight`, `line-height: 1.5`.

## Rules

1. All colors as CSS custom properties — never hard-code hex.
2. Use `rem` units (base 16px). Icons use `currentColor`.
3. Connector line is continuous — each event's line stretches to meet the next event's icon.
4. Comments break the icon column; a short connector stub below re-links to subsequent events.
5. Events render newest-last (chronological, bottom = most recent).

---

Studio maps: **Property | Type | Token** tables for the token editor.

## Timeline container

| Property | Type | Token |
| ---------- | ---- | ----- |
| Column gap | spacing | --space-sm |
| Padding bottom | spacing | --space-2xl |

## Timeline · typography

| Property | Type | Token |
| ---------- | ---- | ----- |
| Body color | theme | --text-primary |
| Strong color | theme | --text-highlight |
| Timestamp color | theme | --text-secondary |

## Timeline · connector

| Property | Type | Token |
| ---------- | ---- | ----- |
| Line color | theme | --outline-more-subdue |

## Timeline · comment card

| Property | Type | Token |
| ---------- | ---- | ----- |
| Background | theme | --outline-more-subdue |
| Corner radius | radius | --radius-sm |
