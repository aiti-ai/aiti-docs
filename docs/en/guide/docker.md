---
title: Docker deployment (official image)
icon: container
description: Deploy with the official aitiai/pi-web image - core/full choice, volume persistence, ports and env vars, reverse proxy, upgrades and operations
tags: [guide, docker, deploy, pi-web]
---

# Docker deployment (official image)

Don't want to install Node/npm? Run the whole workbench from the official image: one container holds **pi-web + all built-in extensions + the pi engine + Node/git + aiti-bridge**; the `full` variant adds the web desktop (noVNC, Chrome/CDP), speech and tunnels. The image is published on [Docker Hub](https://hub.docker.com/r/aitiai/pi-web) (same version as GitHub Releases) and mirrored tag-for-tag to Aliyun ACR for faster pulls in China: `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web`; there is also a GHCR source [`ghcr.io/aiti-ai/aiti-ai`](https://github.com/aiti-ai/aiti-ai/pkgs/container/aiti-ai) - same versions and content as Docker Hub (core/full variants, identical tags).

## 1. Quick start (docker run)

```bash
docker run -d --name aiti --init \
  -p 30142:30142 \
  -v aiti_data:/opt/aiti/data \
  -v aiti_agent:/opt/aiti/agent \
  -v ~/my-project:/workspace \
  -e PUID=$(id -u) -e PGID=$(id -g) \
  -e TZ=Asia/Shanghai \
  aitiai/pi-web:core
# open http://localhost:30142 in a browser
```

> **Slow pulls in China?** Swap the image for the Aliyun registry, tags are identical to Docker Hub:
> `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:core` (ACR mirrors every release).
>
> **ARM host (Apple Silicon Linux / ARM cloud VM)?** All three image channels (Docker Hub / ACR / GHCR) currently ship linux/amd64 only - add `--platform linux/amd64` to run under emulation (with a performance cost).

- Two named volumes carry all state: `aiti_data` (extension runtime data) and `aiti_agent` (pi sessions / model config) - **upgrading the image does not lose data**;
- `-v ~/my-project:/workspace` mounts a host project directory; the container uses it as the default startup workspace;
- `PUID`/`PGID` match the host user so mounted directories stay writable without permission errors;
- First start: sidebar "select project → use the default directory" (i.e. `/workspace`) → "new session" → bottom "Settings" to configure model keys → start chatting.

## 2. Choosing an image

| | `core` | `full` |
|---|---|---|
| Size | ~2.1GB | ~7.8GB |
| pi-web + built-in extensions + pi engine + justget + bridge | ✅ | ✅ |
| GUI (Xvfb/VNC/noVNC/Chrome+CDP) | — | ✅ |
| ASR speech recognition (funasr, :8767) | — | ✅ |
| TTS edge-tts / web terminal ttyd (:7681) | — | ✅ |
| Tunnels cloudflared/ngrok/frpc | — | ✅ |
| Minimum memory | 1GB | **8GB** (full + speech; 2-6GB will OOM) |

- Version tags: `aitiai/pi-web:v<version>-{core,full}`; rolling tags: `core` / `full` / `latest`;
- Aliyun ACR mirrors the same tags: `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:v<version>-{core,full}` (synced tag-for-tag with Docker Hub);
- GHCR source: `ghcr.io/aiti-ai/aiti-ai` - same versions and content as Docker Hub (core/full variants), identical tags: `v<version>-{core,full}` / `core` / `full` / `latest`;
- All three image channels (Docker Hub / ACR / GHCR) currently ship linux/amd64 only; on ARM hosts add `--platform linux/amd64` to run under emulation (with a performance cost);
- The extra `full` phases are controlled by `AITI_PHASES` (see §5).

## 3. Data persistence (volumes)

