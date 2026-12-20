---
title: Desktop app
icon: 🖥️
description: pi-web desktop - a thin Tauri shell, a Node launcher and a local pi-web server; three layers, installs, updates and uninstall per platform
tags: [guide, desktop]
---

# Desktop app

The pi-web desktop app puts the workbench in a native window: click the icon and it opens, no port to remember and no browser tab to find.

## Three layers

```text
┌─ L1 window shell  aiti-desktop-widget (Tauri 2 / Rust) ───────┐
│  window, tray, geometry memory, native dialogs, system info    │
├─ L2 manager JS  pi-web-desktop (Node) ─────────────────────────┤
│  discover/start/stop the local server, first-run install,      │
│  single instance, update staging                               │
├─ L3 backend  pi-web server (Next + extensions) + pi agent ─────┤
│  the workbench itself, listening on 127.0.0.1 only; the window  │
│  and any browser are its frontends                             │
└───────────────────────────────────────────────────────────────┘
```

| Layer | Component | Responsibility |
|---|---|---|
| L1 window shell | aiti-desktop-widget | window only: tray, resize, position memory, native dialogs |
| L2 manager JS | pi-web-desktop | lifecycle only: discover instances, start/stop, install, update, single instance |
| L3 backend | pi-web + pi | the workbench and agents, updated independently |

The installer carries L1 + L2; L3 comes from the pi-web already on the machine, or is installed on first run.

## Requirements

| Platform | Minimum | Notes |
|---|---|---|
| Linux | Ubuntu 22.04 / equivalent | needs `webkit2gtk-4.1`, `gtk3`, `libayatana-appindicator3` |
| macOS | 10.15 (x64) / 11.0 (arm64) | uses the system WKWebView |
| Windows | Windows 10 | uses WebView2; Windows 7 is outside Tauri 2's support |
| Runtime | Node.js ≥ 18 | needed by the launcher, not by the shell itself |

## Install

::: tip Requirements
Only Node.js ≥ 18. The shell itself does not need Node: without it the shell opens an install-instructions page instead of failing to start.
:::

:::: tabs#desktop-install

@tab Linux

Both x64 and arm64 are built (`amd64` / `arm64` for deb, `x86_64` / `aarch64` for rpm, `x64` / `arm64` for AppImage), all under the desktop tag on [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases):

```bash
sudo apt install ./pi-web-desktop_<version>_amd64.deb        # Debian / Ubuntu
sudo dnf install ./pi-web-desktop-<version>-1.x86_64.rpm    # Fedora / RHEL
chmod +x pi-web-desktop_<version>_x64.AppImage && ./pi-web-desktop_<version>_x64.AppImage
```

For arm64 use `_arm64.deb` / `-1.aarch64.rpm` / `_arm64.AppImage`.

@tab Windows

Download `pi-web-desktop-<version>-x64-setup.exe` or `-arm64-setup.exe` and run it. It installs per user; no administrator rights needed.

@tab macOS

Download `pi-web-desktop-<version>-x64.dmg` or `-arm64.dmg` (Apple Silicon), open it and drag `pi-web-desktop.app` into Applications.

![macOS dmg install window: drag pi-web-desktop onto Applications to install](/images/en/guide/desktop-dmg.png)

Unsigned/unnotarized builds are blocked by Gatekeeper on first open: right-click → Open, or run
`xattr -d com.apple.quarantine /Applications/pi-web-desktop.app`.

@tab npm

```bash
npm install -g @aiti-ai/pi-web-desktop
```

@tab Portable

Extract the `tar.gz` / `zip` and run the shell directly:

```bash
usr/lib/pi-web-desktop/aiti-desktop-widget --app usr/lib/pi-web-desktop/app.json --close-to-tray
```

::::

## First launch

1. The launcher discovers pi-web instances already running on this machine at runtime (no guessed ports: it scans local listeners and probes their identity)
2. No usable instance → it starts one with the machine's Bun or Node (port 30141 by default), or guides you through installing pi-web
3. The window then shows the usual pi-web page; closing can hide to the tray and a second launch reuses the open window


## Launcher console

