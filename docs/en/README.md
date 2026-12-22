---
home: true
title: Self-Hosted AI Dev Workbench · Enhanced pi-web
description: A self-hosted AI development workbench built on the open-source pi-web — pi / Claude Code / Codex / Qoder agents managed in one panel, 70+ built-in extensions out of the box, AI secret masking (paste-safe by default), multi-key model rotation & aggregation, terminal/VNC/RDP, remote-control AI from IM. One command to install, browser-first.
heroImage: /logo.svg
heroText: Self-hosted AI dev workbench
tagline: "aiti (pronounced /aiti/) — enhanced pi-web: all your agents in one panel, 70+ built-in extensions, one command to install"
keywords: self-hosted, AI workbench, aiti-agent, pi-web, pi web ui, multi-agent, model aggregation, multi-key rotation, IM remote control, terminal, VNC, RDP, AI debugging, page injection, MCP bridge, Claude Code, AI agent
actions:
  - text: Quick install
    link: /en/guide/install.md
    type: primary
  - text: Live demo
    link: https://demo.aiti.pw/
    type: secondary
features:
  - title: aiti-agent · Web workbench
    details: Self-hosted (built on pi-web), one command to install, browser-first; 70+ built-in extensions out of the box, pi CLI / IDE extensions operate the same sessions
    link: /en/products/aiti-agent.md
  - title: Multi-agent, one panel
    icon: 🤖🤖
    details: pi / Claude Code / Codex / Qoder / any ACP agent managed in one panel — history sessions are not fossils, click and they come alive
    link: /en/extensions/session-manager.md
  - title: Model management, end to end
    icon: 🧙
    details: Add wizard (catalog search / paste-URL reverse match) + multi-key sticky rotation + model aggregation + availability probing — say goodbye to model-management anxiety
    link: /en/extensions/aiti-model-wizard.md
  - title: AI secret masking, out of the box
    icon: 🛡️
    details: Keys and tokens pasted into prompts become placeholders before the model sees them and are restored for tool execution — paste-safe by default, pre-installed
    link: /en/guide/install.md
  - title: Extension registry
    icon: 🧩
    details: 90+ extensions browsable by category, auto-discovered by aiti-agent; every feature grows an "AI help point" — one sentence to draft config, AI fills the form, you review and commit
    link: /en/extensions/
  - title: Terminal · VNC · RDP
    icon: 🖥️
    details: Real PTY command terminal; headless virtual display + browser VNC; RDP remote desktop right in the browser — no monitor, still a stage
    link: /en/extensions/aiti-cmd.md
  - title: Remote-control AI from IM
    icon: 💬
    details: DingTalk / Feishu / WeCom plugged into the workbench — away from your desk, one group message and the AI still delivers
    link: /en/extensions/aiti-channels.md
  - title: Page debugging · aiti-devtools
    icon: 🛠️
    details: Bring the AI to the page development front line (Vite / webpack / Nuxt / Astro plugins + MCP bridge + cross-host adapters DSH / OpenClaw / OpenCode)
    link: /en/devtools/

copyright: false
footer: MIT Licensed | Copyright © 2026 aiti-ai
---

<div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px">
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="npm version" src="https://img.shields.io/npm/v/@aiti-ai/pi-web?label=%40aiti-ai%2Fpi-web"></a>
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="npm downloads" src="https://img.shields.io/npm/dm/@aiti-ai/pi-web"></a>
  <a href="https://github.com/aiti-ai/aiti-ai"><img style="display:inline-block" alt="GitHub stars" src="https://img.shields.io/github/stars/aiti-ai/aiti-ai?style=flat&logo=github"></a>
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="license" src="https://img.shields.io/npm/l/@aiti-ai/pi-web"></a>
</div>

![The aiti-agent workbench: sessions and files on the left, the conversation in the middle, the extension toolbar on top](/images/en/home/hero.png)

