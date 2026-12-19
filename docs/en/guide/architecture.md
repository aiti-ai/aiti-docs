---
title: Architecture
icon: 🏗️
description: aiti layered architecture, injection chain, bridge chain, end-to-end data flow
tags: [guide, architecture]
---

# Architecture

![Session hosting: work keeps running across a service restart](/images/en/guide/architecture.png)

## 1. Layered Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ L4 Entry       aiti-agent (Web) · IDE plugins · Chrome extension │
├─────────────────────────────────────────────────────────────┤
│ L3 Agent       any AI agent (MCP client)                       │
├─────────────────────────────────────────────────────────────┤
│ L2 Bridge      aiti-bridge（MCP built-in）         │
├─────────────────────────────────────────────────────────────┤
│ L1 Injection   aiti-devtools + vite/webpack/nuxt plugins         │
└─────────────────────────────────────────────────────────────┘
```

> Only three npm plugin packages exist: `@aiti-ai/aiti-devtools-vite` (with the `/astro` sub-export), `@aiti-ai/aiti-devtools-webpack`, and `@aiti-ai/aiti-devtools-nuxt`; Vue/SvelteKit projects reuse the Vite plugin, while Next/Express wire the core manually.

| Layer | Key components | Responsibility |
|---|---|---|
| L1 Injection | `inject.js` / `aiti-devtools` client / Inspector UI / CDP command set | Provides executable, collectable, interactive debugging capability inside the page |
| L2 Bridge | bridge service / MCP server / SSE / pageId sessions | Wraps page capabilities into MCP tools callable by AI, and routes sessions |
| L3 Agent | Any MCP client | Consumes `page_*` / `user_*` tools to complete AI reasoning |
| L4 Entry | aiti-agent / IDE plugins | User-facing surface and injection orchestration |

## 2. Injection Chain (Local inject)

```
Build plugin (vite/webpack/nuxt/...) or IDE plugin proxy or Chrome extension
        │ inject (prepend / transformResponse, same semantics)
        ▼
createDbgLauncher → exposed as window.__dbg
        │
        ├── host self-injection (__DBG_POST__ callback, source='self')
        ├── same-origin iframe injection (injectAllIframes + MutationObserver fallback)
        └── cross-origin iframes skipped (enumerable but not directly executable)
        │
        ▼
Message envelope: { __dbg:1, type:'dbg_*', payload, requestId, _f:frameId }
```

- Host → iframe: `postMessage({__dbg:1, _f:frameId, ...}, '*')`
- iframe → host: `parent.postMessage`; the host identifies the source by `e.source`
- Async commands: `execInPage(cmd, args, frameId)` → `requestId` enters pending → result resolves via `dbg_exec_result{requestId,...}`

## 3. Bridge Chain (MCP ⇄ Page)

```
AI (MCP client)
  │ JSON-RPC (stdio / HTTP stateless / Streamable HTTP)
  ▼
bridge: /mcp (legacy /mcp/mcp form still supported) ── tools/list · tools/call(page_exec/page_snapshot/user_*/aiti_inbox)
  │ SSE delivers exec; the page client (connected via window.BridgeClient.connect, long-lived EventSource) receives it
  ▼
exec frame forwarded into the page: postMessage({__dbg:1, type:'dbg_exec', _f:frameId})
  ▼
Host handleAiCommand → dangerous-command confirmation → execInPage routed to frameId
  │ dbg_exec_result → POST /bridge/result {pageId, requestId, ok, result}
  ▼
bridge resolves global pendingRequests → MCP response back to AI
```

- **Streamable HTTP** (2026-08): `GET /mcp` persistent stream + `Mcp-Session-Id` (the legacy `/mcp/mcp` form still supported) — the server can proactively write messages (sampling requests / progress); modern clients like pi probe it with priority automatically (see [MCP Server](/en/guide/mcp/server.md) for details).
- **Main message channel `aiti_inbox`** (2026-08): human messages / async answers / page events enter the outbox queue, and the agent calls the tool to take them away (100% available to any agent; sampling push is supported only by pi and a few others, see [Integrating AI agents](/en/guide/mcp/ai-agents.md)).
- **Human-side UI cockpit** (2026-08): onboarding guide + address configuration hub + operations console; when there is no aiUrl the AI window opens by default (see [cockpit](/en/guide/mcp/cockpit.md)).

Event direction: page events (`open_file`, `aiti_element_selected`, `user_*` answers) → bridge broadcast → AI windows (cockpit / IDE AI window) for display and answering.

## 4. Session Model (pageId)

```
pageId = instanceId/frameId
  instanceId: connection identity (pages with ports prefer the port number, e.g. 6513; otherwise random 2 letters + 3 digits, e.g. qx482)
  frameId:    target frame ('host' / 'f0' / 'f1'…)
