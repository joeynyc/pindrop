<div align="center">
  <img src="public/favicon.svg" alt="PinDrop logo" width="56" height="56" />
  <h1>PinDrop</h1>
  <p>
    <strong>An infinite canvas for sticky notes.</strong><br />
    Drop an idea anywhere — then drag, stack, and shape it into something real.
  </p>
  <p>
    React 19 · TypeScript · Tailwind v4 · offline-first PWA · no account, no server
  </p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png" />
    <img src="docs/screenshot-light.png" alt="A PinDrop board with notes and a stack" width="800" />
  </picture>
</div>

## Features

- **Infinite canvas** — pan, zoom, dot grid, fit-to-content
- **Rich text** — floating format toolbar, checklists, highlights, inline code
- **Stacks** — group related notes, drag in and out with live drop targets
- **Command palette** — `⌘K` to find any note or run any action
- **Undo everything** — 50-step history, one-click Undo on every delete
- **Four themes** — Paper, Parchment, Ink, and Mist
- **Yours** — installable PWA, works offline, data lives in your browser, exports to JSON

## Quick start

```bash
npm install
npm run dev      # → http://localhost:5173
```

```bash
npm test         # unit (Vitest) + e2e (Playwright)
npm run build    # production build in dist/
```

## Keyboard

| Key | Action |
| --- | --- |
| `N` | New note |
| `⌘K` | Command palette |
| `⌘Z` / `⌘⇧Z` | Undo / redo |
| `⌘D` | Duplicate note |
| `Space` + drag | Pan canvas |
| `⌘` + scroll | Zoom |

## Built with

[React 19](https://react.dev) · [Vite](https://vite.dev) · [Tailwind CSS v4](https://tailwindcss.com) · [Zustand](https://zustand.docs.pmnd.rs) + [zundo](https://github.com/charkour/zundo) · [Tiptap](https://tiptap.dev) · [Framer Motion](https://motion.dev) · [cmdk](https://cmdk.paco.me)
