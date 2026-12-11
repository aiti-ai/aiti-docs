---
title: Generic KV state (/api/kv)
icon: 🗄️
description: The host's generic key/value state — category + key + small JSON value, optimistic concurrency (ifRev), for light extension/UI state that should follow the user across browsers
keywords: kv, key-value, generic storage, category, ifRev, extension state, cross-browser, /api/kv, search history
tags: [ext-dev, kv, storage, host-api]
---

# Generic KV state (`/api/kv`)

> ❝ Store only the light state you still want to see in another browser — not a database, not a vault, not a file drawer. ❞

The host exposes a generic key/value route, `GET/POST /api/kv`: **one JSON document per category**, each a flat `key → small JSON` map. It lives in the host data directory (`<dataRoot>/pi-web-core/kv/<category>.json`) and **does not depend on any extension being enabled**, which makes it the home for search history, view preferences and recents — light UI state.

## 1. When to use it

| Data | Where |
|---|---|
| Light UI state that should survive a browser/device switch (search history, list prefs, recent choices) | **`/api/kv` (this page)** |
| Explicit user/admin settings (settings, API keys, model choice) | `ctx.configDir` ([extension data & storage](/en/guide/ext-data.md)) |
| Non-regenerable business data (archives, history, statistics, databases) | `ctx.stateDir` |
| Regenerable indexes/thumbnails/venvs/downloads | `ctx.cacheDir` |
| State tied to one session (current tab, unread markers…) | Session UI state / the extension's own session store |
| Secrets, tokens, passwords | **Never here** — use the secret vault extension |

Red lines:

- **No secrets/credentials.** The KV is a state store, not a security boundary, and it does not encrypt.
- **No large objects**: 16 KiB per value and 256 KiB per category are hard caps; big files belong to the file APIs or `stateDir`.
- Values must be JSON-serializable; the schema is the client's own concern (see §6).
- **There is no ACL between extensions on the same machine**: a category is a namespace, not an isolation boundary. Name it with a stable feature namespace, `"<domain>.<purpose>"` (the domain is usually an extension id, or a feature domain such as `folder.` / `session.`), and never write another extension's category.

## 2. Storage and isolation

- File: `<dataRoot>/pi-web-core/kv/<category>.json` (mode 0600)
- `dataRoot` resolution: `PI_WEB_DATA_DIR` > (prod) `~/.pi/web/data` / (dev) `~/.pi/web-dev/data`; see [environment variables](/en/guide/env-vars.md)
- **Dev/prod isolation follows the data root**: separate by default; two instances that explicitly share a `PI_WEB_DATA_DIR` share the state.
- Internal file shape (clients only consume `rev` / `values`):

```json
{
  "version": 1,
  "rev": 7,
  "values": {
    "global": ["reconcile"],
    "project:/abs/root": ["reconcile", "kvtest"]
  }
}
```

- Writes are **atomic replacements** (tmp + rename), serialized per category and locked across processes; `rev` only increments when a value really changes.
- A corrupt/unreadable file reads as empty and is moved to `<file>.corrupt-<ts>` before the next write — never silently overwritten.

## 3. HTTP API

### GET — read a whole category

```http
GET /api/kv?category=folder.search-history
→ 200 { "ok": true, "category": "folder.search-history", "rev": 7, "values": { ... } }
```

- Missing category = `rev: 0, values: {}` (the file is not created)
- There is **no per-key read**; the category size caps exist so one GET stays small.

### POST — write (batched ops + expected revision)

```http
POST /api/kv
Content-Type: application/json

{
  "category": "folder.search-history",
  "ifRev": 7,
  "ops": [
    { "op": "set", "key": "global", "value": ["foo"] },
    { "op": "delete", "key": "project:/abs/root" }
  ]
}
→ 200 { "ok": true, "category": "...", "rev": 8, "values": { ... } }
```

- All ops of one request land in **one revision**, atomically.
- `ifRev` is optional (unconditional write); with it, the server writes only when the current `rev === ifRev`:

```http
→ 409 { "ok": false, "reason": "rev", "error": "...", "category": "...", "rev": 9, "values": { ... } }
```

On 409 the client merges its change into the returned snapshot and retries with the new rev instead of rewriting the whole category.

### POST — clear a category

```http
POST /api/kv { "category": "folder.search-history", "clear": true }
→ 200 { "ok": true, "rev": 10, "values": {} }
```

`clear` drops every key of that category (the file and its revision continuity stay).

## 4. Limits and errors

| Item | Limit |
|---|---|
| category | `[a-z0-9][a-z0-9._-]{0,63}` (it is the file name, so traversal is impossible by construction) |
| key | 1–256 characters; `__proto__` / `constructor` / `prototype` and control characters are refused |
| value | ≤ 16 KiB (JSON, UTF-8) |
| category | ≤ 512 keys, ≤ 256 KiB file |
| one request | ≤ 64 ops, body ≤ 1 MiB |

