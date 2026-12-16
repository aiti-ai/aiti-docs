---
title: Search Everywhere (aiti-search-everywhere)
icon: 🔎
description: "One search box for Pi Web: commands, sessions and files from a centered palette (Ctrl+P or double Shift), blending IDEA-style range tabs with VS Code-style prefixes"
---

# aiti-search-everywhere

> ❝ **One entry point, the whole workbench searchable.** ❞

The global search palette of pi-web: commands, session messages and workspace files in one centered dialog, where IDEA-style range tabs and VS Code-style prefix operators are **one state** (clicking a tab and typing a prefix do the same thing).

## Opening it

- **`Ctrl+P` (`⌘P`)**: the manifest declares the default chord for `ext.aiti-search-everywhere.open`, dispatched by the host shortcut registry — rebindable in aiti-hotkeys.
- **Double `Shift`**: the keybinding grammar has no modifier-only stroke, so the gesture is detected by the bundle itself (two bare Shift presses within 400ms, excluding auto-repeat, IME composition and other modifiers); the `doubleShift.enabled` feature turns it off.
- **Blank-area double-click / double-tap (2026-12)**: double-clicking (mouse) or double-tapping (touch/pen) the blank message area or the empty composer also opens it. The mouse uses a 500ms window (matching OS double-click habits), touch/pen 350ms with a 32px distance check; taps on messages, links, buttons and filled inputs never trigger; the listener is read-only (no preventDefault), so scrolling and selection are unaffected.
- The same action is reachable from the App Center command catalog.

## Ranges and prefixes

| Chip | Prefix | Meaning |
|---|---|---|
| All | — | Every source as groups (5 results per group) |
| Commands | `>` | App Center command catalog |
| Sessions | `s ` | Full-text session messages (with the space, so a session titled "search" is not read as a range) |
| Files | `/` | File index of the active workspace |

`Tab` / `Shift+Tab` cycle the ranges and clicking a chip writes the same prefix; once a range is chosen the per-group cap grows to 20. `?` shows the key help.

## Built-in sources

- **Commands**: consumes the `aiti-app-center.commands` service — the same catalog as the App Center and the composer command hints.
- **Sessions**: full-text search over `/api/sessions/search` (side-relation child sessions filtered out); hits carry the message location and Enter reveals it.
- **Files**: `/api/file-index` fuzzy-matches the active session workspace; files open in the file viewer, directories in the folder browser.

## The provider service (extensible)

Built-in and third-party sources use **one public registry**, exposed as the client service `aiti-search-everywhere.providers`:

```ts
interface SearchProvider {
  id: string;
  label: string;
  prefix?: string;      // range id (`>`, `/`, `s `…); absent = only listed in "everything"
  priority?: number;    // group order, higher first
  search(ctx: { query: string; signal: AbortSignal; limit: number; cwd?: string; sessionId?: string }): Promise<SearchResult[]> | SearchResult[];
  openRecent?(target: unknown): void | Promise<void>;  // absent = kept out of recents
}
```

`register(provider)` returns a disposer, and `list()` / `subscribe(cb)` feed the palette; any extension can add a source without touching this bundle.

## Recently opened

With an empty query the palette shows the last opened results (`localStorage` key `aiti-search-everywhere:recent`, at most 8, deduplicated by provider+id, newest first). Only providers implementing `openRecent` can appear; stale targets are dropped silently.

## Search behaviour

Each keystroke gets one `AbortController` (200ms debounce) that cancels the previous round; sources are isolated with `Promise.allSettled` and stale responses are rejected by generation, so a slow provider never overwrites newer results.

## Keyboard

`↑↓` select · `Enter` open · `Tab`/`Shift+Tab` range · `?` help · `Esc` close.

It depends on the host session service (`pi-web.session` for the active workspace) and the App Center command catalog; when either is absent the matching source is simply empty and the palette still works.
