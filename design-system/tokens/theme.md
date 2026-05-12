# Theme

Semantic color tokens. Each token expresses a **role**; its value depends on the active theme. Components reference these tokens — never `color-scale.md` primitives directly.

## Activation

```css
:root,
[data-theme="dark"] { /* dark mappings */ }

[data-theme="light"] { /* light mappings */ }
```

The default is dark. Toggle by setting `data-theme="light"` on `<html>` (or any ancestor scope).

> **Naming reconciliation.** The Figma references `Neutral/900` for the dark-theme surface base. In `color-scale.md` this value (`#121221`) is named `--neutral`. Wherever the Figma says `Neutral/900`, this file uses `var(--neutral)`.

---

## Surface

| Token              | Dark              | Light             | Use                                                                  |
| ------------------ | ----------------- | ----------------- | -------------------------------------------------------------------- |
| `--surface-base`   | `var(--neutral)`  | `var(--white)`    | Page background; default canvas.                                     |
| `--surface-lifted` | `var(--white-25)` | `var(--black-25)` | Low-opacity overlay layered on the base for cards, popovers, modals. |


| Token              | Dark              | Light             | Use                                                                  |
| ------------------ | ----------------- | ----------------- | -------------------------------------------------------------------- |
| `--surface-base`   | `var(--neutral)`  | `var(--white)`    | Page background; default canvas.                                     |
| `--surface-lifted` | `var(--white-25)` | `var(--black-25)` | Low-opacity overlay layered on the base for cards, popovers, modals. |


The visible page surface and lifted overlays on top of it.

| Token              | Dark              | Light             | Use                                                                  |
| ------------------ | ----------------- | ----------------- | -------------------------------------------------------------------- |
| `--surface-base`   | `var(--neutral)`  | `var(--white)`    | Page background; default canvas.                                     |
| `--surface-lifted` | `var(--white-25)` | `var(--black-25)` | Low-opacity overlay layered on the base for cards, popovers, modals. |
> `--surface-lifted` is a low-opacity overlay (2.5%) intended to be layered on top of `--surface-base`, not used as a standalone fill.

---

## Icon

| Token                    | Dark                | Light               | Use                                        |
| ------------------------ | ------------------- | ------------------- | ------------------------------------------ |
| `--icon-button`          | `var(--black)`      | `var(--black)`      | Icon inside filled buttons (always black). |
| `--icon-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Icon inside disabled buttons.              |
| `--icon-error`           | `var(--red-400)`    | `var(--red-600)`    | Destructive / error icons.                 |
| `--icon-highlight`       | `var(--white)`      | `var(--black)`      | Strongest emphasis; hero icons.            |
| `--icon-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Linked icons.                              |
| `--icon-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Linked icons on hover.                     |
| `--icon-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success icons.                             |
| `--icon-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default icon fill.                         |
| `--icon-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting icon fill.                      |
| `--icon-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Quietest icon fill; metadata, hints.       |
| `--icon-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warning icons.                             |


| Token                    | Dark                | Light               | Use                                        |
| ------------------------ | ------------------- | ------------------- | ------------------------------------------ |
| `--icon-button`          | `var(--black)`      | `var(--black)`      | Icon inside filled buttons (always black). |
| `--icon-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Icon inside disabled buttons.              |
| `--icon-error`           | `var(--red-400)`    | `var(--red-600)`    | Destructive / error icons.                 |
| `--icon-highlight`       | `var(--white)`      | `var(--black)`      | Strongest emphasis; hero icons.            |
| `--icon-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Linked icons.                              |
| `--icon-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Linked icons on hover.                     |
| `--icon-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success icons.                             |
| `--icon-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default icon fill.                         |
| `--icon-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting icon fill.                      |
| `--icon-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Quietest icon fill; metadata, hints.       |
| `--icon-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warning icons.                             |


Icon fills. Eleven roles plus `button` for use inside filled buttons.

