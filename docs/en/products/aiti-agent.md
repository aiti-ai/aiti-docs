---
title: aiti-agent
icon: 🤖
description: Self-hosted personal AI development workbench (built on pi-web), the primary web workbench
tags: [product, aiti-agent, pi-web]
---

# aiti-agent — the Main Web Workbench

> **In one sentence**: a self-hosted personal AI development workbench powered by **pi** — the browser as the primary operating surface (same-source compatible with pi: pi CLI / pi IDE extensions operate the same set of sessions), one-command `docker run` startup, `just get` to install tools.
> **Backstory**: built on top of the open-source project pi-web; the deeper it was used and the more it was modified, the more it grew into its own release line (see [Project Origin](/en/guide/origin.md)).

![The app center: every extension app at a glance](/images/en/products/app-center.png)

## 1. Positioning

| Dimension | Conclusion |
|---|---|
| What to build | Our own AI development workbench (not "yet another pi-web", but "use pi to build our own tools") |
| Foundation | agegr/pi-web is the upstream baseline; this project's own layers (service-tunnels, queue crash recovery, ...) are built on top |
| Engine | pi (earendil-works/pi, daily releases, versions managed by mise) |
| Differentiation | Shared pi JSONL sessions + real workspaces + service tunnels + visualized remote debugging (no one else has all five) |
| Form | Single Docker container (core/full) → browser + mobile |
| North star | Daily usable by ourselves → 10+ active external users → 5+ external contributors |

## 2. Five Capability Layers

```
UI layer: unified interface for sessions/services/terminal/desktop/debugging
Debug visualization layer: CDP(Chrome) · VNC(desktop) · ttyd(terminal)   ← planned
Exposure layer: service-tunnels (HTTP vhost + TCP tunnel + TOTP)        ← existing
Execution layer: pi agent (in-process SDK) + real workspace/Docker      ← existing + planned
Data layer: shared pi JSONL + queue persistence + worktree              ← existing
```

## 3. Core Capability List

| Capability | Status | Notes |
|---|---|---|
| service-tunnels (tunnels + TOTP auth) | ✅ unique in the ecosystem | HTTP vhost + TCP tunnels, exposing 30142/6080/7681/9222/5900 with zero changes |
| AI secret masking (pi-secret-mask, auto-provisioned) | ✅ unique in the ecosystem | keys pasted into prompts become placeholders before the model sees them and are restored for tool execution — **Paste-safe by default.** |
| queue persistence / crash recovery | ✅ unique in the ecosystem | task queues survive restarts |
| worktree grouping / i18n framework | ✅ ahead | sessions grouped by workspace |
| Built-in terminal (ttyd / node-pty) | 📋 M1 | remote server-side Terminal execution |
| One-command Docker (core/full) | ✅ published | `docker run -d -p 30142:30142 aitiai/pi-web:core` (GUI / voice / tunnels → `:full`) |
| Chrome CDP remote debugging | 📋 M2 | 9222 exposure + DevTools + cdp tools |
| CLI bridging (Claude Code / Codex / OpenCode) | 📋 M2.5 | bridge any AI CLI session into the Web |
| noVNC desktop visualization | 📋 M3 | view/operate any GUI remotely |
| `just get` tool marketplace | 📋 starts M1 | just + mise + apt layered installs |
| PWA / mobile / multi-host SSH | 📋 M4 | long term |

## 4. Relationship with pi / pi-web

- **pi = the engine**: accept daily-release dependencies, versions managed by mise; abstraction possible long term (revisit at M4, omp dual-engine as fallback).
- **pi-web = the starting point**: built on top of its open-source code, with an independent product identity (independent brand aiti, independent domain, independent npm scope). The full story is in [Project Origin](/en/guide/origin.md).

## 5. Relationship with the Ecosystem

| Project | Stars | Positioning | Us |
|---|---|---|---|
| agegr/pi-web (upstream) | 3.7k | the original | we build on top of it and evolve in our own way |
| jmfederico | 474 | service-oriented rewrite | features may be borrowed, code cannot be merged (fork:false, different stack) |
| PiClaw | 814 | Docker full stack | compete on positioning, not feature count: shared JSONL sessions + real workspace + tunnels |
| omp (Oh My Pi) | 22.5k | Rust core | dual-engine long-term option (evaluate SDK compatibility at M4) |

## 6. Getting Started

npm package **`@aiti-ai/pi-web`** (ships 63+ bundled extensions); for all install options see the [Install Guide](/en/guide/install.md):

:::: tabs#install-short

@tab npm

```bash
npm install -g @aiti-ai/pi-web@latest && pi-web
```

@tab npx

```bash
npx @aiti-ai/pi-web@latest        # no install needed, runs directly
```

@tab macOS / Linux

```bash
curl -fsSL https://aiti.pw/install.sh | sh
```

@tab Windows

```powershell
irm https://aiti.pw/install.ps1 | iex
```

@tab Source

For development: clone the repository and run it with one command — extensions load in place and edits take effect without a deploy.

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# Or: git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee mirror)
cd aiti-ai
npm run local            # dev mode (http://127.0.0.1:30141)
npm run local -- --prod  # compiled mode (next build + next start)
```

See [Local development and one-command start](/en/guide/local-dev.md).

::::

```bash
# Open in the browser (aiti.pw is the website/docs site; the workbench entry is the local port)
open http://localhost:30141
```

Docker one-command (image tags are core / full only, no lite):

```bash
docker run -d --name aiti --init -p 30142:30142 -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent -v ~/workspace:/workspace aitiai/pi-web:core   # published on Docker Hub + mirrored to the public Aliyun ACR (registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web; GUI / voice / tunnels → :full)
# open http://localhost:30142
```

> Full plan: [Roadmap · aiti-agent](/en/roadmaps/aiti-agent.md) and the [Master Plan](/en/roadmaps/master-plan.md).
