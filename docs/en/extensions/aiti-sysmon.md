---
title: Server Status Viewer (aiti-sysmon)
icon: 🖥️
description: "Server status viewer — sidebar dock panel for the pi-web host machine: CPU / memory / disk / network / temperature (systeminformation based)"
---

# aiti-sysmon (Server Status Viewer)

> ❝ **How busy is the server? One glance at the left sidebar tells you.** ❞

![System Status panel (real UI)](/images/en/extensions/aiti-sysmon.png)


A live status panel for the machine pi-web runs on: the "System status" dock block in the left sidebar shows **CPU / memory / disk / network / temperature / sensors** at a glance. Data comes from
[`systeminformation`](https://www.npmjs.com/package/systeminformation) (pure JS, zero native compilation, cross Linux / Windows / macOS).
npm package: [`@aiti-ai/aiti-sysmon`](https://www.npmjs.com/package/@aiti-ai/aiti-sysmon).

## Capabilities

- **OS header row**: hostname · distribution · kernel · uptime
- **CPU**: a large total-usage number + a 60-point mini history bar + per-core mini bars + loadavg + temperature (N/A with a configuration-guide link when unreadable)
- **Sensors**: a full chip-temperature list (lm-sensors style; on Linux it reads the kernel `/sys/class/hwmon` directly, no userspace tools needed) — k10temp/nvme/amdgpu/acpitz and everything else; values change color by threshold (≥70 amber, ≥90 red); the section is absent on non-Linux platforms
- **Memory**: RAM used/total bar + swap bar
- **Disk**: used/total bar per mount point (≥80% amber, ≥90% red; noisy mounts such as squashfs/loop/efivarfs are filtered out automatically)
- **Network**: per real interface (lo / docker bridges / veth are filtered out) live ↓/↑ rates + cumulative traffic, semi-transparent when not up
- **Bottom tool row**: pause/resume + manual refresh + quick interval switch (2s / 5s / 15s); all panel copy is bilingual (follows the host language)
- **Top-bar session-info CPU/memory chips**: the "session info" button in the top bar permanently carries two compact chips at the end of its content — `C8%` (CPU load) and `M89%` (memory usage) — in the same row and text flow as the host's in/out/cache/cost/context (gray by default, amber ≥70%, red ≥90%). Hovering the button adds one line to the tooltip: `system: CPU 12% · MEM 89% · 51.9 GB / 58.6 GB · swap 17.0 GB / 34.0 GB` (injected via the `meta.tooltip` contract; the long names and memory details live there). It is hidden when the sample is older than 90s, so stale values never mislead. Shown on wide viewports only (compact/mobile hides it); the extension manager's `topbarChips` turns it off entirely (off = zero rendering, zero sampling, and the tooltip line disappears too)

## How it works (zero resident overhead)

- **Server**: read-only snapshot API `GET /api/extensions/aiti-sysmon/snapshot` (panel) and a light API `GET …/brief` (top-bar chips: just two cheap cpu/mem reads with a 2s TTL, merged when the chips and the panel poll in parallel), **no background timers** — rate values
  (CPU usage %, per-interface bytes/s) are deltas computed by systeminformation between two calls, so the client's polling cadence is the sampling window;
  slow-moving data (disk 30s / OS info 10min / temperature 5s) is TTL-cached server-side, keeping each poll very cheap.
- **Client**: polls only while the panel is **expanded, the page visible and not paused** (top-bar chips: poll `brief` while the page is visible and `topbarChips` is on); collapsing or switching to a background tab stops sampling immediately (keep-alive included); the first frame mirrors the layout with a skeleton screen (pulse animation respects `prefers-reduced-motion`); the CPU mini history is the last 60 points in client memory, never written to disk.
- **Stack semantics**: same as the "Tasks" block — a refresh restores the default presence (collapsed); closing it with ⋮ for this session does not bring it back.

## Settings (extension manager)

| id | Type | Default | Meaning |
|---|---|---|---|
| `interval` | string | `3` | Polling interval in seconds while the panel is expanded (no sampling when collapsed or hidden); the top-bar chips share the beat |
| `showSensors` | boolean | on | Show the CPU temperature row + the sensor chip list (N/A with a configuration-guide link when unreadable) |
| `topbarChips` | boolean | on | Master switch for the top-bar CPU/memory chips (off = zero rendering, zero sampling; wide viewports only) |

## Temperature shows N/A? — about temperature sensors

CPU temperature and the sensor list read the kernel hwmon subsystem (`/sys/class/hwmon`, sysfs) — drivers such as AMD `k10temp` / Intel `coretemp` ship with the kernel, so **usually nothing extra is needed**. If CPU temperature is still N/A (driver not loaded / old kernel), install lm-sensors to probe and enable the drivers:

```bash
# Debian / Ubuntu
sudo apt install lm-sensors && sudo sensors-detect

# RHEL / Fedora / CentOS
sudo dnf install lm_sensors && sudo sensors-detect

# Arch
sudo pacman -S lm_sensors && sudo sensors-detect
```

Answer `YES` all the way through `sensors-detect` (it probes the temperature drivers the kernel offers), then verify:

```bash
sensors
# expect core temperature entries such as k10temp (AMD) or coretemp (Intel)
```

No pi-web restart needed — the panel shows the temperature on the next polling cycle (the temperature cache expires within 5s). The sensor list section (all chips) does not depend on the lm-sensors userspace tools; the kernel drivers alone decide which entries are readable.

> **Windows**: most machines cannot read core temperature directly (systeminformation commonly returns empty on Windows) and the panel degrades to N/A; vendor tools (Lenovo Vantage / HWiNFO etc.) can confirm the real temperature on some models. CPU/memory/disk/network are unaffected on Windows.

## Build and deploy (developers)

```bash
cd extensions/aiti-sysmon
npm install                 # vite for the client build
node tools/deploy.mjs       # build → copy to both instances → dependency reconcile → hot reload
node --test test/core.test.mjs
```

The server runtime dependency `systeminformation` is declared in `package.json` `dependencies` and installed into the shared web-root `node_modules` by aiti-extman reconcile.
