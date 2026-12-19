---
title: Search Everywhere (aiti-search-everywhere)
icon: 🔎
description: "One search box for Pi Web: commands, sessions and files from a centered palette (Ctrl+P or double Shift), blending IDEA-style range tabs with VS Code-style prefixes"
---

# aiti-search-everywhere

> ❝ **One entry point, the whole workbench searchable.** ❞

![Search Everywhere panel (real UI)](/images/en/extensions/aiti-search-everywhere.png)


The global search palette of pi-web: commands, session messages, workspace files, documents, work items and **your own prompts** in one centered dialog, where IDEA-style range tabs and VS Code-style prefix operators are **one state** (clicking a tab and typing a prefix do the same thing).

## Opening it

- **`Ctrl+P` (`⌘P`)**: the manifest declares the default chord for `ext.aiti-search-everywhere.open`, dispatched by the host shortcut registry — rebindable in aiti-hotkeys.
- **`Ctrl+Shift+H`**: opens the Prompt history range (`ext.aiti-search-everywhere.openPromptHistory`, also rebindable); the history icon in the composer affix (empty input) is the same entry (with content that spot is the × clear button — the two are mutually exclusive).
- **Double `Shift`**: the keybinding grammar has no modifier-only stroke, so the gesture is detected by the bundle itself (two bare Shift presses within 400ms, excluding auto-repeat, IME composition and other modifiers); the `doubleShift.enabled` feature turns it off.
- **Blank-area double-click / double-tap (2026-12)**: double-clicking (mouse) or double-tapping (touch/pen) the blank message area or the empty composer also opens it. The mouse uses a 500ms window (matching OS double-click habits), touch/pen 350ms with a 32px distance check; taps on messages, links, buttons and filled inputs never trigger; the listener is read-only (no preventDefault), so scrolling and selection are unaffected.
- The same action is reachable from the App Center command catalog.

## Ranges and prefixes

| Chip | Prefix | Meaning |
|---|---|---|
| All | — | Every source as groups (5 results per group) |
| Commands | `>` | App Center command catalog |
| Sessions | `s ` | Full-text session messages (with the space, so a session titled "search" is not read as a range) |
| Prompts | `p ` | Your own messages; switch Current session / All sessions (unarchived) / Archived below the input, with a checked Favorites box merging the aiti-prompts library |
| Files | `/` | File index of the active workspace |

`Tab` / `Shift+Tab` cycle the ranges and clicking a chip writes the same prefix; once a range is chosen the per-group cap grows to 20 (500 for prompts). `?` shows the key help, and the bottom shortcut sheet reads **live chords** from the host `pi-web.keybindings` service (rebind or disable and it updates immediately), including the double-`Shift` gesture. The Favorites checkbox (on by default) merges the prompts saved in aiti-prompts into the results; uncheck it to see session history only.

## Built-in sources

- **Commands**: consumes the `aiti-app-center.commands` service — the same catalog as the App Center and the composer command hints.
- **Sessions**: full-text search over `/api/sessions/search` (side-relation child sessions filtered out); hits carry the message location and Enter reveals it.
- **Files**: `/api/file-index` fuzzy-matches the active session workspace; files open in the file viewer, directories in the folder browser.
- **Prompts**: the current session goes through the extension server's `core.readSession` (full history, newest first, no `tail` cap); all / archived sessions query the session-manager FTS5 index read-only (`PI_SM_INDEX_DB` first; opened read-only, never written or locked), filtered by `role='user'` and archive state. A missing index shows a hint and the current session still works.

## The provider service (extensible)

Built-in and third-party sources use **one public registry**, exposed as the client service `aiti-search-everywhere.providers`:

```ts
interface SearchProvider {
  id: string;
  label: string;
  prefix?: string;      // range id (`>`, `/`, `s `…); absent = only listed in "everything"
  priority?: number;    // group order, higher first
  search(ctx: { query: string; signal: AbortSignal; limit: number; cwd?: string; sessionId?: string; scope?: "current" | "all" | "archived" }): Promise<SearchResult[]> | SearchResult[];
  openRecent?(target: unknown): void | Promise<void>;  // absent = kept out of recents
}
// SearchResult also supports insert (Ctrl+2 / Ctrl+I appends to the composer), multiline (two-line title) and hint (read-only row)
```

`register(provider)` returns a disposer, and `list()` / `subscribe(cb)` feed the palette; any extension can add a source without touching this bundle.

## Recently opened

With an empty query the palette shows the last opened results (`localStorage` key `aiti-search-everywhere:recent`, at most 8, deduplicated by provider+id, newest first). Only providers implementing `openRecent` can appear; stale targets are dropped silently.

## Search behaviour

Each keystroke gets one `AbortController` (200ms debounce) that cancels the previous round; sources are isolated with `Promise.allSettled` and stale responses are rejected by generation, so a slow provider never overwrites newer results.

## Keyboard

`↑↓` select (↑ on the first row returns to the input) · `PageUp`/`PageDown` move a page · `Home`/`End` jump to the ends · `Enter` open · `Ctrl+2` / `Ctrl+I` append the selection to the composer (text as-is, files as `@relative/path`; never sends) · `Tab`/`Shift+Tab` range · `?` help · `Esc` close. When the browser owns `Ctrl+2`, `Ctrl+@` and `Alt+2` work too.

It depends on the host session service (`pi-web.session` for the active workspace) and the App Center command catalog; when either is absent the matching source is simply empty and the palette still works.