The main window is the launcher: runtime and pi-web versions plus the device name at the top, five blocks below.

| Area | What it does |
|---|---|
| Service | Local pi-web status, port and PID; start / stop / restart / open; log tail (refresh, copy) |
| Instances | Add, edit, remove, enter and stop local or remote instances; running instances are detected |
| Updates | Launcher / shell / pi-web version comparison; check, download + sha256 verify, apply; stable / next channel |
| Doctor | One click checks runtime, pi-web, port, state directory, app.json, desktop version, network and login autostart; each row has a fix and the report can be copied |
| Settings | Runtime preference, default port, start at login, update channel, language, device name |

- With no Node/Bun, the Doctor runtime row becomes an install guide: automatic where it can, a command where elevation is needed.
- Start at login starts the local server only, never a window.
- The device name shows up as `desktop@hostname` (the prefix is editable) in the device-pair list.
- Installs and updates appear at the top with progress, log and a Cancel button.

## Tray

Right-click the tray icon: Show / Hide, Launcher, Start server / Stop server / Restart server, Check updates, Quit.
Labels follow the system language (`app.json` carries the dictionaries).

Started from the desktop menu, closing the window only hides to the tray and the server keeps running; the tray's Quit really ends it. The service items are executed by the launcher - the shell never kills processes itself.

## Updates

The desktop app and the pi-web server **update independently**, with no shared version:

- pi-web itself: see [Update](/en/guide/update.md)
- desktop app: Update center → "Desktop app" section, which can stage a package; applying depends on the install shape (below)

| Install shape | How it updates |
|---|---|
| npm / bun global | the launcher runs the package manager |
| deb / rpm / AppImage / NSIS / dmg | stage, then the section prints the matching install command; quit the app before replacing |

Command line:

```bash
pi-web-desktop --update-check    # compare versions (JSON)
pi-web-desktop --update-stage    # download + sha256 verify
pi-web-desktop --update-status   # what is staged
pi-web-desktop --update-apply    # apply (automatic where possible, otherwise prints the command)
```

No polling, no background checks, no automatic restart.

## Uninstall

| Format | Uninstall |
|---|---|
| deb | `sudo apt remove pi-web-desktop` |
| rpm | `sudo dnf remove pi-web-desktop` |
| AppImage | delete the `.AppImage` file |
| tar.gz / zip | delete the extracted directory |
| Windows | Settings → Apps → pi-web-desktop, or `uninstall.exe` in the install directory |
| macOS | delete `/Applications/pi-web-desktop.app` |
| npm | `npm uninstall -g @aiti-ai/pi-web-desktop` |
| bun | `bun remove -g @aiti-ai/pi-web-desktop` |

Sessions and configuration do not live in the install directory, so uninstalling the package keeps them.

## Design philosophy

- **Thin**: the shell uses the system WebView (Tauri), never bundling Electron/Chromium - the installer is a few MB
- **Minimal**: every user machine already has Node/Bun and a browser, so no runtime is bundled; when something is missing the app guides instead of growing the installer
- **Separated**: the pi-web server and the desktop app are two independently updatable things; the desktop never pins a pi-web version
- **Explicit**: no polling, no silent privilege escalation, fixed verbs, stage before apply

## FAQ

- **It opens an instructions page**: Node.js is missing. Install Node ≥ 18 and reopen.
- **The tray icon is gone**: Linux needs `libayatana-appindicator3`, or the desktop environment hides the tray.
- **I want to connect to a remote pi-web**: `pi-web-desktop --url https://your-host/` (a non-local address enables remote mode with reduced capabilities).
- **Where are the logs**: `<state>/logs/`. On Linux `~/.local/state/pi-web-desktop`, macOS `~/Library/Application Support/pi-web-desktop`, Windows `%LOCALAPPDATA%\pi-web-desktop`.
- **Update download fails (sha256 mismatch)**: the published manifest does not match the assets on GitHub (they were re-uploaded). Check again; if it persists, install manually from [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases).
- **Port already in use**: the Doctor's "Server port" row names the process; change the default port or stop it.
- **I want a detailed report**: Doctor → "Copy report" produces a redacted Markdown summary.