| Mount | Content | Recommendation |
|---|---|---|
| `/opt/aiti/data` | Extension runtime data (config store / indexes / cache) | Named volume |
| `/opt/aiti/agent` | pi session JSONL / models.json / mcp-cache | Named volume (**the lifeline - always persist it**) |
| `/workspace` | Workspace (default startup cwd; pi sessions are grouped by project) | Bind-mount a host project directory |
| `/home/aiti/.pi` | **Optional**: inherit the host pi config | First run adopts auth.json/models.json; settings.json is merged with built-in defaults (user keys win) |
| `/opt/aiti/extensions` | Extension code | **Do not mount** - it belongs to the image layer and refreshes with the image |

> ⚠ **Mount sub-paths of `/opt/aiti` only; never mount the whole `/opt/aiti` root**: a named volume is populated on first use and then shadows the new image - mounting the root means extensions never update after an image upgrade.

## 4. Ports

| Port | Service | Default |
|---|---|---|
| 30142 | pi-web main UI | Must be mapped |
| 8777 | aiti-bridge (page injection / MCP / agent REST) | Map when using an external agent / injection |
| 8767 | ASR WS/HTTP (full) | On by default in full; map as needed |
| 6080 | noVNC web desktop (full) | Loopback only, map as needed |
| 5900 | VNC (full) | Loopback only |
| 9222 | Chrome CDP (full) | Loopback only |
| 7681 | ttyd web terminal (full) | Loopback only |

`AITI_PIWEB_PORT` / `AITI_BRIDGE_PORT` can change the container-side ports (rarely needed). GUI/CDP/RDP/tunnel ports are not mapped by default (secure default); add `-p` when needed.

## 5. Common environment variables

> The full list of directory and path variables (with defaults and isolation semantics) is in [Environment variables: directories and paths](./env-vars.md).

| Variable | Default | Description |
|---|---|---|
| `AITI_PHASES` | `piweb,bridge` | Comma-separated: `piweb,bridge,gui,asr,term`. gui/asr/term are implemented only in full (core logs and skips) |
| `PUID`/`PGID` | 1000 | Runtime uid/gid (match the host user). ⚠ Do not use `UID` (bash read-only builtin) |
| `TZ` | UTC | e.g. `Asia/Shanghai` |
| `AITI_MODE` | auto | `core`/`full`/`auto` (from image layer markers); setting core on a full image downgrades to the base phases |
| `AITI_DEV` | 0 | `1` = mount sources and run `next dev` with hot reload (development mode) |
| `AITI_GUI_SIZE` | 1920x1080x24 | Virtual display resolution (full) |

### Domain / reverse proxy

| Variable | Description |
|---|---|
| `PI_WEB_ALLOWED_HOSTS` | Trusted hostnames (comma-separated) - proxy domains **must** be listed or the request gets 403 |
| `PI_WEB_BASE_DOMAIN` | Base domain (`host:port`) used to build service-tunnels exposure URLs |
| `AITI_BASE_URL` | Public base URL of aiti-devtools injected pages / MCP (set it to your proxy URL) |
| `API_ALLOW_ORIGINS` | Bridge CORS (`*` or explicit origins; needed when the proxy domain differs from the origin) |
| `PI_WEB_EXTRA_EXTENSIONS_DIRS` | Extra extension directories (container paths, comma-separated; pair with `-v` to mount user extensions) |

Reverse proxy example (domain → `127.0.0.1:30144`, bridge → `18777`):

```bash
docker run -d --name aiti --init \
  -p 127.0.0.1:30144:30142 -p 127.0.0.1:18777:8777 \
  -e PI_WEB_ALLOWED_HOSTS="pi.example.com,aiti.pi.example.com" \
  -e PI_WEB_BASE_DOMAIN="pi.example.com:8443" \
  -e AITI_BASE_URL="https://aiti.pi.example.com:8443" \
  -e API_ALLOW_ORIGINS="*" \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  aitiai/pi-web:core
```

