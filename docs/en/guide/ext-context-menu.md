---
title: Context Menu Contract
icon: 🖱️
description: "Wiring extensions into pi-web's unified context menu: the host `pi-web.contextmenu` service, the ext-shared helper, and appending to / taking over the enrich event"
tags: [guide, ext, context-menu, right-click, extension]
---

# Context Menu Contract

> ❝ A right-click is just a different anchor: item definitions are the same as the `⋯` menu. ❞

pi-web's context menu is host infrastructure (rendering, positioning, keyboard handling, focus return, and the mobile bottom sheet are all the host's job). Extensions have two ways to plug in:

- **Mount a context menu on your own element**: `attachContextMenu` (`@aiti-ai/ext-shared/context-menu`).
- **Add items to an existing host surface or take it over entirely**: listen to the `pi-web:contextmenu` enrich event.

## 1. Item Types

```ts
type ExtMenuItem =
  | { type?: "item"; id: string; label: string; danger?: boolean; disabled?: boolean;
      disabledReason?: string; shortcut?: string; onSelect: () => void }
  | { type: "separator"; id: string }
  | { type: "header"; id: string; label: string };
```

- Flat model: no submenus (same as the host's `⋯` menu).
- `disabled` must come with `disabledReason` (shown on the right explaining why it is unavailable) — do not just gray it out.
- `shortcut` is a single letter: pressing it while the menu is focused activates the item.
- Item ids are unique within one menu; separators and headers need ids too.

## 2. Mounting a Context Menu on Your Own Element

```ts
import { attachContextMenu } from "@aiti-ai/ext-shared/context-menu";

const uninstall = attachContextMenu(rowElement, (event) => {
  const file = rowElement.getAttribute("data-file");
  if (!file) return null; // don't intercept: keep the browser's default menu
  return {
    ariaLabel: t("File actions"),
    items: [
      { id: "open", label: t("Open"), onSelect: () => open(file) },
      { id: "copy", label: t("Copy path"), onSelect: () => copy(file) },
      { type: "separator", id: "sep" },
      { id: "delete", label: t("Delete"), danger: true, onSelect: () => remove(file) },
    ],
  };
});
// cleanup: uninstall()
```

- Returning `null` means no interception (the browser's default menu is kept as-is); return items and the handler calls `preventDefault`.
- When the host service `pi-web.contextmenu` exists, the host menu is used; on older hosts / standalone pages it automatically falls back to a lightweight bare-DOM menu (positioning reuses `popup-anchor`).
- Obtain the service via `ctx.getExtService("pi-web.contextmenu")`:

```ts
open({ x, y, items, ariaLabel }): void;
openAtElement(element, { items, ariaLabel }): void;
close(): void;
```

## 3. Adding Items to / Taking Over a Host Surface

Before opening its own menu, the host synchronously dispatches `pi-web:contextmenu` (a `CustomEvent` on `document`, `cancelable`):

```ts
interface ContextMenuDetail {
  surface: string;          // "message" | "file-chip" | "file-row" | "session-row" |
                            // "project-group" | "codeblock" | "terminal" | "topbar-item" |
                            // "composer-image" | "composer-file" | "tab" | "extension"
  items: ExtMenuItem[];     // host-assembled items (push / splice allowed)
  subject: HTMLElement | null; // the host element that was right-clicked
  add(items: ExtMenuItem[]): void;  // append after host items
}
```

```ts
import { CONTEXT_MENU_EVENT, collectMenuItems, type ContextMenuEnrichment } from "@aiti-ai/ext-shared/context-menu";

document.addEventListener(CONTEXT_MENU_EVENT, (event) => {
  const detail = (event as CustomEvent<ContextMenuEnrichment>).detail;
  // only care about file chips; bail out if subject doesn't match the selector
  if (!collectMenuItems(detail, "file-chip", "[data-file-path]")) return;
  detail.add([
    { id: "my-action", label: t("Open with my extension"), onSelect: () => open(detail.subject) },
  ]);
});
```

- **Append**: call `detail.add([...])` (or mutate `detail.items` directly); the host menu pops as usual with your items after the host's.
- **Take over**: `event.preventDefault()`. The host no longer shows its own menu; the extension renders its own UI (e.g. aiti-editor's "open with"). When taking over, you own positioning / closing / focus return.
- Several extensions may listen on the same surface: whoever calls `preventDefault` first takes over; append-only listeners never interfere with each other.

Session rows (sidebar and All Sessions panel) additionally dispatch `pi-web:session-row-contextmenu` (a `CustomEvent` on `window`, `cancelable`, detail = `{ id, path, cwd, name?, clientX, clientY, refresh }`) before opening their own row menu: a synchronous listener that calls `preventDefault()` takes over that row's context menu; only when nobody claims it does session-manager's row menu open.

## 4. Coexisting with `⋯`

Rule: **one item definition, the right-click only changes the anchor**. Extract item assembly into a pure function and have both the `⋯` button and the context menu call it — never maintain two copies of the business logic (that is how the host's own surfaces do it).

## 5. Mobile and Keyboard

- A 500ms touch long-press is equivalent to a right-click; moving more than 8px, scrolling, or releasing cancels it, and the following click is swallowed once after it fires.
- Long-press is not triggered in text inputs, `contenteditable`, or when a text selection exists (protecting the system selection / magnifier).
- `Shift+F10` / the menu key: the browser emits a `contextmenu` event at 0,0; the host automatically anchors on the focused element's rect instead.
- The host menu provides `role=menu`, arrow keys, Escape, Tab escape, and focus return on close; extensions only need to supply a correct `ariaLabel`.
