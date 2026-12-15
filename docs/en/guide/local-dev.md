---
title: Local development and one-command start
icon: 🛠️
description: Clone the repository and run it with one command — extensions load in place and changes take effect immediately; dev and compiled modes
tags: [guide, local-dev, development, in-place, extension]
---

# Local development and one-command start

Edit code in the repository and run an instance directly — **no deploy into
`~/.pi/web/extensions` required**. The host already loads extensions from
`<repo>/extensions` (the bundled tier); `npm run local` fills in the surrounding
steps (dependencies, builds, start).

## 1. Requirements

- Node.js ≥ 22.19
- A git clone of this repository

## 2. One command

```bash
git clone <repo> && cd <repo>
npm run local
```

The first run does the following (later runs skip what is already done):

1. **Root deps** — `npm install` when `node_modules/next`, `node_modules/vite` or `node_modules/esbuild` is missing
2. **pi plugins** — write `pi-plugins/*` as local paths into `~/.pi/agent/settings.json` (`--no-plugins` skips; the original file is backed up as `settings.json.bak-inplace`)
3. **Extension runtime deps** — run `bin/bundled-extensions-reconcile.js`, prepare the shared `node_modules` and the `extensions/node_modules` symlink
4. **Extension client bundles** — build only extensions whose product is missing, stale or incomplete
5. **Start** — `next dev`, default http://127.0.0.1:30141

> Extensions and pi plugins are loaded **in place from their source directories**: edit → reload / rebuild / restart. No deploy step.

## 3. Compiled mode

```bash
npm run local -- --prod
```

Steps: extension builds → `next build --webpack` → `next start` (same port).
Build output lives in `.next-local/`, isolated from any existing `.next` / `.next-dev`.

## 4. Options

| Option | Description |
| --- | --- |
| `--prod` | compiled mode (build + start, turbopack by default) |
| `--webpack` | prod build via webpack (release-parity engine; needs a big heap, may OOM on small machines) |
| `--port <n>` | port (default 30141) |
| `--host <addr>` | bind address (default 127.0.0.1; use 0.0.0.0 in containers) |
| `--build-only` | dependencies + builds, no server (`npm run local:build`) |
| `--only a,b` | build only the listed extension ids |
| `--skip-build` | skip extension client builds |
| `--force-build` | rebuild every extension client |
| `--no-install` | skip root install and extension dependency reconcile |
| `--no-plugins` | do not write pi plugin local paths |
| `--restore-plugins` | remove plugin entries added by this script and exit |

## 5. Edit-and-see matrix

| Change | Takes effect |
| --- | --- |
| `app/` `lib/` `components/` `hooks/` | next dev HMR, refresh the page |
| Extension server TS (`index.ts` etc.) | `POST /api/extensions/reload` |
| Extension client (`client/**`) | `npm run local:build -- --only <id>` → refresh |
| the `aiti-devtools-inject` package | `npm run local:build -- --only aiti-devtools` (also builds inject assets) |
| `pi-plugins/**` | restart `npm run local` (plugins load in-process, **no build step**) |
| Host env / port | restart `npm run local` |

> Builds only apply to extension clients: `npm run local:build -- --only <id>` builds the client
> product declared by `extensions/<id>` (`<id>` = the extension directory name). pi plugins need no
> build — in-place mode only writes `pi-plugins/*` local paths into settings.json and the pi runtime
> loads them from source, so a restart is all it takes.

## 6. Directories and data

| Item | Location |
| --- | --- |
| Extension sources | `<repo>/extensions/*` (loaded in place) |
| Extension client products | inside each extension (`dist/` or `client/`, never committed) |
| Extension runtime deps | `extensions/node_modules` → `<webRoot>/node_modules` (symlink) |
| Instance data | `~/.pi/web/data` (shared by dev/prod, same as a regular install) |
| Next output | `<repo>/.next-local` |

## 7. Troubleshooting

**Extension UI missing / client 404**
Run `npm run local:build -- --only <id> --force-build`; if the build fails, follow the hint `cd extensions/<id> && npm install`.

**Build cannot find vite/esbuild**
Run `npm install` (the root devDependencies include `vite` and `esbuild`).

