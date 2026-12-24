---
title: Installation
icon: download
description: Install aiti Web (@aiti-ai/pi-web) — npm, one-line script (macOS/Linux), PowerShell (Windows), Docker, or run from source (developers)
tags: [guide, install]
---

# Installation

aiti Web (npm package **`@aiti-ai/pi-web`**) is a self-hosted AI development workbench: one command to start, ready in your browser, with 63+ bundled extensions out of the box.

## Release channels (stable / next)

Publishing is a two-step process: a new build first lands on the **next** channel for live
verification, and only gets promoted to **stable** once verified — `@latest` and the site
download always point at the verified stable build, never at an unverified one.

| Channel | Meaning | Install |
|---|---|---|
| **stable** (default) | verified release | `npm install -g @aiti-ai/pi-web@latest` (default, no flags) |
| **next** | published, under verification | `npm install -g @aiti-ai/pi-web@next` |

The one-shot installers follow the same rule: stable by default; `--channel next` or
`AITI_CHANNEL=next` for the testing build; `--ref vX.Y.Z` pins an exact version. Which tag
each channel points at lives at [aiti.pw/releases.json](https://aiti.pw/releases.json)
(`channels.stable` / `channels.next`).

## Install (pick one)

:::: tabs#install

@tab npm

Requires Node.js ≥ 22.19 (check with `node --version`):

```bash
npm install -g @aiti-ai/pi-web@latest
```

By default the install uses whatever registry your npm is configured with (`npm config get registry`). To switch it for this command only, append `--registry <url>`:

```bash
# npmjs — explicit, handy when a mirror is stale or misconfigured
npm install -g @aiti-ai/pi-web@latest --registry https://registry.npmjs.org

# mirror example (China); any full npm mirror works the same way
npm install -g @aiti-ai/pi-web@latest --registry https://registry.npmmirror.com
```

`--registry` applies to this command only and leaves your global `.npmrc` untouched; use `npm config set registry <url>` to make it permanent. Mirrors sync official releases with a delay (minutes to tens of minutes), so a brand-new version may only be available from npmjs at first.

Then start:

```bash
pi-web          # serves http://127.0.0.1:30141 and opens your browser
```

Prefer a throwaway run? `npx @aiti-ai/pi-web@latest` — no global install (and `--registry` works the same way).

@tab Bun

[Bun](https://bun.sh/) ≥ 1.4 works as the runtime too — same code, faster startup, a smaller
footprint and roughly double the API throughput:

```bash
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web
bun pm -g trust --all                              # Bun blocks dependency install scripts by default
bun --bun "$(command -v pi-web)"                   # start (--bun is what runs it on Bun)
```

`--bun` is not optional: the `pi-web` launcher starts with a node shebang, so plain `pi-web` runs on
Node. Capability differences (the terminal uses Bun's native PTY, older Bun fails loudly) and why
development still prefers Node: [Runtime support](/en/guide/runtime.md).

@tab macOS / Linux

```bash
curl -fsSL https://aiti.pw/install.sh | sh
```

**No npm required**: the script downloads the prebuilt archive from [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) (all dependencies bundled, ~180MB) → installs to `~/.aiti/aiti-web-<version>` → creates a `pi-web` launcher in `~/.local/bin`. Downloads are sha256-verified; installs to your home directory, no sudo. [Review the script](https://aiti.pw/install.sh) first if you like.

Pin a version:

```bash
curl -fsSL https://aiti.pw/install.sh | sh -s -- --ref v0.24.1-aiti.2
```

Env overrides: `AITI_RELEASE_REPO` (mirror repo), `AITI_INSTALL_DIR`, `AITI_BIN_DIR`:

```bash
curl -fsSL https://aiti.pw/install.sh | AITI_INSTALL_DIR=~/apps/aiti sh
```

@tab Docker

Images are published to Docker Hub (built per release tag alongside GitHub Releases) and mirrored tag-for-tag to the public Aliyun ACR for faster pulls in China; there is also a GHCR source [`ghcr.io/aiti-ai/aiti-ai`](https://github.com/aiti-ai/aiti-ai/pkgs/container/aiti-ai) (same versions and content as Docker Hub — core/full variants, identical tags):

```bash
docker run -d --name aiti --init -p 30142:30142 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/workspace:/workspace \
  aitiai/pi-web:core
# open http://localhost:30142 (workdir /workspace, data isolated from ~/.pi)
```

- `core` (~2.1 GB): fork of pi-web + all extensions + node/git + the justget tool market;
- `full` (~7.8 GB): adds GUI / voice (funasr) / Chrome / tunnels — needs ≥8 GB RAM;
- version tags: `aitiai/pi-web:v<version>-{core,full}`, rolling `core`/`full`/`latest`;
- GHCR source: `ghcr.io/aiti-ai/aiti-ai` — same versions and content as Docker Hub (core/full variants), identical tags (e.g. `v0.24.1-aiti.2-core` / `core` / `latest`);
- ⚠ mount only sub-paths of `/opt/aiti`, never the root itself (a root mount shadows the new image on upgrade — extensions would never refresh);
- all three image channels (Docker Hub / ACR / GHCR) currently ship linux/amd64 only; on ARM hosts add `--platform linux/amd64` to run under emulation (with a performance cost);
- slow pulls in China? swap the image for `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:core` (Aliyun ACR, same tags as Docker Hub);
- full ports/env vars/reverse-proxy/upgrade guide: the manual in the repo [`docker/`](https://github.com/aiti-ai/aiti-ai/tree/main/docker) directory (compose.yaml / README.md).

@tab Windows

```powershell
irm https://aiti.pw/install.ps1 | iex
```

Requires PowerShell 5.1+ (built into Windows 10/11). Equivalent: `iwr -useb https://aiti.pw/install.ps1 | iex`. **No npm required**: the script downloads the prebuilt zip from [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) → installs to `%LOCALAPPDATA%\aiti\aiti-web-<version>` → writes a `pi-web.cmd` launcher; downloads are sha256-verified. [Review the script](https://aiti.pw/install.ps1).

Pin a version:

```powershell
$env:AITI_RELEASE_TAG = "v0.24.1-aiti.2"; irm https://aiti.pw/install.ps1 | iex
```

`AITI_RELEASE_REPO` and `AITI_INSTALL_DIR` work the same way.

CN network acceleration: installers try GitHub Releases first and fall back to the Gitee mirror ([aiti-ai/aiti-ai](https://gitee.com/aiti-ai/aiti-ai/releases), identical assets and checksums; archives above Gitee's 100 MB per-file cap are published as `.part-N` pieces + a `.split` manifest and reassembled automatically). Force a source with `AITI_MIRROR=gitee` (or `github`); override the mirror repo with `AITI_GITEE_REPO`.

@tab Source

For development: clone the repository and run it with one command — extensions load in place and edits take effect without a deploy.

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# Or: git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee mirror)
cd aiti-ai
npm run local            # dev mode (http://127.0.0.1:30141)
npm run local -- --prod  # compiled mode (next build + next start)
```

Building and serving can also run on Bun (the artifact is runtime-agnostic — Bun serves an
existing `.next` too):

```bash
bun --bun node_modules/next/dist/bin/next build --webpack   # ~20% faster than Node
bun --bun node_modules/next/dist/bin/next start
```

Keep development on Node: `next dev` on Bun only works with `--webpack` and compiles noticeably
slower (see [Runtime support](/en/guide/runtime.md)).

See [Local development and one-command start](/en/guide/local-dev.md).

::::

## Requirements

| Item | Requirement |
|---|---|
| OS | macOS / Linux / Windows |
| Node.js (default runtime) | ≥ 22.19.0 |
| Bun (optional runtime) | ≥ 1.4 (`bun --version`); install and start commands in the Bun tab above, comparison in [Runtime support](/en/guide/runtime.md) |
| Session engine | Bundled out of the box — the default local engine runs in-process via the SDK, no separate install needed. For a terminal TUI use `pi-web pi` — it runs the pi bundled here, the same version the web app drives (see [Local TUI](#local-tui-pi-web-pi)). The attach / spawn backends use that same bundled pi too, so **no global pi is needed**; install a [pi coding agent](https://github.com/earendil-works/pi) CLI (`npm install -g @earendil-works/pi-coding-agent`) only if you want a standalone `pi` command for other scripts and tools |
| Models | sign in or add an API key in the **Models** panel on first run |

### Install the runtimes (Node.js / Bun)

If neither is present yet, install one per platform (this satisfies the requirements above, no reboot needed):

| Platform | Node.js (default, recommended) | Bun (optional, faster) |
|---|---|---|
| macOS | `brew install node` | `brew install bun` |
| Linux (Debian/Ubuntu) | `sudo apt install nodejs npm` | `curl -fsSL https://bun.sh/install \| bash` |
| Windows | `winget install OpenJS.NodeJS.LTS` | `winget install Oven-sh.Bun` |

Official sites and other installers: [nodejs.org](https://nodejs.org) · [bun.sh](https://bun.sh). The desktop app (pi-web-desktop) shows the same guidance when a runtime is missing.

## Start

```bash
pi-web
```

The CLI opens your browser once the server is ready; if it does not, open [http://127.0.0.1:30141](http://127.0.0.1:30141). The server listens on `127.0.0.1` only by default — use `pi-web start -H <host>` to listen elsewhere and secure the transport yourself.

![First-run setup: search providers when adding a model](/images/en/guide/install-first-run.png)

## Bundled pi plugins (auto-provisioned)

On startup aiti Web auto-provisions **first-party pi plugins** into your pi settings (installed via the official package manager; shared by TUI / Web / CLI sessions):

| Plugin | What it does |
|---|---|
| `@aiti-ai/pi-models-combo` | model list governance + multi-key rotation against 429s + combo models |
| `@aiti-ai/pi-secret-mask` | **AI secret masking** — keys/tokens pasted into prompts become placeholders before the model sees them and are restored for tool execution (**Paste-safe by default.**) |
| `@aiti-ai/pi-git-trace` | out-of-band AI change tracking and rollback |
| `@aiti-ai/pi-web-bridge` | pi-web bridge |

Details: declarations persist before install (a failed install self-heals on the next pi startup via pi's own reconcile); maintainer machines manage local copies manually and skip this path; set `AITI_SKIP_PI_PLUGINS=1` to opt out entirely.

<a id="pi-runtime"></a>

## Pi runtime (bundled)

The Web app, the TUI (`pi-web pi`) and the attach / spawn backends all run the same pi runtime bundled with aiti Web. It is **not installed separately and cannot be upgraded on its own** — its version is decided by the aiti Web build.

- To upgrade the pi runtime, **upgrade aiti Web** (see [Update](./update.md)); the new build brings the pi it supports.
- When the update center's “Pi runtime” row shows `bundled` with a newer upstream version, it means “upstream pi is newer than this build supports” — upgrade aiti Web; do not install a separate global pi.
- If the same row reports a system / image install (`path`) or a pi you pointed at with `PI_WEB_PI_CLI` (`env`), that pi is not managed by aiti Web — upgrade the matching install in place.
- Install the pi CLI globally (`npm install -g @earendil-works/pi-coding-agent`) only if you want a standalone `pi` command for other scripts and tools.

## Local TUI (`pi-web pi`)

For a terminal pi TUI, run the one bundled with this installation instead of a separate global pi:

```bash
pi-web pi                    # open the TUI in the current directory
pi-web pi -c                 # resume the last session (arguments go to pi untouched)
pi-web pi --model opus "explain this repository"
```

- **Same version**: it runs the pi that pi-web depends on (the SDK the web app's in-process sessions use), so an older global `pi` on the machine cannot make the two drift — engine, pi plugins and session format stay aligned with the web app.
- **Pass-through**: everything after `pi` (including `--help` and `pi install …` style subcommands) is handed to pi as-is.
- **Automatic `/web` bridging**: the TUI starts with `PI_WEB_BRIDGE_AUTO=1` (equivalent to `/web --attach --no-spawn --no-open`), and a **running pi-web** is passed as `PI_WEB_BRIDGE_BASE` (the instance whose version matches this installation; the only instance when just one is running). The session lands in the bridge registry, so opening it from the web file list takes over both sides at once. `PI_WEB_BRIDGE_AUTO=0` turns it off, `PI_WEB_BRIDGE_BASE` / `PI_WEB_BRIDGE_PORT` pick an instance — **any preset value is never overridden**. Without `@aiti-ai/pi-web-bridge` in the pi settings this step is silently skipped (plain TUI).
- **Override**: `PI_WEB_PI_CLI=/path/to/pi` picks another pi executable; if the installation carries no bundled pi, it falls back to `pi` on PATH with a warning.
- **Clean environment**: `PI_WEB_*` host markers are stripped (`PI_WEB_BRIDGE_*` is the bridge's user namespace and survives), so the TUI is never mistaken for an in-process web agent.

## Commands

| Command | Purpose |
|---|---|
| `pi-web` | start the server (`--help` for all options) |
| `pi-web pi [args…]` | run the pi CLI bundled with this installation (TUI; arguments pass through) |
| `pi-web ext …` | manage extensions: list/install/update/enable/disable/reload (see [aiti-extman](/en/extensions/aiti-extman.html); `pi-web ext --help`) |
| `pi-web <namespace> …` | run a command declared by an installed extension (`pi-web --help` lists the available namespaces) |
| `pi-web status` | list running servers |
| `pi-web stop [--port N]` | stop a running server |
| `pi-web open [--port N]` | open a running server in the browser |
| `pi-web update [--check]` | update a global install |

Update: see [Update](update.md). Uninstall: `npm uninstall -g @aiti-ai/pi-web`.

## Isolated runs (trial versions / side-by-side instances)

To keep a trial instance away from your daily data, point home or the data directories somewhere temporary before starting. The full variable table (and what leaks when one is missing) is in [Environment variables: directories and paths](./env-vars.md). Default locations:

| Location | Contents |
| --- | --- |
| `~/.pi/web` | deployed extension layer plus host/extension data (`extensions/`, `data/`) |
| `~/.pi/agent` | pi agent data: session history, credentials, settings |
| `%LOCALAPPDATA%\aiti` | installed version directory (Windows one-liner installer) |

**Data-directory isolation only (recommended)**: affects only the pi-web process started by that command — npm, git and any other CLI agents you use alongside keep your real home.

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
$env:PI_WEB_DATA_DIR="D:\tmp\pi-web-data"
npx -y @aiti-ai/pi-web --port 12345
```

```bat
set "PI_CODING_AGENT_DIR=D:\tmp\pi-agent"
set "PI_WEB_DATA_DIR=D:\tmp\pi-web-data"
npx -y @aiti-ai/pi-web --port 12345
```

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent PI_WEB_DATA_DIR=/tmp/pi-web-data \
  npx -y @aiti-ai/pi-web --port 12345
```

::: warning ⚠️ Temporary testing only — do not use it long-term
**Full home isolation rewrites the environment of the current terminal session**: every other command-line agent started from that terminal (pi, claude, codex, opencode, …) will also run against the new home and will not see the original settings, credentials or session history — it looks like "all my config is gone". The data is still in your real home, but logins and changes made during the isolated session never make it back either.

On Windows, `set` / `$env:` are session-scoped: close that terminal to restore, and never bake them into a launcher script or shortcut. On Linux/macOS the `HOME=... <cmd>` prefix form only affects that single command. To isolate host/extension data as well, add `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR` rather than swapping the whole home.
:::

**Full home isolation (last resort)**: all path resolution goes through `os.homedir()`, and **on Windows Node's `os.homedir()` prefers `USERPROFILE` over `HOME`** — setting only `HOME` often has no effect, so set both. Create the directories first:

```bat
mkdir D:\tmp\pi-home
set "HOME=D:\tmp\pi-home"
set "USERPROFILE=D:\tmp\pi-home"
npx -y @aiti-ai/pi-web --port 12345
```

```powershell
New-Item -ItemType Directory -Force D:\tmp\pi-home | Out-Null
$env:HOME="D:\tmp\pi-home"; $env:USERPROFILE="D:\tmp\pi-home"
npx -y @aiti-ai/pi-web --port 12345
```

```bash
mkdir -p /tmp/pi-home
HOME=/tmp/pi-home npx -y @aiti-ai/pi-web --port 12345
```

`PI_CODING_AGENT_DIR` isolates the pi agent directory (sessions/credentials/settings, default `~/.pi/agent`); `PI_WEB_DATA_DIR` isolates host and extension data (default `~/.pi/web/data`); `PI_WEB_EXTENSIONS_DIR` isolates the deployed extension layer (default `~/.pi/web/extensions`).

`npx -y @aiti-ai/pi-web --port 12345` runs without a global install (the first run downloads the package; append `@next` to try a preview build); with a global install, use `pi-web --port 12345` directly. The examples use `12345` so the instance can coexist with a resident one (default 30141) — but still prefer a single instance per data directory.

Note: after changing `USERPROFILE`, npm, git and other CLI tools all read their user config from `D:\tmp\pi-home` — which is exactly why full home isolation also affects every other agent launched from that terminal.

## One-command installer

| Script | Direct link |
|---|---|
| install.sh | https://aiti.pw/install.sh |
| install.ps1 | https://aiti.pw/install.ps1 |

Assets are built automatically by the [release workflow](https://github.com/aiti-ai/aiti-ai/blob/main/.github/workflows/release.yml) whenever a `v*` tag is pushed: 4 platforms (linux-x64 / darwin-x64 / darwin-arm64 / win-x64), each bundling the npm package contents plus its production dependency closure, each with a sha256 that the installer verifies.

Upgrade: see [Update](update.md) (installer-channel users can re-run the installer; run `pi-web stop` first).

## Next steps

- [Desktop app](/en/guide/desktop.md) — a native window around the local server: three layers, installs, updates and uninstall
- [Update](/en/guide/update.md) — the version scheme and update steps for every install shape
- [Quick Start (aiti-agent workbench)](/en/guide/quick-start.md) — the first steps after installing
- [devtools quick start](/en/devtools/quick-start.md) — if what you want is the "AI operates your page" debugging toolchain
- [aiti-agent · product overview](/en/products/aiti-agent.md) — capabilities and positioning
- [Project origin](/en/guide/origin.md) — how pi-web became aiti