```

- Page connects to bridge: request an `instanceId` → register each `frameId` → assemble the `pageId`; **the AI only deals with one word: `pageId`**
- Page persists `instanceId` + `secret` to localStorage → **reload reuses the old id, staying connected**
- Bridge-side TTL (default 10 minutes) retains the registry; a new id is generated only on secret mismatch or conflict
- The AI discovers all operable pageIds via `GET /bridge/sessions`

## 5. End-to-End Data Flow (IDE bug-fixing scenario)

```mermaid
sequenceDiagram
    participant U as Developer(IDE)
    participant IDE as IDE AI Window
    participant B as aiti-bridge
    participant P as Page(aiti-devtools)

    U->>IDE: "The home button doesn't respond, help me investigate"
    IDE->>B: MCP page_exec(click button)
    B->>P: SSE exec → aiti-devtools clicks the button
    P-->>B: Collect console errors → /bridge/result
    B-->>IDE: Error message + source location(file:line)
    IDE->>B: MCP user_confirm(should it be fixed?)
    B-->>P: Push to the AI window answer card
    P-->>U: Confirmation card → approve
    U-->>B: {approved:true}
    B-->>IDE: Approved → AI fixes the code
    IDE->>B: MCP open_file(file,line)
    B-->>IDE: IDE API opens the source
```

## 6. aiti-agent-Side Architecture

```
Browser (main operations surface; pi CLI / IDE extensions share sessions via the same agent dir)
  │
  ▼
aiti-agent (Next.js, built on pi-web)
  ├── Session management (shared pi JSONL + queue persistence)
  ├── Extension runtime (registry + 29+ slots (dock-type slots keep being added) + features management + two-stage lazy loading)
  │     ├── ctx.services locator (cross-extension services) · ctx.features (switch funnel) · data tiering (config/state/cache)
  │     ├── Dependency & capability model (dependsOn/provides/takeover + extman three-view arbitration)
  │     └── aiti-event-bus (single home of the page event bus, SSE to all frames)
  ├── service-tunnels (HTTP vhost + TCP tunnels + TOTP)
  ├── Agent hosting (in-process · subprocess · subprocess-detached · external ACP/CLI/attach, see §7)
  ├── Debug visualization (M2: CDP / M3: noVNC / M1: ttyd)
  └── Tool marketplace (just get: mise → apt → npx/pipx)
```

For the extension framework's complete contract (entry fields/slots/features/styles/deployment + common-mistakes list), see [Extension Development Specification](/en/extensions/spec.md), [Extension Data and Storage Specification](/en/guide/ext-data.md), and [Lazy-Loading Contract](/en/guide/ext-lazy-loading.md) (for cross-extension service calls also see [Extension Services and Cross-Extension Call Specification](/en/guide/ext-services.md)).

## 7. Session hosting shapes

Upstream pi-web runs agent sessions inside the service process (SDK in-process execution). This distribution adds a dedicated subprocess, a wrapper process detached from the service, and external agents (ACP / CLI driver / terminal attach) alongside it: same UI, same `~/.pi/agent`. pi sessions switch hosting mode from the composer's agent badge; external agents are picked as the backend when creating a session.

```mermaid
flowchart TB
  B["Browser · Pi Web UI"] -- "HTTP + SSE" --> S["Pi Web host<br/>(Next.js)"]
  S -- "in-process" --> A1["pi session · in-process"]
  S -- "subprocess" --> A2["pi session · subprocess<br/>pi --mode rpc"]
  S -- "subprocess-detached" --> A3["pi session · subprocess-detached<br/>wrapper hosting<br/>systemd-run / Win32"]
  S -- "ACP · CLI · attach" --> A4["external agent<br/>Claude Code · Codex · Cursor …<br/>a pi already running in a terminal"]
  A1 & A2 & A3 & A4 --> UI["All Sessions sidebar<br/>one chat surface · queues"]
  S -. "same files as the CLI" .- D[("~/.pi/agent")]
```

| Shape | Process owner | After a host restart | Notes |
|---|---|---|---|
| **In-process** | the pi-web service process | current run stops (session file kept) | upstream behavior; same SDK, same session file |
| **Subprocess** | a dedicated `pi --mode rpc` process | the child exits with the host | the main path for running pi in the browser, many at once |
| **Subprocess-detached** | a wrapper process (systemd-run / Win32 pipe endpoint) | reattaches to the same session, agent keeps running | wrapper reaps idle sessions |
| **External agent** | that backend's own CLI / ACP process | decided by the capability the backend declares | 25 ACP agents · dedicated CLI drivers · terminal pi attach |

Host side implementation: `lib/agent-starter/` (direct / wrapper / registry / runner). For the usage surface see [Features at a Glance · Signature one / four](/en/guide/features.md).

> Related: [Product Matrix](/en/products/README.md) · [MCP Bridge · Sessions](/en/guide/mcp/session.md) · [Developer Tools · Injection Principles](/en/devtools/inject.md)
