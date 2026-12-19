---
title: Process Tree (aiti-proc-tree)
icon: 🌳
description: Child-process tree manager — every process the pi-web ecosystem spawns (terminals, tunnels, subagents, external agents) with live CPU/memory and subtree stop; samples only while the panel is open
---

# Process Tree (aiti-proc-tree)

![子进程管理面板 (real feature panel)](/images/en/extensions/aiti-proc-tree.png)


With the pi-web host as the root, lists every child process the ecosystem spawns in a parent/child tree: terminals (aiti-cmd), tunnels (service-tunnels), subagents (pi-subagents, including attached active runs), external agents (agent-starter / ACP backends / bridged TUI) and host descendant processes.

## Features

- **Five-column table**: name (tree indented) / PID / CPU / memory / uptime; click a column header to sort (click again to flip the order).
- **Group folding**: host / terminals / external agents / subagents / tunnels; unrelated processes are neither sampled nor shown by default.
- **Detail drawer**: click a row for the full command line, working directory, whitelisted environment variables, socket/unit, TCP listening ports and parent/child processes; stop a single process or the whole subtree (TERM→KILL, second confirmation + audit).
- **Listening-port recognition**: every listening port is labelled with its protocol (http/https/tcp badge + page-title probe); with service-tunnels installed it also aligns the tunnel configuration (tunnel name/type/protocol/public URL). Ports are queried on demand (once when the drawer opens; zero cost in the sampling loop); missing or timed-out probe tools degrade to a visible hint and never block.
- **Wiring**: a terminal row's "open terminal" pops the matching aiti-cmd terminal; an external-agent row's "open session" jumps to its session; a tunnel row opens the service panel.
- **Sample only while open**: dock collapsed / float closed / page hidden stops sampling; there are no server-side timers (the same discipline as aiti-sysmon).
- **Sidebar dock block**: expanded, it is a compact read-only version of the same tree (groups + indentation + CPU, stats row on top); the header carries a process-count badge and an "open full panel" button; clicking a row opens the float (details and stop live there). A float opened from the dock returns to it when closed; closing via the dock header's ⋮ closes it for good (not restored after a refresh).

## Data sources

Registries from aiti-cmd-host / agent-starter / bridge-registry, the service-tunnels pid registration file, the pi-subagents async directory, plus the read-only `ctx.services` of four extensions (`aiti-cmd.procs` etc.). Linux samples `/proc` in two phases (full stat pass to build the tree, details only for the visible set); macOS uses `ps` (CPU is an average, marked ≈); Windows degrades (CPU shows —, kill goes through taskkill).

Memory/CPU are reported honestly per runtime: under Bun it reads heap/capacity/external from `bun:jsc`'s `heapStats()` (`process.memoryUsage()` is only nominally V8-shaped under Bun — heapTotal can lag behind heapUsed and arrayBuffers is always 0), hides fields without a meaningful equivalent, and labels the runtime and version instead of always saying node.

## Options

| Option | Default | Meaning |
| --- | --- | --- |
| Refresh interval (s) | 2 | Sampling interval while the panel is expanded (1–30) |
| Per-request cap (rows) | 200 | Truncated after CPU sort; 0 = no cap |
| Show unowned processes (read-only) | off | Debugging |
| Show other pi-web instances | off | Debugging |

## Safety

Before a kill the server recomputes the subtree and verifies: same uid, the protection list (init / extension host / pi-web CLI / other instances), and only recognized ownership; every kill is written to `state/kill-audit.jsonl`.
