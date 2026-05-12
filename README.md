# Design System Manager

A live, interactive studio for managing a design system. The `design-system/` folder on disk **is** the source of truth — every save in the studio writes a real `.json`/`.tsx`/`.md` file. AI tools, Git, and your text editor all see the same files.

## What's inside

- **Foundations**: tokens (color scale, theme, typography, spacing, radius, sizing) as JSON + sibling MD docs.
- **Components**: each one lives in `design-system/components/<Name>/` with a `<Name>.tsx`, `<Name>.md`, and `variants.json` driving the live preview.
- **Templates**: composed page layouts in `design-system/templates/<Name>/`.

## Run it

```bash
npm install
npm run dev
```

This starts:

- the Express API at `http://localhost:5274` (file CRUD, file watcher, Figma import, exports)
- the Vite dev server at `http://localhost:5273` (UI), proxying `/api` to the backend

Open <http://localhost:5273>.

## Add stuff

- **Drag-drop** files (`.md`, `.tsx`, `.jsx`, `.html`, `.css`, `.json`, images) onto the **+** in any sidebar section.
- **Figma import** — paste a [personal access token](https://help.figma.com/hc/en-us/articles/8085703771159-Manage-personal-access-tokens) in Settings, then enter a file key. Color and text styles are written to `design-system/tokens/figma-*.json` + `.md`.

## Export for AI tools

Click **Export** in the top bar. Two formats:

1. **`design-system.md`** — a single, well-structured markdown file with all tokens, components (props, variants, source), and templates. Drop it into Cursor / ChatGPT / Claude as context so generated UI aligns with the system.
2. **`design-system.zip`** — the raw folder. Useful for committing or handing off to scripts that read multiple files.

## Folder layout

```
design-system-manager/
├── server/              Express API + chokidar file watcher
├── design-system/       SOURCE OF TRUTH (real files)
│   ├── tokens/          color-scale.json, theme.json, …
│   ├── components/      Button/, Field/, Menu/, Modal/, BulkActionBar/, GuidedTour/, `_Input/`, …
│   └── templates/       DashboardLayout/, LoginPage/
└── src/                 React + Vite frontend
```

## Theme

Toggle dark/light from the bottom of the sidebar. The toggle flips `data-theme` on `<html>` — the entire app, including WYSIWYG previews, re-resolves to the new palette without a re-render.

## Pointing AI tools at this system

In another repo, point Cursor / Claude / your AI of choice at the exported `design-system.md` and ask it to produce screens. Since the file enumerates every token and component contract, generated code lands aligned with the system on the first try.