With a `*.pi.example.com` wildcard and a wildcard certificate, adding subdomains needs no extra work; Hosts not listed in `PI_WEB_ALLOWED_HOSTS` stay rejected with 403 (the Host gate remains).

## 6. One-command docker compose

Prefer an orchestration file? The repo's [`docker/compose.yaml`](https://github.com/aiti-ai/aiti-ai/tree/main/docker) implements the same configuration:

```bash
git clone https://github.com/aiti-ai/aiti-ai
cd aiti-ai && docker compose -f docker/compose.yaml up -d
```

compose runs the `full` image by default (`AITI_MODE: full`) and maps only 30142/8777 (GUI and other ports are commented out; enable as needed); volumes match the docker run above.

## 7. full variant feature overview

| Feature | Entry point |
|---|---|
| Web desktop | noVNC `:6080/vnc.html` (RFB via websockify→x11vnc→Xvfb) |
| CDP debugging | Chrome `:9222` (headful, profile under `/opt/aiti/data/chrome-profile`) |
| Voice input | ASR `ws://<host>:8767/ws/stream` (streaming) / `/voice/quick` (quick) / `/voice/transcribe` (accurate) - the aiti-ai-input extension wires it automatically |
| Read aloud | edge-tts installed; enable the `tts.edge` feature in the aiti-ai-speek extension |
| Web terminal | ttyd `:7681` |
| Tunnels | `cloudflared` / `ngrok` / `frpc` available in the container (ngrok needs your own authtoken) |
| Download helper | `justget <url> -o <file> -m <mirror-url>` races multiple sources |

## 8. Upgrade and operations

```bash
docker pull aitiai/pi-web:latest        # ① pull the new image (in China: registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:latest, or ghcr.io/aiti-ai/aiti-ai:latest)
docker stop aiti && docker rm aiti      # ② remove the old container (volumes are kept)
# ③ recreate the container with the original command → data comes from the same named volumes, extensions refresh with the image
```

```bash
docker logs -f aiti                     # logs (extension readiness / bridge / banner)
docker exec -it aiti bash               # shell into the container (user aiti, passwordless sudo)
docker stats aiti                       # resources
docker inspect aiti --format '{{.State.Health.Status}}'   # healthy = OK
docker volume rm aiti_data aiti_agent    # delete the data too (careful)
```

- **Graceful stop**: `docker stop` exits in about 1s (the entrypoint forwards signals to each service);
- Maintainer build/smoke/E2E notes: the repo's [`docker/`](https://github.com/aiti-ai/aiti-ai/tree/main/docker) manual §8.

## 9. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Container restart loop | Check the first error in `docker logs`; usually a port conflict or volume permissions (match PUID) |
| Reverse proxy 403 | The domain is not in `PI_WEB_ALLOWED_HOSTS` |
| `/api/models` 403 | Expected - only existing session cwds are allowed; use `/api/home` for health checks |
| x11vnc connects but the screen is blank / very slow | NOFILE deadlock - do not raise `AITI_GUI_NOFILE`; use the image's own 50-gui-start |
| CDP 9222 unreachable | Chrome needs `--user-data-dir` (136+ ignores CDP on the default profile) and the first-run EULA must be skipped - both handled by the image |
| ASR first response is slow | Lazy model loading (full pre-downloads models; switching models downloads incrementally) |
| OOM | full + speech needs ≥8GB memory (2-6GB OOMs in practice) |
| arm64 | No official Chrome (no CDP; the rest of the download layer is ready) |

## Further reading

- The complete image manual (multi-language): the repo's [`docker/README.md`](https://github.com/aiti-ai/aiti-ai/tree/main/docker) ([Chinese](https://github.com/aiti-ai/aiti-ai/blob/main/docker/README.zh-CN.md));
- compose one-command: [`docker/compose.yaml`](https://github.com/aiti-ai/aiti-ai/blob/main/docker/compose.yaml);
- Installation overview: [Installation](./install.md); update cadence: [Update](./update.md).
