---
title: Shared building blocks
icon: 🧩
description: The components to check before writing an extension — the page event bus, host client services, the @aiti-ai/ext-shared modules, deploy scripts, and which of them have docs
keywords: event-bus, shared components, ext-shared, ext-float-dock, ui-dialogs, file-type-icons, git-ops-client, shared modules
tags: [ext-dev, shared, event-bus, services]
---

# Shared building blocks

> ❝ Look for the existing piece first — if the host or the shared layer already has it, do not write a second copy. ❞

This page indexes the building blocks worth checking before writing an extension, and says plainly which have dedicated docs and which only have source. If something is missing, start at [`extensions/_shared/`](https://github.com/aiti-ai/aiti-ai/tree/main/extensions/_shared) (npm identity `@aiti-ai/ext-shared`).

> ℹ️ Some linked pages (the [extension catalog](/extensions/)) are Chinese-only for now; the guides under [Guide](/en/guide/) have English versions.

## 1. Host client services (`pi-web.*`)

Registered by the host, consumed by extensions as **client services** via `ctx.getExtService(key)` (synchronous; a missing provider must degrade):

| Service | Provider | Purpose | Docs |
|---|---|---|---|
| `pi-web.ui` | AppShell | Host navigation/mention callbacks and component factories (`get(name)` / `names()`) | ✅ [Extension services §5.1](/en/guide/ext-services.md) |
| `pi-web.composer` | ChatInput | Composer callbacks: `setInputValue` / `focusComposer` / `queueActions` … | ✅ [Extension services](/en/guide/ext-services.md) |
| `pi-web.session` | AppShell | Current session handle, switching, `refreshBackendUsage()` | ✅ [Extension services](/en/guide/ext-services.md) |

## 2. Page event bus (aiti-event-bus)

Every page event in pi-web (running / scheduled reminders / model availability / file watches…) goes through the **bus**. Do not build your own EventSource, and do not write the old "full-frame subscription when the bus is absent" fallback — those paths are gone.

| Direction | Entry point |
|---|---|
| Consume | `ctx.getExtService("aiti-event-bus.subscribe-topics")` → `h = topics(handler, ["cmd-x", "sched:*"], onStatus)`, then `await h.ready` before pulling an initial snapshot |
| Publish (low-frequency state frames) | `ctx.services.get("aiti-event-bus.publish").publish("my:evt", payload)` |
| Publish (high-frequency large frames) | `ctx.services.get("aiti-event-bus.publish-local").publish("cmd-x", payload)` |

- Full contract (topic whitelists, SSE frames, heartbeat, STALE_CONN, load priority): [aiti-event-bus page](/extensions/aiti-event-bus.md) (Chinese).
- The host contract also restates the topic consumer rule: [extension object contract](/en/ext-dev/contract.md).

## 3. `@aiti-ai/ext-shared` (shared modules)

The source lives in [`extensions/_shared/`](https://github.com/aiti-ai/aiti-ai/tree/main/extensions/_shared) and is published under a real npm identity; import it by subpath:

```ts
import { uiConfirm } from "@aiti-ai/ext-shared/ui-dialogs";
import { DockBody, present } from "@aiti-ai/ext-shared/ext-float-dock";
```

Two rules learned the hard way:

- **Importing a new export on the server → bump the extension's `@aiti-ai/ext-shared` floor** in package.json: `server/index.ts` is resolved at runtime by jiti from the shared root, so an old floor installs an old copy.
- **Client-only / host-side use** is inlined at build time (vite alias to `extensions/_shared/`); no floor bump needed.
- A few modules are **copied per deployment unit** (`ext-model-state.ts`, `cursor-cli-store.ts`): after changing the shared source, sync every extension copy.
- Session backend capability keys and gates: [Agent capability matrix](/en/ext-dev/agent-capabilities.md) (`@aiti-ai/ext-shared/agent-capabilities` is plain data, with no type enforcement).

### 3.1 Common UI / client modules

| Module (subpath) | What it provides | Docs |
|---|---|---|
| `ext-float-dock` | Dock/floating state machine (`present` / `usePresent` / `DockBody` / `sidebarZoneOf` / collapse sync `initDockCollapseSync`); shared by the left DockStack, right dock tabs and floating panels | 📄 Attribute contract in [aiti-float](/extensions/aiti-float.md); module API in source |
| `file-type-icons` | File-type icons (`FileTypeIcon` / `fileTypeIconDecl`, icon library `icons/*.svg`) | 🧩 source |
| `file-name` | Middle ellipsis for file names (`middleEllipsisName` / `middleEllipsisNameToFit` / `middleEllipsisPathToFit`) | 🧩 source |
| `ui-dialogs` | In-page confirm/input/choice (`uiConfirm` / `uiPrompt` / `uiAlert` / `uiChoice`) — **never** `window.confirm/alert/prompt` | 🧩 source |
| `open-viewer-window` | Standalone viewer window (`openViewerWindow` + postMessage handshake) | 🧩 source |
| `new-session-cwd` | New session with @-text (`openNewSessionWithExtSvc`), cwd resolution/exclusions | 📄 see [extension services](/en/guide/ext-services.md); source |
| `directory-picker` | Shared directory picker component (`DirectoryPicker`) | 🧩 source |
| `ext-lazy` | Lazy-extension dynamic views (`LazyMount` / `lazyExtView`) | 📄 concept in [lazy loading](/en/guide/ext-lazy-loading.md); source |
| `dialog-corner-group` | Dialog corner button cluster (🤖 / 🔧 / ⛶ / ⇱ left of ✕) | 🧩 source |
| `git-ops-client/*` | Shared git menu / branch panel / graph view / commit card | 📄 see [session-manager](/extensions/session-manager.md), [extension services](/en/guide/ext-services.md); source |
| `path-crumbs` / `menu-row` / `clipboard` / `dedupe-fetch` / `overlay-back-client` / `popup-anchor` | Breadcrumbs, menu rows, clipboard, request dedupe, small-screen back stack, popup anchoring | 🧩 source |
| `search-history` / `search-history-sync` / `use-search-history` / `search-history-ui` / `search-history-categories` | The search-history kit: instant local copy + host `/api/kv` sync (`ifRev` merge), per-project/global lists, Up/Down walk, clock/list/field components, category registry | 📄 [generic KV](/en/ext-dev/kv.md); API in source |

### 3.2 Server / deployment modules

| Module (subpath) | What it provides | Docs |
|---|---|---|
| `paths` | Directory resolution (agentDir / webRoot / dataRoot / dev suffix — the single resolver) | 📄 [extension data & storage](/en/guide/ext-data.md), [env vars](/en/guide/env-vars.md); source |
| `pty-bun` | PTY under Bun (`Bun.Terminal`; node-pty cannot read data under Bun) | 🧩 source |
| `deploy-commit` / `deploy-target` / `dev-pack` | Deploy commits, target-tree resolution (`--dev`/`--prod`), dev-pack materialization | 📄 [deployment & hot reload](/en/ext-dev/deploy.md); source |
| `reload-instances` / `reconcile-deps` | Dev/prod hot reload, shared-dependency reconcile notification | 📄 [deployment & hot reload](/en/ext-dev/deploy.md); source |
| `check-client` / `copy-client-bundle` | Client-source residue check (a `.ts` in a bundle fails at runtime), build-output copy | 📄 [deployment & hot reload](/en/ext-dev/deploy.md); source |
| `sync-dir` / `sync-ext-icons` / `ext-protocol` / `ext-display-names` | Directory sync, icon sync, protocol version, display names | 📄 [ext metadata spec](/extensions/spec.md); source |
| `ext-model-state` / `cursor-cli-store` | External-agent temp model state / Cursor CLI session store (**copied into extensions, not imported**) | 🧩 source (cursor: [aiti-cursor-agent](/extensions/aiti-cursor-agent.md)) |
| `exec-async` / `esbuild-bin` / `backend-queue` / `task-list` / `soffice-locate` / `session-recycle` / `agent-*` / `permission-policy` / `ignore-semantics` | Child processes, esbuild, backend queue, task table, LibreOffice detection, session recycling, external-agent launch/permissions/ignore rules | 🧩 source |

> Legend: ✅ dedicated section · 📄 described in an extension page/guide (API details in source) · 🧩 source only.

## 4. Documentation coverage (summary)

- **Event bus**: complete extension page (mechanism, topic subscriptions, publishing, load priority, STALE_CONN) with full consumer/publisher patterns.
- **Host client services** (`pi-web.ui` / `composer` / `session`): service table and consumption patterns in `ext-services.md`.
- **Shared modules**: only `ext-float-dock` attribute contracts, `paths` directory semantics and the deploy-script family have guide-level docs; the rest (`file-type-icons`, `file-name`, `ui-dialogs`, `open-viewer-window`, `dialog-corner-group`, `git-ops-client`, …) are **source only** — this page is their index.
- **Generic KV**: its own page → [Generic KV state (`/api/kv`)](/en/ext-dev/kv.md).

If a module deserves its own page (or this index misses one), send a PR adding it under `extensions/_shared/`.