| Token                    | Dark                | Light               | Use                                        |
| ------------------------ | ------------------- | ------------------- | ------------------------------------------ |
| `--icon-button`          | `var(--black)`      | `var(--black)`      | Icon inside filled buttons (always black). |
| `--icon-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Icon inside disabled buttons.              |
| `--icon-error`           | `var(--red-400)`    | `var(--red-600)`    | Destructive / error icons.                 |
| `--icon-highlight`       | `var(--white)`      | `var(--black)`      | Strongest emphasis; hero icons.            |
| `--icon-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Linked icons.                              |
| `--icon-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Linked icons on hover.                     |
| `--icon-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success icons.                             |
| `--icon-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default icon fill.                         |
| `--icon-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting icon fill.                      |
| `--icon-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Quietest icon fill; metadata, hints.       |
| `--icon-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warning icons.                             |
---

## Accent

Six accent families, each with four levels: `highlight` (most prominent), `base` (default), `subdue`, `more-subdue` (most muted). Use these for tags, badges, status indicators, callouts, charts.

### Positive

| Token                           | Dark               | Light              | Use                                                                                |
| ------------------------------- | ------------------ | ------------------ | ---------------------------------------------------------------------------------- |
| `--accent-positive-base`        | `var(--green-500)` | `var(--green-500)` | Default fill / text accent. (Success, confirmation, “healthy” states.)             |
| `--accent-positive-highlight`   | `var(--green-300)` | `var(--green-600)` | Most prominent (hover, pressed, focus). (Success, confirmation, “healthy” states.) |
| `--accent-positive-more-subdue` | `var(--green-800)` | `var(--green-200)` | Quietest tint, large fills behind copy. (Success, confirmation, “healthy” states.) |
| `--accent-positive-subdue`      | `var(--green-600)` | `var(--green-300)` | Subtle backgrounds, secondary chrome. (Success, confirmation, “healthy” states.)   |


| Token                           | Dark               | Light              | Use                                                                                |
| ------------------------------- | ------------------ | ------------------ | ---------------------------------------------------------------------------------- |
| `--accent-positive-base`        | `var(--green-500)` | `var(--green-500)` | Default fill / text accent. (Success, confirmation, “healthy” states.)             |
| `--accent-positive-highlight`   | `var(--green-300)` | `var(--green-600)` | Most prominent (hover, pressed, focus). (Success, confirmation, “healthy” states.) |
| `--accent-positive-more-subdue` | `var(--green-800)` | `var(--green-200)` | Quietest tint, large fills behind copy. (Success, confirmation, “healthy” states.) |
| `--accent-positive-subdue`      | `var(--green-600)` | `var(--green-300)` | Subtle backgrounds, secondary chrome. (Success, confirmation, “healthy” states.)   |


| Token                           | Dark               | Light              | Use                                                                                |
| ------------------------------- | ------------------ | ------------------ | ---------------------------------------------------------------------------------- |
| `--accent-positive-base`        | `var(--green-500)` | `var(--green-500)` | Default fill / text accent. (Success, confirmation, “healthy” states.)             |
| `--accent-positive-highlight`   | `var(--green-300)` | `var(--green-600)` | Most prominent (hover, pressed, focus). (Success, confirmation, “healthy” states.) |
| `--accent-positive-more-subdue` | `var(--green-800)` | `var(--green-200)` | Quietest tint, large fills behind copy. (Success, confirmation, “healthy” states.) |
| `--accent-positive-subdue`      | `var(--green-600)` | `var(--green-300)` | Subtle backgrounds, secondary chrome. (Success, confirmation, “healthy” states.)   |
### Info

