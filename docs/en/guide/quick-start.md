---
title: Quick Start (aiti-agent workbench)
icon: 🚀
description: Install aiti-agent → launch → first-run config → daily entries, up and running in 5 minutes
tags: [guide, quick-start, pi-web, workbench]
---

# Quick Start (aiti-agent workbench)

Get **aiti-agent** (the self-hosted web workbench, npm package `@aiti-ai/pi-web`) installed and chatting in 5 minutes.

> Looking for the **page-debugging toolchain** (aiti-devtools: inject → bridge → connect AI)? That's the other main line: the [devtools quick start](/en/devtools/quick-start.md). Full install details (npm / npx / scripts / Docker / source / system requirements / common commands / one-command installer) live on [Installation](/en/guide/install.md).

## 1. Install (pick one)

:::: tabs#install

@tab npm

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest
```

@tab npx

```bash
# nothing installed to disk, every run pulls the latest
npx @aiti-ai/pi-web@latest
```

@tab Bun

```bash
# Bun >= 1.4; --bun is what actually runs it on Bun (the launcher's shebang is node)
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web
bun pm -g trust --all
bun --bun "$(command -v pi-web)"
```

Comparison and limits: [Runtime support](/en/guide/runtime.md) (development still prefers Node).

@tab macOS / Linux

```bash
# no npm needed: prebuilt GitHub Releases artifact + sha256 verification, installs into your home directory
curl -fsSL https://aiti.pw/install.sh | sh
```

@tab Windows

```powershell
# PowerShell 5.1+ (built into Windows 10/11)
irm https://aiti.pw/install.ps1 | iex
```

@tab Docker

```bash
docker run -d --name aiti --init -p 30142:30142 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/workspace:/workspace \
  aitiai/pi-web:core        # GUI / voice / tunnels all-in-one → :full
```

Slow pulls in China? swap the image for `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:core` (Aliyun ACR, same tags as Docker Hub).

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

## 2. Launch

```bash
pi-web
```

The CLI opens the browser automatically once the service is ready (default [http://127.0.0.1:30141](http://127.0.0.1:30141); Docker uses 30142). Open it manually if it doesn't.

![The new-session screen: quickstart card, composer, model and reasoning pickers](/images/en/guide/quick-start-main.png)

## 3. First-run configuration

- **Models**: sign in or fill an API key in the **Models** panel; or use the 🧙 wizard's "import from other agents" (auto-scans existing codex / zcode / opencode configs)
- **Session engine**: bundled out of the box — the default local engine runs in-process via the SDK. For a terminal TUI use `pi-web pi` (bundled, the same version the web app drives — see [Install: local TUI](./install.md#local-tui-pi-web-pi)). The attach / spawn backends use that same bundled pi, so no global install is needed; a [pi coding agent](https://github.com/earendil-works/pi) CLI is only for a standalone `pi` command of your own: `npm install -g @earendil-works/pi-coding-agent`

![The model picker: models grouped by provider](/images/en/guide/quick-start-model-picker.png)

## 4. Out of the box (70+ built-in extensions)

No per-extension installs needed — the common entries are one glance away:

| Entry | What it does |
|---|---|
| 🧩 Extensions | Extension manager: enable/disable / online install / feature switches |
| 📋 Sessions | All multi-agent sessions managed in one place (All Sessions) |
| ⚡ Commands | Real PTY terminal + favorite commands |
| 🧙 Models | Model wizard / availability check / balance panel |
| 🔀 Tunnels | Expose ports to the outside world (TOTP) |
| 📡 Model check | Availability probing / rate-limit reminders |

![A first conversation: messages, tool cards and the command log](/images/en/guide/quick-start-first-chat.png)

The full list and docs live in the [extension registry](/en/extensions/).

## 5. Connect more agents (optional)

Agents whose CLIs are installed (Claude Code / Codex / Cursor / ZCode / Qoder / any ACP…) **appear automatically** in the new-session backend list; controlled logins start from the [Agent Management](/en/extensions/aiti-agent-manager.md) panel. IM (DingTalk / Feishu / WeCom) connects via [aiti-channels](/en/extensions/aiti-channels.md) so group messages can delegate work too.

## 6. Try the built-in demo projects

Quickstart step 6 releases two demos into `~/Documents/aiti-projects/`: **gomoku** (Vue + aiti-devtools — let the AI play the page for you) and the **extension showcase** (aiti-ai extensions). Existing folders are reused, only missing ones are downloaded, never overwritten.

Full guide, run and install steps: [Built-in demo projects](/en/guide/demo-projects.md).

## Next steps

- [aiti-agent · product overview](/en/products/aiti-agent.md) — capabilities and positioning
- [Extension registry](/en/extensions/) — all 76 extensions by category
- [Development lineage](/en/guide/lineage.md) — full-chain traceability of AI changes
- [devtools quick start](/en/devtools/quick-start.md) — the "AI operates your page" debugging toolchain (the other main line)
