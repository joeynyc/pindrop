# PinDrop — think out loud

An infinite canvas for sticky notes. Drop an idea anywhere — then drag, stack,
and shape it into something real. Fast, offline-first, no account needed.

## Design — "Paper & Ink"

A warm, tactile, editorial design system:

- **Typography**: Inter Variable for UI, Instrument Serif for the brand and
  empty-state display type
- **Floating chrome**: frosted-glass brand pill, search/theme cluster, and a
  bottom action dock — the canvas runs edge to edge
- **Four moods**: Paper (light), Parchment (sepia), Ink (dark), Mist (minimal
  monochrome) — all token-driven via CSS custom properties
- **Notes as paper**: a refined 8-color palette (Butter, Peach, Blush, Lilac,
  Sky, Sage, Mint, Stone), soft top-light gradient, layered shadows,
  hover-revealed actions
- **Micro-interactions**: spring pop on create, tilt-and-lift while dragging,
  accent glow on stack drop targets, undo-from-toast on every delete
- **Editor**: dark floating format pill (bold/italic/strike/highlight/code/
  checklist) that hovers above the note

## Tech Stack

- **Framework**: React 19 + Vite 8 + TypeScript 6
- **Styling**: Tailwind CSS v4 + design tokens in `src/index.css`
- **Icons**: lucide-react · **Fonts**: @fontsource (self-hosted, offline-safe)
- **State**: Zustand 5 + zundo (undo/redo with throttled, selection-free history)
- **Rich Text**: Tiptap 3 (StarterKit, Highlight, TaskList, TaskItem, Placeholder)
- **Animations**: Framer Motion 12 · **Notifications**: Sonner 2
- **Search**: cmdk command palette
- **PWA**: vite-plugin-pwa with Workbox (fonts precached)
- **Testing**: Vitest (unit) + Playwright (e2e)
- **Deployment**: Vercel + GitHub Actions CI

## Architecture

```
src/
├── components/     # Board, NoteCard, StackContainer, TopBar, Dock,
│                   # SearchPalette, EmptyState, RichEditor, pickers
├── hooks/          # drag, resize, canvas transform, keyboard, undo
├── store/          # Zustand store with temporal + persist middleware
├── types/          # Types, note palette, defaults
└── test/           # Unit tests
```

## Features

- **Rich text notes**: floating format toolbar, checklists, highlights, code
- **Infinite canvas**: pan (Space+drag, middle-click, scroll) and zoom
  (Ctrl+wheel), dot grid, fit-to-content
- **Stacks**: group notes, drag in/out with live drop highlighting, drops
  center under the cursor and clamp to bounds
- **Undo/redo**: 50-entry history; typing and drags are grouped, selection
  never pollutes history; every delete offers Undo in the toast
- **Command palette**: ⌘K for notes, stacks, and actions
- **Pin/lock**: pin to prevent moving, lock to prevent editing
- **Persistence**: localStorage with versioned schema and migrations; JSON export
- **PWA**: full offline support, self-hosted fonts

## Keyboard

| Key | Action |
| --- | --- |
| `N` | New note |
| `⌘K` | Command palette |
| `⌘Z` / `⌘⇧Z` | Undo / redo |
| `⌘D` | Duplicate selected note |
| `Delete` | Delete selected note |
| Arrows (+`⇧`) | Nudge selected note (×10) |
| `Space`+drag | Pan canvas |

## Commands

```bash
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Production build
npm run preview      # Preview production build
npm run typecheck    # TypeScript type checking
npm run lint         # ESLint
npm run test:unit    # Vitest unit tests
npm run test:e2e     # Playwright e2e tests
npm run test         # Run both
```

## Deployment

Vercel: import the repo, framework preset **Vite**, deploy. Any static host
works — `npm run build`, then serve `dist/`.

## Original Project

[pindrop-classic](https://github.com/joeynyc/pindrop-classic) — vanilla JS,
47KB single file, no build step.