| Token                       | Dark              | Light             | Use                                                                                      |
| --------------------------- | ----------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| `--accent-info-base`        | `var(--blue-500)` | `var(--blue-500)` | Default fill / text accent. (Informational surfaces, links, AI affordances.)             |
| `--accent-info-highlight`   | `var(--blue-300)` | `var(--blue-600)` | Most prominent (hover, pressed, focus). (Informational surfaces, links, AI affordances.) |
| `--accent-info-more-subdue` | `var(--blue-800)` | `var(--blue-200)` | Quietest tint, large fills behind copy. (Informational surfaces, links, AI affordances.) |
| `--accent-info-subdue`      | `var(--blue-600)` | `var(--blue-300)` | Subtle backgrounds, secondary chrome. (Informational surfaces, links, AI affordances.)   |


| Token                       | Dark              | Light             | Use                                                                                      |
| --------------------------- | ----------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| `--accent-info-base`        | `var(--blue-500)` | `var(--blue-500)` | Default fill / text accent. (Informational surfaces, links, AI affordances.)             |
| `--accent-info-highlight`   | `var(--blue-300)` | `var(--blue-600)` | Most prominent (hover, pressed, focus). (Informational surfaces, links, AI affordances.) |
| `--accent-info-more-subdue` | `var(--blue-800)` | `var(--blue-200)` | Quietest tint, large fills behind copy. (Informational surfaces, links, AI affordances.) |
| `--accent-info-subdue`      | `var(--blue-600)` | `var(--blue-300)` | Subtle backgrounds, secondary chrome. (Informational surfaces, links, AI affordances.)   |


| Token                       | Dark              | Light             | Use                                                                                      |
| --------------------------- | ----------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| `--accent-info-base`        | `var(--blue-500)` | `var(--blue-500)` | Default fill / text accent. (Informational surfaces, links, AI affordances.)             |
| `--accent-info-highlight`   | `var(--blue-300)` | `var(--blue-600)` | Most prominent (hover, pressed, focus). (Informational surfaces, links, AI affordances.) |
| `--accent-info-more-subdue` | `var(--blue-800)` | `var(--blue-200)` | Quietest tint, large fills behind copy. (Informational surfaces, links, AI affordances.) |
| `--accent-info-subdue`      | `var(--blue-600)` | `var(--blue-300)` | Subtle backgrounds, secondary chrome. (Informational surfaces, links, AI affordances.)   |
### Error

| Token                        | Dark             | Light            | Use                                                                                         |
| ---------------------------- | ---------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| `--accent-error-base`        | `var(--red-500)` | `var(--red-500)` | Default fill / text accent. (Errors, destructive actions, validation failures.)             |
| `--accent-error-highlight`   | `var(--red-400)` | `var(--red-600)` | Most prominent (hover, pressed, focus). (Errors, destructive actions, validation failures.) |
| `--accent-error-more-subdue` | `var(--red-800)` | `var(--red-200)` | Quietest tint, large fills behind copy. (Errors, destructive actions, validation failures.) |
| `--accent-error-subdue`      | `var(--red-600)` | `var(--red-400)` | Subtle backgrounds, secondary chrome. (Errors, destructive actions, validation failures.)   |


| Token                        | Dark             | Light            | Use                                                                                         |
| ---------------------------- | ---------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| `--accent-error-base`        | `var(--red-500)` | `var(--red-500)` | Default fill / text accent. (Errors, destructive actions, validation failures.)             |
| `--accent-error-highlight`   | `var(--red-400)` | `var(--red-600)` | Most prominent (hover, pressed, focus). (Errors, destructive actions, validation failures.) |
| `--accent-error-more-subdue` | `var(--red-800)` | `var(--red-200)` | Quietest tint, large fills behind copy. (Errors, destructive actions, validation failures.) |
| `--accent-error-subdue`      | `var(--red-600)` | `var(--red-400)` | Subtle backgrounds, secondary chrome. (Errors, destructive actions, validation failures.)   |