| Status | Meaning | Client policy |
|---|---|---|
| 400 | invalid category/key/body/op | coding error, fix it |
| 403 | non-same-origin request (security gate) | do not retry |
| 409 | stale `ifRev` | merge with the returned `rev`/`values`, retry once |
| 413 | value/category/request too large | prune data or split the category |
| 415 | missing `Content-Type: application/json` | fix the request |
| 503 | another process holds the category lock | retry later (short backoff) |

## 5. Recommended client pattern

Rule of thumb: **write locally first, sync in the background, degrade on failure.** When the KV is unavailable (older host without the route, network failure) the feature must keep working.

```js
import { apiUrl } from "./host-shim";

const CATEGORY = "my-ext.ui-prefs";
let rev = null; // server revision; null = not read yet

async function load() {
  const r = await fetch(apiUrl(`/api/kv?category=${encodeURIComponent(CATEGORY)}`), { cache: "no-store" });
  if (!r.ok) return null; // 404/403: host without the route → use the local cache
  const snapshot = await r.json();
  rev = snapshot.rev;
  return snapshot.values;
}

async function save(ops, merge) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await fetch(apiUrl("/api/kv"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category: CATEGORY, ifRev: rev ?? 0, ops }),
    });
    const data = await r.json().catch(() => null);
    if (r.ok) { rev = data.rev; return data.values; }
    if (r.status === 409 && data) {
      rev = data.rev;
      ops = merge(ops, data.values); // fold the server's newer values in, then retry
      continue;
    }
    return null; // 413/503/network: keep the local state, sync next time
  }
  return null;
}
```

- **`ifRev: rev ?? 0`**: before the first read, expect "not present"; if the server already has data you get a 409 + snapshot and take the merge path instead of blindly overwriting.
- **Local stays the instant source**: write `localStorage` or in-memory state first so the UI updates immediately; GET/POST run in the background.
- **Keep a dirty flag on a failed write**: GET and merge on the next open/before the next write, so nothing is lost.
- For "append and dedupe" semantics, merge into the full array on the client and `set` it; the KV offers get/set/delete/clear, not business rules.

## 6. Naming and schema

- Use a stable `"<domain>.<purpose>"` for categories: `folder.search-history`, `session.search-history`, `editor.view-prefs`. One purpose per category; do not pack unrelated data into one file. Once shipped, keep the domain stable (the data follows the category).
- Keys are yours (user id, project root, view name…). Put a schema version inside the value:

```json
{ "v": 1, "items": [] }
```

- To evolve, read the old value, migrate, write back; the KV does not understand or migrate your values.
- A category can only be cleared (`clear`) or deleted by hand; there is no "delete category" API (keeping the revision avoids false conflicts on other clients).

Known categories (search histories; the constants live in `@aiti-ai/ext-shared/search-history-categories`):

| category | Used by |
|---|---|
| `folder.search-history` | aiti-folder file/docs/content search (per project + global) |
| `session.search-history` | Session-list searches: sidebar, All Sessions panel, All Sessions toolbar, session pickers |
| `session-viewer` / `session-tags` / `session-workspaces` | Archived-message viewer, tag manager, workspace manager |
| `doc-center.search-history` | Doc center |
| `app-center` / `extman` / `toolbox` / `prompts` / `codehub` / `channels` / `helper` / `proc-tree` / `git-review` / `plan-first` / `model-wizard` / `ai-usage` | The matching extension's search box (independent) |

## 7. Reference implementation

- Host: [`lib/kv-store.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/lib/kv-store.ts), [`app/api/kv/route.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/app/api/kv/route.ts)
- Consumers: the **aiti-folder search history** (category `folder.search-history`, keys `global` + `project:<root>`; `localStorage` stays the instant copy, the server merges by `ifRev`)
  - [`search-history.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/aiti-folder/client/src/search-history.ts) (local model + project/global merge)
  - [`search-history-sync.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/aiti-folder/client/src/search-history-sync.ts) (GET/POST/clear transport + fail-soft)
- Second consumer: the **session-manager session search** (category `session.search-history`, one global list; shared modules `@aiti-ai/ext-shared/search-history` + `search-history-sync`)
  - [`use-search-history.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/session-manager/client/src/sidebar/use-search-history.ts)
- Tests: [`lib/kv-store.test.mjs`](https://github.com/aiti-ai/aiti-ai/blob/main/lib/kv-store.test.mjs), [`app/api/kv/route.test.mjs`](https://github.com/aiti-ai/aiti-ai/blob/main/app/api/kv/route.test.mjs)