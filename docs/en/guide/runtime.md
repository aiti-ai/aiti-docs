---
title: Runtime support (Node / Bun)
icon: ⚡
description: aiti Web runs on Node.js and on Bun — capability comparison, the exact commands to install and start on Bun, what is verified, and the known differences
tags: [guide, runtime, bun, node]
---

# Runtime support (Node / Bun)

aiti Web is a Next.js app that runs on **Node.js** by default; **Bun ≥ 1.4 is a supported runtime too**, giving faster startup, a smaller memory footprint, and a "one binary and you're running" install story.

| Runtime | Status | Notes |
|---|---|---|
| **Node.js ≥ 22.19** | Default | Release artifacts, Docker images and the install scripts all target it |
| **Bun ≥ 1.4** | Supported | The terminal uses Bun's built-in PTY (`openpty` on Linux/macOS, ConPTY on Windows) |

Both runtimes serve **the same code** — no extra build step; the only difference is which JS engine hosts the process.

## Running on Bun

```bash
# 1) Install (Bun installs npm packages)
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web

# 2) Allow lifecycle scripts — Bun blocks dependency install/postinstall by default
bun pm -g trust --all

# 3) Start under the Bun runtime
bun --bun "$(command -v pi-web)" start
```

::: tip Why `bun --bun`
The `pi-web` launcher starts with `#!/usr/bin/env node`, so plain `pi-web` runs on **Node** regardless of how the package was installed. `bun --bun` is what actually puts the app on the Bun runtime — without it everything still works, you just don't get Bun's performance.
:::

Without a global install:

```bash
bunx --bun @aiti-ai/pi-web@latest
```

## What is verified

Everything below was tested on a build that **includes the Bun native PTY support**, on Bun 1.4.x (numbers are ballpark, they depend on the machine):

| Area | Result |
|---|---|
| `next dev` startup | ⚠ Needs `--webpack`: Turbopack stalls page requests under Bun (APIs are fine). Ready in 0.15–0.4 s, but the first visit compiles on demand (seconds) |
| Production build (`next build`) | ✓ Passes, pages and static assets are produced |
| `next start` (production mode) | ✓ Home page and APIs serve normally |
| Built-in extensions (server + client) | ✓ All load, extension panels work |
| Event bus (SSE) | ✓ Streams normally |
| Sessions and agents | ✓ Creating a session and streaming replies work |
| **Terminal** | ✓ Bun's native PTY: input, output, resize and exit all work |
| Native modules (N-API) | ✓ Build toolchain (SWC) and dependencies load |
| Global install | ✓ Installs; dependency lifecycle scripts run only after `bun pm -g trust` |

## Development server: stay on Node

`next dev` on Bun only works through **webpack** — with Turbopack, page requests hang with no
response and no log (API routes keep working). The webpack path runs, but its on-demand compile is
noticeably slower; only the dev loop favours Node + Turbopack, while production builds are faster
on Bun.

```bash
node node_modules/next/dist/bin/next dev   # day-to-day development (recommended)
bun --bun node_modules/next/dist/bin/next dev --webpack   # developing on Bun when you must
```

Production has no such limit: `next build --webpack` and `next start` both work on Bun (see
"What is verified" above).

## Known differences

| Item | Detail |
|---|---|
| **Terminal vs version** | Both sides have to be recent: Bun < 1.4 has no native PTY (the terminal fails with an explicit error telling you to upgrade Bun or use Node), and the app has to be a build that includes the Bun PTY support — older builds show the terminal as exited with no output on Bun. Upgrade the app, or start it with Node |
| **Test suite** | The project's tests run on Node. Bun's `node:test` compatibility layer does not cover every Node API yet, so `node --test` is not meant to be swapped for `bun test` |
| **Blocked dependency scripts** | Bun does not run dependency lifecycle scripts by default — run `bun pm -g trust` (or install with `--trust`) if a native dependency needs its install script. Pi Web itself has none: terminal preparation happens when the server starts |
| **macOS version** | Bun itself requires macOS 13+; older systems should use Node |
| **Upstream support** | Next.js officially supports Node only; running it on Bun is a community path. After upgrading Next or Bun, re-check the home page, extension panels and the terminal |

## Troubleshooting

The first line of the boot log names the runtime:

```
[pi-web] runtime: bun 1.4.4 (native PTY)
[pi-web] runtime: node 24.11.1
```

The same answer is available over HTTP:

```bash
curl -s http://127.0.0.1:30141/api/extensions/boot-status | head -c 200
# {"runtime":{"name":"bun","version":"1.4.4","nativePty":true},...}
```

| Symptom | Diagnosis |
|---|---|
| Terminal opens and "exits" with no output | Usually Bun < 1.4 (no native PTY); upgrade to 1.4+, or start with Node |
| Terminal reports the native module failed to load | Running on Node but `node-pty` is not ready; rebuild it in the install directory as the message suggests |
| Extensions missing / dependencies absent | Check that `bun pm -g trust` was run, and look at the dependency install state in `boot-status` |