| Token                        | Dark             | Light            | Use                                                                                         |
| ---------------------------- | ---------------- | ---------------- | ------------------------------------------------------------------------------------------- |
| `--accent-error-base`        | `var(--red-500)` | `var(--red-500)` | Default fill / text accent. (Errors, destructive actions, validation failures.)             |
| `--accent-error-highlight`   | `var(--red-400)` | `var(--red-600)` | Most prominent (hover, pressed, focus). (Errors, destructive actions, validation failures.) |
| `--accent-error-more-subdue` | `var(--red-800)` | `var(--red-200)` | Quietest tint, large fills behind copy. (Errors, destructive actions, validation failures.) |
| `--accent-error-subdue`      | `var(--red-600)` | `var(--red-400)` | Subtle backgrounds, secondary chrome. (Errors, destructive actions, validation failures.)   |
### Warning

| Token                          | Dark                | Light               | Use                                                                                    |
| ------------------------------ | ------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `--accent-warning-base`        | `var(--orange-500)` | `var(--orange-500)` | Default fill / text accent. (Warnings, caution, attention without danger.)             |
| `--accent-warning-highlight`   | `var(--orange-400)` | `var(--orange-600)` | Most prominent (hover, pressed, focus). (Warnings, caution, attention without danger.) |
| `--accent-warning-more-subdue` | `var(--orange-800)` | `var(--orange-200)` | Quietest tint, large fills behind copy. (Warnings, caution, attention without danger.) |
| `--accent-warning-subdue`      | `var(--orange-600)` | `var(--orange-400)` | Subtle backgrounds, secondary chrome. (Warnings, caution, attention without danger.)   |


| Token                          | Dark                | Light               | Use                                                                                    |
| ------------------------------ | ------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `--accent-warning-base`        | `var(--orange-500)` | `var(--orange-500)` | Default fill / text accent. (Warnings, caution, attention without danger.)             |
| `--accent-warning-highlight`   | `var(--orange-400)` | `var(--orange-600)` | Most prominent (hover, pressed, focus). (Warnings, caution, attention without danger.) |
| `--accent-warning-more-subdue` | `var(--orange-800)` | `var(--orange-200)` | Quietest tint, large fills behind copy. (Warnings, caution, attention without danger.) |
| `--accent-warning-subdue`      | `var(--orange-600)` | `var(--orange-400)` | Subtle backgrounds, secondary chrome. (Warnings, caution, attention without danger.)   |


| Token                          | Dark                | Light               | Use                                                                                    |
| ------------------------------ | ------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `--accent-warning-base`        | `var(--orange-500)` | `var(--orange-500)` | Default fill / text accent. (Warnings, caution, attention without danger.)             |
| `--accent-warning-highlight`   | `var(--orange-400)` | `var(--orange-600)` | Most prominent (hover, pressed, focus). (Warnings, caution, attention without danger.) |
| `--accent-warning-more-subdue` | `var(--orange-800)` | `var(--orange-200)` | Quietest tint, large fills behind copy. (Warnings, caution, attention without danger.) |
| `--accent-warning-subdue`      | `var(--orange-600)` | `var(--orange-400)` | Subtle backgrounds, secondary chrome. (Warnings, caution, attention without danger.)   |
### Special

| Token                          | Dark                | Light               | Use                                                                                   |
| ------------------------------ | ------------------- | ------------------- | ------------------------------------------------------------------------------------- |
| `--accent-special-base`        | `var(--purple-500)` | `var(--purple-500)` | Default fill / text accent. (Featured / premium content; AI affordances.)             |
| `--accent-special-highlight`   | `var(--purple-300)` | `var(--purple-600)` | Most prominent (hover, pressed, focus). (Featured / premium content; AI affordances.) |
| `--accent-special-more-subdue` | `var(--purple-800)` | `var(--purple-200)` | Quietest tint, large fills behind copy. (Featured / premium content; AI affordances.) |
| `--accent-special-subdue`      | `var(--purple-600)` | `var(--purple-300)` | Subtle backgrounds, secondary chrome. (Featured / premium content; AI affordances.)   |


