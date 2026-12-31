<!-- canonical: https://aiti.pw/en/guide/env-vars.html -->

# Environment variables: directories and paths

> Applies to aiti-agent (the pi-web host), bundled extensions, aiti-bridge (the standalone bridge) and pi plugins.
> Every on-disk location below is resolved through one place (host: `lib/ext/data-dir.ts` / `lib/pi-agent-dir.ts`; extensions and tools: `@aiti-ai/ext-shared/paths` / `deploy-target`), not by each caller joining `~/.pi`.

## 1. Why this matters

- **Isolated trials / side-by-side instances**: point the directories somewhere temporary and a trial instance never touches your daily sessions, credentials or extension data (see [Install · isolated runs](./install.md#isolated-runs-trial-versions-side-by-side-instances)).
- **Multi-user / container deployments**: the data root can live on any writable volume, not necessarily the home directory.
- **One missing variable means a write into the real home**: half-configured isolation still leaks the parts you did not override (see §4). That is also why full-home isolation has broad side effects — it swaps the whole home, including every other command-line agent's config.

## 2. Directory variables

### 2.1 pi agent directories (shared by pi and its plugins)

| Variable | Default | Notes |
| --- | --- | --- |
| `PI_CODING_AGENT_DIR` | `~/.pi/agent` | pi agent root: sessions, credentials, `settings.json`, `models.json`. Accepts `~`, `file:` URLs and Git-Bash/WSL drive paths (same as pi's `getAgentDir()`) |
| `PI_CODING_AGENT_SESSION_DIR` | `<agentDir>/sessions` | Session file directory |
| `PI_MODELS_JSON` | `<agentDir>/models.json` | Model registry (host and bridge) |
| `PI_MODELS_CONFIG_PATH` | `<agentDir>/models.json` | Extension-side override for the model registry (lower priority than `PI_MODELS_JSON`) |
| `PI_BRIDGE_REGISTRY` | `<agentDir>/bridge-registry.json` | TUI bridge registry (session file → socket) |
| `PI_AGENT_STARTER_DIR` | `<agentDir>/agent-starter` | agent-starter state directory |
| `PI_RPC_UI_SOCKET` | assigned by the host | UI RPC socket path (child processes) |
| `EXT_MODEL_STATE_DIR` | `<agentDir>/ext-agents` | Temporary model state of external agent sessions |
| `AITI_CMD_HOST_DIR` | `<agentDir>/aiti-cmd-host` | aiti-cmd detached host directory |
| `PI_SESSION_SEARCH_DB` | auto-detected | Session-search index database (`off`/`0`/`false` disables it) |
| `PI_DIR` | unset | pi's legacy data root (deprecated): when set, `<PI_DIR>/agent` is the agent root; `PI_CODING_AGENT_DIR` wins over it |

### 2.2 pi-web host and extensions

| Variable | Default | Notes |
| --- | --- | --- |
| `PI_WEB_PKG_DIR` | process `cwd` | Program directory (injected by the launcher for npm/tar installs) |
| `PI_WEB_DATA_DIR` | `<webRoot>/data` | Host and extension data root: each extension owns `<dataRoot>/<id>/{config,state,cache}` |
| `PI_WEB_EXTENSIONS_DIR` | `<webRoot>/extensions` | Deployed extension layer (user tier) |
| `PI_WEB_BUNDLED_EXTENSIONS_DIR` | `<pkgDir>/extensions` | Bundled extension tier shipped with the package (lowest priority) |
| `PI_WEB_EXTRA_EXTENSIONS_DIRS` | empty | Extra extension roots, comma-separated; earlier entries win (paths containing commas cannot be escaped) |
| `PI_WEB_EXTENSIONS_ROOT` | empty | Dependency-reconcile layout (docker entrypoint): the parent of this directory is the shared root |
| `PI_WEB_JITI_CACHE_DIR` | `<webRoot>/.cache/jiti` | jiti transpile cache (safe to delete wholesale, rebuilt on demand) |
| `PI_WEB_TRASH_DIR` | `$XDG_DATA_HOME/Trash` or `~/.local/share/Trash` | Session trash root |
| `PI_WEB_EXPOSE_PRESETS_DIR` | `<webRoot>` | service-tunnels expose-preset directory |
| `PI_WEB_DEV_DIST` | unset | `=1` switches webRoot to the dev layer (`~/.pi/web-dev`) |
| `PI_WEB_DEV_DIR` | unset | Custom dev directory suffix: `~/.pi/web-<value>` (several dev instances side by side) |
| `PI_WEB_DIST_DIR` | `.next` | Next.js build output directory (`.next-dev` etc.) |
| `PI_WEB_DEV_WEBROOT` | `<devWebRoot>` | Root override for a few deploy tools (e.g. the jiti cache sweep in aiti-devtools) |
| `PI_WEB_NODE_BIN` | unset (looks for `node` on `PATH`) | When the server runs on Bun: the Node binary used by child processes that need a real Node — the bundled npm/npx lookup, the `npx -y` fallback behind the ACP and codebuddy backends, and aiti-cmd's detached pty-host. Works unset; falls back to the current runtime when no node is found |

> `webRoot` = `~/.pi/web` (production) or `~/.pi/web-dev` (`PI_WEB_DEV_DIST=1`). `PI_WEB_DEV_DIR` only renames the dev layer; it never changes the production layer.

### 2.3 Bridge (standalone aiti-bridge)

| Variable | Default | Notes |
| --- | --- | --- |
| `AITI_BRIDGE_DATA_DIR` | `<dataRoot>/aiti-bridge` | Bridge message/session store and pair-file relay. When unset it follows `PI_WEB_DATA_DIR` (isolating the pi-web data root isolates the bridge); only with neither set does it fall back to `~/.pi/aiti-bridge` |

### 2.4 Install shape

| Location | Notes |
| --- | --- |
| `%LOCALAPPDATA%\aiti` (Windows) / `~/.aiti` (Unix-like) | Version directory of the one-line installer; `pi-web update` reads it too. **Not overridable through an environment variable** |

## 3. Minimal sets for full isolation

Pick the tier you need; **set every variable listed in that tier**.

| Tier | Variables | What it isolates |
| --- | --- | --- |
| A. pi-web data only (recommended) | `PI_CODING_AGENT_DIR`, `PI_WEB_DATA_DIR`, `PI_WEB_EXTENSIONS_DIR` | Sessions/credentials/settings, host and extension data, deployed extension layer |
| B. plus bridge and caches | A + `AITI_BRIDGE_DATA_DIR`, `PI_WEB_JITI_CACHE_DIR`, `PI_WEB_TRASH_DIR` | Bridge messages and pair files, transpile cache, session trash |
| C. full home (last resort) | `HOME` + `USERPROFILE` (both on Windows) | Everything, including every other command-line agent's config — see the warning on the install page |

Example (Linux/macOS, tier A):

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent \
PI_WEB_DATA_DIR=/tmp/pi-web-data \
PI_WEB_EXTENSIONS_DIR=/tmp/pi-web-exts \
  npx -y @aiti-ai/pi-web --port 12345
```

Windows (PowerShell):

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
$env:PI_WEB_DATA_DIR="D:\tmp\pi-web-data"
$env:PI_WEB_EXTENSIONS_DIR="D:\tmp\pi-web-exts"
npx -y @aiti-ai/pi-web --port 12345
```

## 4. What leaks when a variable is missing

| Missing | What still lands in the real home |
| --- | --- |
| `PI_CODING_AGENT_DIR` | New session history, `settings.json`, `auth.json`, `models.json`, `bridge-registry.json`, agent-starter state |
| `PI_WEB_DATA_DIR` | Every extension's config/state/cache (archives, stats, databases), host `frame-ancestors.json`, model cache |
| `PI_WEB_EXTENSIONS_DIR` | The deployed extension layer (written by `pi-web` install/update and extension deploy scripts) |
| `AITI_BRIDGE_DATA_DIR` | Bridge message store, pair files, bridge registry |
| `PI_WEB_JITI_CACHE_DIR` | Transpile cache (rebuildable, but it appears in the real home) |
| `PI_WEB_TRASH_DIR` | Deleted sessions go to the real trash |

> The reverse is true too: **setting only `PI_WEB_DATA_DIR` does not isolate sessions or credentials** — those follow `PI_CODING_AGENT_DIR`.

## 5. Platform notes

- **Windows home**: Node's `os.homedir()` prefers `USERPROFILE` (not `HOME`); set both for full-home isolation.
- **`~` expansion**: `PI_CODING_AGENT_DIR` accepts `~`, `~/x`, `file:///…`, and Git-Bash/MSYS/WSL forms (`/c/x`, `/mnt/c/x`, `/cygdrive/c/x`); other directory variables are used verbatim (no `~` expansion).
- **Relative paths**: always use absolute paths; a relative value is resolved against the process working directory and therefore changes with how the process was started.
- **Blank values**: a whitespace-only value counts as unset (it never turns the data root into `" "`).

## 6. File-level path variables

| Variable | Default | Notes |
| --- | --- | --- |
| `PI_WEB_FILE_RECENTS_FILE` | `<agentDir>/pi-web-file-recents.json` | "Recent files" list |
| `PI_WEB_FRAME_ANCESTORS_FILE` | `<dataRoot>/frame-ancestors.json` | Persisted iframe allow-list |
| `PI_WEB_ALLOWED_ROOTS` | empty | Extra allowed roots for file browsing/reading (comma-separated) |
| `PI_WEB_PI_PLUGIN_DIRS` | empty | Extra pi plugin roots (each holds `<pkg>/package.json`), comma-separated |
| `PI_WEB_EXTERNAL_COLD_READ_EXCLUDE` | empty | Excluded paths for external-session cold reads (comma-separated) |

## 7. Verifying isolation

1. Export every variable before starting, then in the new instance:
   - the session list should be empty;
   - extension panels should show default settings.
2. Watch the real home for writes:

```bash
# mark the time before starting, then look for new files after exercising the instance
touch /tmp/pi-home-mark
find ~/.pi -newer /tmp/pi-home-mark -type f | head
```

3. Read-only check (no start needed): with the variables set, `pi-web status` shows the instance port and data directory.

> Upstream pi itself also writes a few files under `~/.pi` (agent-level logs, for example). Seeing those is expected; what must not appear in the real home is sessions, credentials and extension data.

4. Automated check (one command, no manual inspection): run it in the source checkout

```bash
node scripts/audit-isolated-dirs.mjs                    # audit this checkout
node scripts/audit-isolated-dirs.mjs --app <app-dir>    # audit an installed artifact
```

It starts a real instance with a throwaway HOME and a throwaway `PI_*` root, then asserts the
throwaway HOME saw **zero writes**; any path that bypasses the variables shows up there as a
file and fails the command. The release container smoke already runs it as step 7.

## 8. Related

- [Install · isolated runs (including the full-home warning)](./install.md#isolated-runs-trial-versions-side-by-side-instances)
- [Local development · isolated runs](./local-dev.md#_9-running-in-an-isolated-environment)
- [Extension data layering (config / state / cache)](./ext-data.md)
- [Docker deployment](./docker.md)
