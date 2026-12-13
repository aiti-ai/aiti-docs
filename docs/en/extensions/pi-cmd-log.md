---
title: pi-cmd-log
icon: 📜
description: Full command output logging for the pi coding agent — tee-captures the stream behind | tail / | head, persists pi's truncation temp files, indexes per session, and a cmd_log_read tool for self-service readback. Consumed by the aiti-cmd-log viewer. A pi package.
---

# pi-cmd-log

> ❝ **The model sees tail's tail; the full stream lives here.** ❞

A pi plugin that records the **complete output** of bash tool calls with zero
intrusion — the model sees exactly the output it would see without it.

## Capabilities

- **tee capture**: `cat x | tail -10` is rewritten to
  `cat x | tee <log> | tail -10` before execution — the model still sees
  tail's 10 lines, the discarded 90 land on disk. Rewrites use the unbash AST
  parser with a conservative policy: heredocs, command/process substitution,
  `|&`, prefixed stages and unparsable input are left untouched (still
  indexed; `wrapped === command` marks them).
- **truncation persistence**: when pi truncates a long output to a /tmp temp
  file, the plugin copies it into the persistent store.
- **session index**: one JSONL line per bash call (original command / executed
  command / exitCode / duration / tee paths / truncated flag / preview);
  torn-line tolerant.
- **live registry**: a running command's tee paths are discoverable
  (aiti-cmd's follow window reads this).
- **`cmd_log_read` tool**: self-service readback of any historical command's
  full output; `id` accepts a toolCallId (or prefix), `latest` / `latest-N`,
  or an index number; readback order tee → persisted copy → pi temp → preview.

## Install

- **automatic**: install the [aiti-cmd-log](aiti-cmd-log) pi-web extension
  (recommended);
- **manual**: `pi install npm:@aiti-ai/pi-cmd-log` (manifest `auto:false`;
  pi-web never installs it on its own).

New pi sessions pick it up on their next start.

## Data

`<agentDir>/cmd-logs/` (override with `PI_CMD_LOG_DIR`), dirs 0700 / files
0600: `index/<sessionId>.jsonl` + `outputs/*.log` + `live/*.json`. Retention:
index 7 days, outputs 500 MB total (newest 50 kept), live 24h; lazy cleanup
triggered by index writes, no polling. Delete the whole directory any time.

## Viewer

[aiti-cmd-log](aiti-cmd-log) (sidebar browsing + follow window) and aiti-cmd's
running list (`日志/tail` button).