| Token                          | Dark                | Light               | Use                                                                                   |
| ------------------------------ | ------------------- | ------------------- | ------------------------------------------------------------------------------------- |
| `--accent-special-base`        | `var(--purple-500)` | `var(--purple-500)` | Default fill / text accent. (Featured / premium content; AI affordances.)             |
| `--accent-special-highlight`   | `var(--purple-300)` | `var(--purple-600)` | Most prominent (hover, pressed, focus). (Featured / premium content; AI affordances.) |
| `--accent-special-more-subdue` | `var(--purple-800)` | `var(--purple-200)` | Quietest tint, large fills behind copy. (Featured / premium content; AI affordances.) |
| `--accent-special-subdue`      | `var(--purple-600)` | `var(--purple-300)` | Subtle backgrounds, secondary chrome. (Featured / premium content; AI affordances.)   |


| Token                          | Dark                | Light               | Use                                                                                   |
| ------------------------------ | ------------------- | ------------------- | ------------------------------------------------------------------------------------- |
| `--accent-special-base`        | `var(--purple-500)` | `var(--purple-500)` | Default fill / text accent. (Featured / premium content; AI affordances.)             |
| `--accent-special-highlight`   | `var(--purple-300)` | `var(--purple-600)` | Most prominent (hover, pressed, focus). (Featured / premium content; AI affordances.) |
| `--accent-special-more-subdue` | `var(--purple-800)` | `var(--purple-200)` | Quietest tint, large fills behind copy. (Featured / premium content; AI affordances.) |
| `--accent-special-subdue`      | `var(--purple-600)` | `var(--purple-300)` | Subtle backgrounds, secondary chrome. (Featured / premium content; AI affordances.)   |
### Monetize