### One command, browser-first

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest && pi-web
```

On first launch, sign in or fill an API key in the **Models** panel and start chatting — the 70+ built-in extensions are already in place. No global install? `npx @aiti-ai/pi-web@latest` runs it directly. Want to look around first? Online demo (mock data): **[demo.aiti.pw](https://demo.aiti.pw/)**.

## Why aiti?

> [pi-web](https://github.com/agegr/pi-web) is a great web UI for pi. Starting from the **same lineage** (pi CLI / IDE extensions operate the same sessions), aiti grows it into a complete, ready-to-use workbench:

- **All agents in one panel**: pi / Claude Code / Codex / Qoder / any ACP agent, with history that comes back alive on click.
- **70+ built-in extensions**: terminal, VNC, RDP, IM channels, service tunnels, sub-agents, document viewers… one install and it is all there.
- **Model management, end to end**: add wizard + multi-key sticky rotation + aggregation + availability probing (429 detection and recovery prediction).
- **AI secret masking (paste-safe by default)**: keys pasted into prompts become placeholders before the model sees them, restored for tool execution.
- **Page-debug injection**: aiti-devtools brings the AI into Vite / webpack / Nuxt / Astro pages, where the page itself is debuggable and interactive.
- **Config safety net**: diff view, one-click rollback, crash watchdog self-recovery.

> Full form-factor comparison (web / IDE / CLI / desktop) → [Why a Web Workbench](/en/guide/why-aiti-agent.md); item-by-item breakdown → [Features at a Glance](/en/guide/features.md).

## Highlights

| Capability | In one sentence | Extension |
| --- | --- | --- |
| 🤖🤖 **Multi-agent, one panel** | pi / Claude Code / Codex / Qoder / any ACP agent managed in one panel; history comes alive on click | [session-manager](/en/extensions/session-manager.md) |
| 🧙 **Model management** | Add wizard (catalog search / paste-URL reverse match) + multi-key sticky rotation + aggregation + 429 probing | [aiti-model-wizard](/en/extensions/aiti-model-wizard.md) |
| ⌨️ **Composer as control center** | Type "model" to pick one, "compact" to compact context; the cursor returns to the composer afterwards | [aiti-ai-input](/en/extensions/aiti-ai-input.md) |
| 👥 **Sub-agent fleet** | scout / worker / reviewer / oracle in parallel or as a pipeline, tracked in the Fleet panel | [aiti-subagents](/en/extensions/aiti-subagents.md) |
| 🖥️ **Terminal · VNC · RDP** | Real PTY, headless virtual display + browser VNC, RDP right in the browser | [aiti-cmd](/en/extensions/aiti-cmd.md) |
| 💬 **IM remote control** | DingTalk / Feishu / WeCom plugged in; one group message and the AI still delivers | [aiti-channels](/en/extensions/aiti-channels.md) |
| 🌐 **Service tunnels** | Ports auto-discovered; one click to expose authenticated http/https/tcp tunnels (TOTP) | [service-tunnels](/en/extensions/service-tunnels.md) |
| 🛡️ **AI secret masking** | Keys become placeholders before the model sees them, restored for tools; CJK keywords supported | [Install guide](/en/guide/install.md) |
| 🎬 **Video Studio** | Write `scene.json` once, AI renders: replayable demo + TTS narration + subtitles | [aiti-video-studio](/en/extensions/aiti-video-studio.md) |
| 🧩 **And more** | Message navigation, usage dashboards, editor, draft protection, prompt bookmarks… see all 90+ extensions | [Extension registry](/en/extensions/) |

> Behind every capability stands a ready-to-use extension. The devtools toolchain lives on [/en/devtools/](/en/devtools/).

## What is aiti?

**aiti** (pronounced `/aiti/`, echoing a sneeze — "AI development as natural as a sneeze") is an **AI development tool ecosystem** powered by **pi**:

- **Main product · web workbench**: `aiti-agent` is a self-hosted personal AI development workbench (npm package [`@aiti-ai/pi-web`](/en/guide/install.md), built on the open-source pi-web project, see [project origin](/en/guide/origin.md)) — browser-first with **70+ built-in extensions** out of the box, sharing pi's lineage so pi CLI and pi IDE extensions operate the same sessions; one command to install, one-command Docker start.
- **Page-debugging toolchain**: `aiti-devtools` injects into Vite / Vue / Next / Svelte and other mainstream dev tools, and `aiti-bridge` retrofits any AI agent as an MCP bridge — the page itself becomes debuggable, interactive and answerable. See **[/en/devtools/](/en/devtools/)**.

| Layer | Product | Package / form | Role |
|---|---|---|---|
| Entry | aiti-agent | `@aiti-ai/pi-web` · Web + Docker | Self-hosted AI dev workbench (based on pi-web), 70+ built-in extensions |
| Injection | aiti-devtools family | `@aiti-ai/aiti-devtools-*` · plugins/SDK | Embeds into mainstream dev tools, local injection |
| Bridge | aiti-bridge | `@aiti-ai/aiti-bridge` · local service | Configures devtools, retrofits AI agents |
| Agent | Any AI agent | Claude Code / Cursor / IDE AI | Operates pages via MCP, straight into the IDE window |

## Install

:::: tabs#install

@tab npm

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest
pi-web          # starts the service and opens the browser (default http://127.0.0.1:30141)
```

@tab npx

```bash
# nothing installed to disk, every run pulls the latest
npx @aiti-ai/pi-web@latest
```

@tab Docker

```bash
docker run -d --name aiti --init -p 30144:30141 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/my-project:/workspace aitiai/pi-web:core
# open http://localhost:30144 (project dir /workspace; GUI/voice bundle → :full)
```

@tab Source

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# Or: git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee mirror)
cd aiti-ai
npm run local            # dev mode (http://127.0.0.1:30141)
npm run local -- --prod  # compiled mode (next build + next start)
```

::::

> One-line installers (macOS / Linux / Windows PowerShell) and every other method: **[install guide](/en/guide/install.md)**; local development details: [Local development and one-command start](/en/guide/local-dev.md).

## Start here

- [Install guide](/en/guide/install.md) · [Quick start](/en/guide/quick-start.md)
- [Extension registry](/en/extensions/) · [Features at a Glance](/en/guide/features.md)
- [aiti-devtools page debugging](/en/devtools/) · [Products](/en/products/)
- [Master plan and roadmap](/en/roadmaps/master-plan.md) · [Changelog](/en/changelogs/)

### Acknowledgements

Built on [pi](https://pi.dev), [pi-web](https://github.com/agegr/pi-web), [pi-subagents](https://github.com/nicobailon/pi-subagents) and [cc-connect](https://github.com/chenhg5/cc-connect).
