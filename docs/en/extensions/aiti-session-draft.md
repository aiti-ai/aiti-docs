---
title: New Session Pad (aiti-session-draft)
icon: ✎
description: "Keep writing the next prompt while reading an old session — a floating/dockable pad for the next new session: paste screenshots, Ctrl+Enter to create & stay in the background, or hand the whole draft to the full new-session page"
---

# New Session Pad (aiti-session-draft)

> ❝ **You read in the old session; it keeps the next one ready beside you.** ❞

![The New Session Pad floating over a session: keep collecting the next prompt; the titlebar toggles "Open pad on New", bottom-right holds image / attachment / paste](/images/en/extensions/aiti-session-draft.png)

A permanent writing surface for "the next new session" while you read an old one. When the fresh composer has content and you open any old session, the draft is parked (`parked-new:<cwd>`) instead of disappearing; this extension shows that parked draft as an editable pad, so reading and preparing the next prompt do not interrupt each other.

The draft is not a copy: crash recovery, the next fresh composer and the pad all read and write the **same parked slot**.

## Opening and window shapes

- The "New Session Pad" button in the composer row / toolbar; the host's New entry points (sidebar New, phone top bar, `Ctrl+Alt+N`) also prefer it when the pad is available.
- **Floating window**: drag, eight-way resize, position memory, click-to-front (aiti-float contract).
- **Docked right** (a right file-dock tab) or **docked left** (a collapsible DockStack block).
- **Minimized** to a corner bar that keeps the count and the draft; **✕ closes** the window and the draft stays parked (no corner bar).
- **Small screens (≤640px) do not auto-follow**: opening an old session with an unfinished new-session draft does not pop the pad (full-screen there, it would cover the session); open it manually from the draft button. Desktop keeps the automatic pop-up.
- After a refresh it reattaches to the parked draft by the last cwd / minimized state.

## What it does

- **Paste or drop text and screenshots**: Ctrl+V, the paste button or drag/drop; up to 10 images, 10 MB each.
- **Toolbar buttons** (right of voice): image, attachment, paste from clipboard. Attachments follow the composer: images join the image strip, every other file uploads into the project's `.pi-attachments` and comes back as a file reference in the draft.
- **Open pad on New**: on by default (an ExtMan feature, also the titlebar checkbox). Turned off, the New entry points go back to the normal new-session page; manual pad opens, auto-follow and send/restore are unaffected.
- **Create & stay** (`Ctrl/Cmd+Enter`): no page switch, no flash. The host runs the same new-session pipeline as usual (preparers, composer gate/hooks, model/tool options, server checks) in the background, clears the draft on success and keeps the New Session Pad open.
- **Create & switch** (`Ctrl/Cmd+Shift+Enter`): opens the real new-session page and auto-submits there, so the reply is immediately visible.
- **Home**: every character and image goes back to the fresh composer, where all options are editable.
- **Selected content**: sending a selection to "New session" (aiti-msg-smart) also lands here.
- **Delayed send**: reuses the host's delayed-send control (countdown / exact time / repeat rules); the schedule task creates the session at the target time, so Create & switch is disabled while scheduled.
- **Top workspace + option bar**: the top row is the welcome page's workspace dropdown (dropdown only — no upload-workspace footer or branch/worktree picker); the bar below reuses the welcome page's controls for model, reasoning, backend and "survive restarts". Picks persist with the draft and inherit the chat on screen until edited; the background send inherits backend, model, thinking level, tool preset and detached hosting from the same source.
- Bottom-right of the editor: **× clear**, **🎤 voice input** (reusing aiti-ai-input's speech capability), **🖼 image**, **📎 attachment**, **📋 paste**.

## Shortcuts

| Action | Shortcut |
|---|---|
| Create & stay (send in the background, keep this page) | `Ctrl/Cmd+Enter` |
| Create & switch (open the new-session page and submit) | `Ctrl/Cmd+Shift+Enter` |
| Paste text / screenshot | `Ctrl/Cmd+V` (or the paste button) |

The placeholder hints at these entry points; a draft starting with `/` or `!` belongs to the real composer and can only go through Home or Create & switch.

## Data and contracts

- **Single source of truth**: the host's parked slot `parked-new:<cwd>` (storage owned by aiti-draft-keeper).
- Host client service `pi-web.newSessionDraft`: `get / write / add / openAt / clear / subscribe / openFullPage / sendAndSwitch / sendInBackground / getOptions / subscribeOptions / getWorkspaces / subscribeWorkspaces / capabilities`.
- Extension client service `aiti-session-draft.pad`: `add / open / openFor / getState / subscribe`, for other extensions (e.g. aiti-msg-smart) to route collected content.
- Composer surface marker `data-composer-surface="aiti-session-draft"`: aiti-ai-input anchors its suggestion bar and ghost text to the focused New Session Pad input.
- Pure client extension, no server hook; sending goes through host services and never around preparers or checks.

## Dependencies and toggles

- Required: pi-web with the `pi-web.newSessionDraft` client service (this repository's host).
- Optional enhancers: `aiti-float` (drag/resize/dock), `aiti-draft-keeper` (draft slots), `session-manager` (sidebar DockStack), `aiti-ai-input` (inline suggestions and voice).
- **Open pad on New switch**: ExtMan → New Session Pad → Feature management → `Open pad on New` (default on); the titlebar checkbox is a shortcut to the same setting.
- To turn it off: disable "New Session Pad" in the extension manager; New then returns to the normal new-session page.

## Known edges

- The detached checkbox of "Create & switch" still follows the new-session page's persisted preference; hosting inheritance is applied only on the background send path, which has no visible control.
- A draft starting with `/` or `!` cannot be sent in the background (it belongs to the real composer).
- The draft slot holds text and images only: attachments enter the draft as `.pi-attachments` file references, and real file attachments depend on the backend capability of the new-session page that sends them.
- Without the `pi-web.newSessionDraft` service the pad degrades to a local draft and does not pop up by itself.
