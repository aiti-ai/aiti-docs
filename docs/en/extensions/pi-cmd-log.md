---
title: pi-cmd-log
icon: 📜
description: Full command output logging for the pi coding agent — tee-captures the stream before the first filter of each pipeline, persists pi's truncation temp files, indexes per session, and a cmd_log_list tool to locate captured outputs. Configurable filter whitelist. Consumed by the aiti-cmd-log viewer; a /cmd-log TUI command browses, follows and opens them. A pi package.
---

# pi-cmd-log

> ❝ **The model sees tail's tail; the full stream lives here.** ❞

A pi plugin that records the **complete output** of bash tool calls with zero
intrusion — the model sees exactly the output it would see without it.

## Capabilities

- **tee capture (one per pipeline, before its first filter)**:
  `docker logs app 2>&1 | grep x | head -10` gets a tee only before
  `grep` — `head`'s input is a subset of grep's output, so it is not
  captured again. Builtin filters: `tail head grep egrep fgrep rg awk sed
  cut sort uniq jq wc`; add or disable your own. The tee is a bounded writer:
  everything passes through, but each log keeps at most
  `PI_CMD_LOG_MAX_TEE_BYTES` (default 100 MiB).
- **log header + separator**: each tee file starts with a comment header
  describing the command, then a `---` separator (the line above names the upstream command),
  then the raw byte stream; a binary capture is recovered by cutting there.
  The AI still sees only the narrowed output (context-efficient); the full
  stream stays on disk and can be inspected any time without re-running.
- **truncation persistence**: when pi truncates a long output to a /tmp temp
  file, the plugin copies it into the persistent store.
- **session index**: one JSONL line per bash call (original command / executed
  command / exitCode / duration / tee paths / truncated flag / preview);
  torn-line tolerant.
- **live registry**: a running command's tee paths are discoverable
  (aiti-cmd's follow window reads this).
- **`cmd_log_list` tool**: lists this session's captured bash outputs
  (finished and running) with their on-disk paths; the AI opens a path with its
  own file tool. The log header's separator line already explains the format,
  so no extra read tool is needed.

The rewrite uses the unbash AST parser with a conservative policy: process
substitution, `|&`, a pipeline whose head is itself a filter,
assignment/redirect-prefixed stages and unparsable input are left untouched
(still indexed; `wrapped === command` marks them). Command substitution and
backticks **are** supported (unbash reports absolute positions), and so are
heredocs: a tee is inserted only when its position is outside the heredoc
stream (before the first body or after the last closing delimiter); an
insertion that would land in the heredoc content is skipped.

## `/cmd-log` (TUI command)

The AI has the `cmd_log_list` tool; the person at the terminal has `/cmd-log`:

- `/cmd-log` — pick an entry, then an action (tail / open / show paths)
- `/cmd-log list [n]` — newest n entries as plain text (default 20)
- `/cmd-log tail [n]` — full-screen follow view driven by fs.watch change events (no polling): up/down scroll back, `r` reload, `q`/Esc close
- `/cmd-log open [n]` — open in `$EDITOR` (last 2 MiB with a note when larger)
- `/cmd-log path [n]` — the entry's on-disk paths
- `<n>` = the `#index` from the list; omitted = newest
- argument completion: typing `/cmd-log ` lists the verbs with their descriptions

In pi-web sessions the same data feeds the [aiti-cmd-log](aiti-cmd-log) viewer;
`/cmd-log` works anywhere pi runs, plain SSH terminals included.

## Install

- **automatic**: install the [aiti-cmd-log](aiti-cmd-log) pi-web extension
  (recommended);
- **manual**: `pi install npm:@aiti-ai/pi-cmd-log` (manifest `auto:false`;
  pi-web never installs it on its own).

New pi sessions pick it up on their next start.

If more than one copy is configured (an npm pin plus a local checkout, or the same package listed twice), only the copy named by the first matching `settings.json` `packages` entry registers; without such an entry the first loaded copy wins. The skipped copy logs one line and registers no hooks or tools, so `cmd_log_list` never collides. `AITI_PLUGIN_DUP_FORCE=1` loads every copy (debugging).

## Data

`<agentDir>/cmd-logs/` (override with `PI_CMD_LOG_DIR`), dirs 0700 / files
0600: `index/<sessionId>.jsonl` + `outputs/*.log` + `live/*.json` +
`bin/tee-capped.<hash>.mjs` (generated bounded-tee helper). Retention: index 7
days, outputs 500 MB total (newest 50 kept), live 24h; lazy cleanup triggered
by index writes, no polling. Delete the whole directory any time.

## Configuration

`<agentDir>/pi-cmd-log.json` (override with `PI_CMD_LOG_CONFIG`):

```json
{ "extraCommands": ["my-filter"], "disabledCommands": ["awk", "sed"] }
```

Effective set = (builtin ∪ extra) − disabled. Read once on the first bash call
per process, **never watched**: a running session keeps its set, the next one
picks up edits. A missing or malformed file falls back to the builtin
defaults. aiti-cmd-log's dock gear manages it graphically.

## Log format

```
# pi-cmd-log · tee #0 · <ISO time> · session <id>
# command: seq 100|grep 1|tail -5
# content after --- is the raw output of: seq 100|
---
<raw stream>
```

Cut after the first `---` separator line's newline to recover the original bytes;
command lines are `#`-prefixed, so they cannot fake a separator.

## Viewer

[aiti-cmd-log](aiti-cmd-log) (sidebar browsing + follow window, both segmented
per file with tab switching) and aiti-cmd's running list (`日志/tail` button).