**next build runs out of memory with `--prod --webpack` (JavaScript heap out of memory)**
The webpack build needs a large heap; the script sizes `--max-old-space-size` from physical memory
automatically. If it still overflows, drop `--webpack` and use the default turbopack (faster build,
an order of magnitude less memory). The default engine differs from release builds — pass `--webpack`
only when verifying release-parity output.

**`extension dependency reconcile failed` in the log, or some extensions missing**
A dependency version may not be published to the npm registry yet. The script skips that package, installs the rest in degraded mode, and points `@aiti-ai/ext-shared` at the repository source (source wins). If an extension is still missing, run `cd extensions/<id> && npm install` and restart.

**`deployed extension(s) ... shadow the in-place sources`**
The user extension layer (dev: `~/.pi/web-dev/extensions`; prod: `~/.pi/web/extensions`) contains a deployed copy with the same id, which wins over the repository source. Move it away — in-place mode needs no deployed copy.

**pi plugin changes do not apply**
Plugins load when the instance starts; restart the instance (and sessions in the TUI).

**The first start modified `tsconfig.json`**
Next adds `.next-local/types` to `include`; this is a one-time, normal change — commit it or leave it local.

## 8. Difference from a deployment

- `npm run local` is for development: extensions load from source, no `deploy-all`.
- Releases/production still use deployed artifacts (`~/.pi/web/extensions`); the two do not interfere.
- Prefer running only one instance against the same `~/.pi/web/data` at a time.

## 9. Running in an isolated environment

To keep a development instance away from your daily data (real session history, extension config, credentials), point the data directory somewhere temporary before starting. The full variable table is in [Environment variables: directories and paths](./env-vars.md).

**pi-agent-directory isolation only (recommended)**: affects only this `npm run local` run — npm, git and any other CLI agents you use alongside keep your real home.

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
npm run local -- --port 12345
```

```bat
set "PI_CODING_AGENT_DIR=D:\tmp\pi-agent"
npm run local -- --port 12345
```

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent npm run local -- --port 12345
```

`PI_CODING_AGENT_DIR` is the pi agent directory (default `~/.pi/agent`: sessions, credentials, settings; the plugin entries `npm run local` writes also land here).

::: warning ⚠️ Temporary testing only — do not use it long-term
**Full home isolation rewrites the environment of the current terminal session**: every other command-line agent started from that terminal (pi, claude, codex, opencode, …) will also run against the new home and will not see the original settings, credentials or session history — it looks like "all my config is gone". The data is still in your real home, but logins and changes made during the isolated session never make it back either.

On Windows, `set` / `$env:` are session-scoped: close that terminal to restore, and never bake them into a launcher script or shortcut. On Linux/macOS the `HOME=... <cmd>` prefix form only affects that single command. To isolate host/extension data as well, add `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR` rather than swapping the whole home.
:::

**Full home isolation (last resort)**: all path resolution goes through `os.homedir()`, and **on Windows Node's `os.homedir()` prefers `USERPROFILE` over `HOME`** — setting only `HOME` often has no effect, so set both. Create the directories first:

```bat
mkdir D:\tmp\pi-home
set "HOME=D:\tmp\pi-home"
set "USERPROFILE=D:\tmp\pi-home"
npm run local -- --port 12345
```

```powershell
New-Item -ItemType Directory -Force D:\tmp\pi-home | Out-Null
$env:HOME="D:\tmp\pi-home"; $env:USERPROFILE="D:\tmp\pi-home"
npm run local -- --port 12345
```

```bash
mkdir -p /tmp/pi-home
HOME=/tmp/pi-home npm run local -- --port 12345
```

Note: `npm run local` clears and resets `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR` — the data directory is pinned to `~/.pi/web/data` (the dev extension layer is `~/.pi/web-dev/extensions`), so **those two variables have no effect under `npm run local`**. If you really need host/extension data isolated too, **don't swap the home** — start the server directly instead, setting those variables explicitly (`npx -y @aiti-ai/pi-web --port 12345`; see [Install](./install.md)).

Notes: after changing `USERPROFILE`, npm, git and other CLI tools all read their user config from `D:\tmp\pi-home` — which is exactly why full home isolation also affects every other agent launched from that terminal. The examples deliberately use a different port (`12345`) so the instance can coexist with a resident one — but still prefer a single instance per data directory.
