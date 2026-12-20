---
title: aiti-cmd-log
icon: 📜
description: Browse the full output of bash commands — the part the filters discarded and pi's truncated long output; a sidebar panel per session with per-file tabs, an independent tail -f follow window for running commands with download, and a capture-filter settings card; chat-card Log / download / duration estimate (long-command history, success/failure split, expected finish). Installing it auto-provisions the pi-cmd-log plugin.
---

# aiti-cmd-log

> ❝ **The part tail ate is still here.** ❞

![命令日志面板 (real feature panel)](/images/en/extensions/aiti-cmd-log.png)


`aiti-cmd-log` is the pi-web viewer for the on-disk store of the
[pi-cmd-log](pi-cmd-log) pi plugin. Read-only. When the agent debugs with
`cmd | tail -10`, the discarded stream is lost forever — this extension brings
it back. Every detail is inspectable later without re-running the command.

## UI

- **Sidebar panel (command log dock)**: pick a session → command list (exit
  code, duration, tee size, truncated badges) → full output of one command;
  windowed reads, so GB-sized logs never load whole. With several tee files
  the output area switches per file via **tabs** (`#0 <name>`, `#1 …`); a
  single file shows no tabs. The active tab shows its full path and size.
- **Capture settings card**: the dock gear (⚙) toggles builtin filter
  commands, adds/removes custom ones, and saves to
  `<agentDir>/pi-cmd-log.json` (new pi sessions pick it up; running ones keep
  their set).
- **Follow window (tail -f)**: the `日志/tail` button on aiti-cmd's running
  rows opens an independent floating window following a command's on-disk
  full output while it runs, with download. The follow stops by itself when
  the command ends; the window never auto-opens. Per-file tabs as well
  (archive and live modes).
- **Chat bash-card actions**: `Log`, download and `Est` all render from this
  extension's client through the host's generic `toolCallActions` slot (the
  host only passes command / session / cwd / run state; it calls no extension
  service). `Est` appears only while the command runs and past the
  long-command threshold.

## Long-command timing & estimate

- **Source**: pi-cmd-log's session index (already carries cwd, full command,
  durationMs, exitCode) — no new record format and no plugin change.
- **Long runs only**: at or above the threshold (20s by default, configurable).
- **Success and failure split**: failure count, shortest, longest and total are
  aggregated separately; the **average counts successes only** and a failure's
  duration never enters it.
- **Estimate**: `min(success average × 1.2, longest successful run)`; no
  estimate without a successful sample.
- **Estimate window**: run count, shortest, longest, average and total, the
  failure line, expected finish and remaining time; when the command ends (the
  full log's `fulllog-end` event is reused) the clock stops and the stats are
  re-read.
- **Recent runs**: 10 kept by default, configurable (0–100), oldest dropped
  first (only the display list is capped; aggregation still uses every run).
- **Configuration**: the command log settings card, or `longMs` /
  `recentLimit` in `<configDir>/timing.json`; the `AITI_CMD_LOG_LONG_MS` /
  `AITI_CMD_LOG_RECENT_LIMIT` environment variables win.
- **API**: `POST /api/extensions/aiti-cmd-log/timing` (`{cmd,cwd,toolCallId}`),
  `GET/POST /api/extensions/aiti-cmd-log/timing/config`.

## Auto-provisions pi-cmd-log

Installing this extension materializes the vendored pi-cmd-log plugin into
`<agentDir>/extensions/pi-cmd-log` at startup, so every pi session (TUI and
pi-web) starts recording. Opt out via
`<configDir>/plugin-provision.json` → `{"disabled": true}` or
`AITI_CMD_LOG_NO_PLUGIN=1`. Without this extension neither is installed — the
plugin's npm manifest entry ships `auto:false`, and the pi-web npm package
does not include this extension (not in the default bundle yet).

## Integrations

- **pi-cmd-log**: the data source (tee capture / truncation persistence /
  session index / cmd_log_list tool, plus the /cmd-log TUI command);
- **aiti-cmd**: running rows open the follow window via the
  `aiti-cmd-log.openFullLog` client service; the full-log API and live frames
  for running commands are served by aiti-cmd (window data carries
  `segments`);
- **capture config**: `GET/POST /api/extensions/aiti-cmd-log/capture-commands`
  reads/writes pi-cmd-log's filter configuration (atomic write, 0600);
- **host chat card**: provides the Log / download / estimate actions through
  the generic `toolCallActions` slot (the host passes data only; buttons and
  windows live here);
- **standalone**: with neither present, the sidebar panel still browses any
  existing `cmd-logs` store.

## Data & privacy

Read-only over `<pi agent dir>/cmd-logs` (override with `PI_CMD_LOG_DIR`);
0700/0600, local-user only; delete the store any time — it is regenerable.
Command output may contain secrets or internal addresses; the pi-cmd-log plan
doc carries the full risk assessment.