| Token                           | Dark                | Light               | Use                                                                                |
| ------------------------------- | ------------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `--accent-monetize-base`        | `var(--yellow-500)` | `var(--yellow-500)` | Default fill / text accent. (Pricing, billing, monetization surfaces.)             |
| `--accent-monetize-highlight`   | `var(--yellow-400)` | `var(--yellow-600)` | Most prominent (hover, pressed, focus). (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-more-subdue` | `var(--yellow-800)` | `var(--yellow-200)` | Quietest tint, large fills behind copy. (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-subdue`      | `var(--yellow-600)` | `var(--yellow-300)` | Subtle backgrounds, secondary chrome. (Pricing, billing, monetization surfaces.)   |


| Token                           | Dark                | Light               | Use                                                                                |
| ------------------------------- | ------------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `--accent-monetize-base`        | `var(--yellow-500)` | `var(--yellow-500)` | Default fill / text accent. (Pricing, billing, monetization surfaces.)             |
| `--accent-monetize-highlight`   | `var(--yellow-400)` | `var(--yellow-600)` | Most prominent (hover, pressed, focus). (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-more-subdue` | `var(--yellow-800)` | `var(--yellow-200)` | Quietest tint, large fills behind copy. (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-subdue`      | `var(--yellow-600)` | `var(--yellow-300)` | Subtle backgrounds, secondary chrome. (Pricing, billing, monetization surfaces.)   |


| Token                           | Dark                | Light               | Use                                                                                |
| ------------------------------- | ------------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `--accent-monetize-base`        | `var(--yellow-500)` | `var(--yellow-500)` | Default fill / text accent. (Pricing, billing, monetization surfaces.)             |
| `--accent-monetize-highlight`   | `var(--yellow-400)` | `var(--yellow-600)` | Most prominent (hover, pressed, focus). (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-more-subdue` | `var(--yellow-800)` | `var(--yellow-200)` | Quietest tint, large fills behind copy. (Pricing, billing, monetization surfaces.) |
| `--accent-monetize-subdue`      | `var(--yellow-600)` | `var(--yellow-300)` | Subtle backgrounds, secondary chrome. (Pricing, billing, monetization surfaces.)   |

> **Pattern note.** `error` and `warning` mirror around `500` (subdue dark = `600`, light = `400`). The cooler hues — `positive`, `info`, `special`, `monetize` — go one step further in light mode (subdue light = `300`) to compensate for their lower perceptual weight on a white surface. Preserve this asymmetry; it's intentional.

---

## Outline

| Token                      | Dark               | Light              | Use                                        |
| -------------------------- | ------------------ | ------------------ | ------------------------------------------ |
| `--outline-base`           | `var(--white-200)` | `var(--black-300)` | Default outlines on inputs and cards.      |
| `--outline-error`          | `var(--red-400)`   | `var(--red-400)`   | Error-state outlines (same in both modes.) |
| `--outline-highlight`      | `var(--white-500)` | `var(--black-500)` | Default emphasized borders.                |
| `--outline-more-highlight` | `var(--white-700)` | `var(--black-700)` | Strong borders.                            |
| `--outline-more-subdue`    | `var(--white-50)`  | `var(--black-100)` | Quieter dividers.                          |
| `--outline-most-highlight` | `var(--white)`     | `var(--black)`     | Strongest borders; focus rings.            |
| `--outline-most-subdue`    | `var(--white-25)`  | `var(--black-50)`  | Hairline dividers; section edges.          |
| `--outline-subdue`         | `var(--white-100)` | `var(--black-200)` | Subtle dividers.                           |


| Token                      | Dark               | Light              | Use                                        |
| -------------------------- | ------------------ | ------------------ | ------------------------------------------ |
| `--outline-base`           | `var(--white-200)` | `var(--black-300)` | Default outlines on inputs and cards.      |
| `--outline-error`          | `var(--red-400)`   | `var(--red-400)`   | Error-state outlines (same in both modes.) |
| `--outline-highlight`      | `var(--white-500)` | `var(--black-500)` | Default emphasized borders.                |
| `--outline-more-highlight` | `var(--white-700)` | `var(--black-700)` | Strong borders.                            |
| `--outline-more-subdue`    | `var(--white-50)`  | `var(--black-100)` | Quieter dividers.                          |
| `--outline-most-highlight` | `var(--white)`     | `var(--black)`     | Strongest borders; focus rings.            |
| `--outline-most-subdue`    | `var(--white-25)`  | `var(--black-50)`  | Hairline dividers; section edges.          |
| `--outline-subdue`         | `var(--white-100)` | `var(--black-200)` | Subtle dividers.                           |


Borders and dividers. Seven neutral steps from invisible (`most-subdue`) to fully visible (`most-highlight`), plus an error variant.

| Token                      | Dark               | Light              | Use                                        |
| -------------------------- | ------------------ | ------------------ | ------------------------------------------ |
| `--outline-base`           | `var(--white-200)` | `var(--black-300)` | Default outlines on inputs and cards.      |
| `--outline-error`          | `var(--red-400)`   | `var(--red-400)`   | Error-state outlines (same in both modes.) |
| `--outline-highlight`      | `var(--white-500)` | `var(--black-500)` | Default emphasized borders.                |
| `--outline-more-highlight` | `var(--white-700)` | `var(--black-700)` | Strong borders.                            |
| `--outline-more-subdue`    | `var(--white-50)`  | `var(--black-100)` | Quieter dividers.                          |
| `--outline-most-highlight` | `var(--white)`     | `var(--black)`     | Strongest borders; focus rings.            |
| `--outline-most-subdue`    | `var(--white-25)`  | `var(--black-50)`  | Hairline dividers; section edges.          |
| `--outline-subdue`         | `var(--white-100)` | `var(--black-200)` | Subtle dividers.                           |
---

## Text

| Token                    | Dark                | Light               | Use                                 |
| ------------------------ | ------------------- | ------------------- | ----------------------------------- |
| `--text-button`          | `var(--black)`      | `var(--black)`      | Text inside filled buttons.         |
| `--text-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Text inside disabled buttons.       |
| `--text-error`           | `var(--red-400)`    | `var(--red-600)`    | Error messages, destructive copy.   |
| `--text-highlight`       | `var(--white)`      | `var(--black)`      | Emphasized headings, hero copy.     |
| `--text-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Inline links.                       |
| `--text-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Inline links on hover.              |
| `--text-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success messages, positive metrics. |
| `--text-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default body text.                  |
| `--text-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting copy, descriptions.      |
| `--text-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Hints, placeholders, metadata.      |
| `--text-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warnings, cautionary copy.          |


| Token                    | Dark                | Light               | Use                                 |
| ------------------------ | ------------------- | ------------------- | ----------------------------------- |
| `--text-button`          | `var(--black)`      | `var(--black)`      | Text inside filled buttons.         |
| `--text-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Text inside disabled buttons.       |
| `--text-error`           | `var(--red-400)`    | `var(--red-600)`    | Error messages, destructive copy.   |
| `--text-highlight`       | `var(--white)`      | `var(--black)`      | Emphasized headings, hero copy.     |
| `--text-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Inline links.                       |
| `--text-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Inline links on hover.              |
| `--text-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success messages, positive metrics. |
| `--text-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default body text.                  |
| `--text-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting copy, descriptions.      |
| `--text-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Hints, placeholders, metadata.      |
| `--text-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warnings, cautionary copy.          |


Identical structure to Icon — the eleven foreground roles applied to text instead of fills.

| Token                    | Dark                | Light               | Use                                 |
| ------------------------ | ------------------- | ------------------- | ----------------------------------- |
| `--text-button`          | `var(--black)`      | `var(--black)`      | Text inside filled buttons.         |
| `--text-button-disabled` | `var(--white-300)`  | `var(--black-300)`  | Text inside disabled buttons.       |
| `--text-error`           | `var(--red-400)`    | `var(--red-600)`    | Error messages, destructive copy.   |
| `--text-highlight`       | `var(--white)`      | `var(--black)`      | Emphasized headings, hero copy.     |
| `--text-link`            | `var(--blue-500)`   | `var(--blue-600)`   | Inline links.                       |
| `--text-link-hover`      | `var(--blue-300)`   | `var(--blue-700)`   | Inline links on hover.              |
| `--text-positive`        | `var(--green-500)`  | `var(--green-800)`  | Success messages, positive metrics. |
| `--text-primary`         | `var(--white-800)`  | `var(--black-900)`  | Default body text.                  |
| `--text-secondary`       | `var(--white-600)`  | `var(--black-700)`  | Supporting copy, descriptions.      |
| `--text-tertiary`        | `var(--white-400)`  | `var(--black-500)`  | Hints, placeholders, metadata.      |
| `--text-warning`         | `var(--orange-400)` | `var(--orange-700)` | Warnings, cautionary copy.          |

> Icon and Text resolve to the same values today. They are intentionally separate tokens — keep them decoupled so a future change to one role (e.g. lowering text contrast for body copy) doesn't silently shift icons.

---

## Rules

1. Components reference theme tokens only — never scale primitives, never hard-coded values.
2. Add a new theme token whenever a value's correct resolution differs by mode. Do not solve mode contrast by hard-coding two values inside a component.
3. Maintain WCAG AA (≥ 4.5:1 normal text, ≥ 3:1 large text) in both themes.
4. Token names follow the Figma structure: `{category}-{role}` (e.g. `--icon-primary`) or `{category}-{family}-{level}` for accents (e.g. `--accent-positive-highlight`). Multi-word levels use kebab-case (`--outline-most-subdue`).
5. The Icon and Text categories duplicate values today. Keep them as separate token sets unless a deliberate decision is made to alias one to the other.
