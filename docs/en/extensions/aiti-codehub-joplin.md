---
title: Joplin Work Items (aiti-codehub-joplin)
icon: 📓
description: Joplin notebooks / notes / todos as work items in aiti-codehub — a standalone third-party provider plugin registered at runtime via the Joplin Web Clipper API (read-only)
---

# aiti-codehub-joplin · Joplin Work Items Plugin

> ❝ **Notes are todos; todos belong on the board.** ❞

![Joplin as a CodeHub work-item source: the Joplin provider selected, notebooks as scopes, notes and todos listed by update time](/images/en/extensions/aiti-codehub-joplin.png)


Turns Joplin into a work-item platform for aiti-codehub: notebooks are projects, notes and todos are work items — viewed in the same panel as GitHub issues and other backends, and queryable by the AI tools (`aiti_codehub_*`) too.

## What it is

aiti-codehub exposes a runtime registration service (`aiti-codehub.provider`), so a platform can plug in **as a standalone extension** without changing a single line of aiti-codehub. This plugin is the reference implementation of that third-party path:

- A pure server-side extension with zero client bundle, registering a read-only `joplin` provider with aiti-codehub;
- It talks to the Joplin **Web Clipper API** (a loopback service on the desktop, `http://127.0.0.1:41184` by default);
- Startup order is handled through the extension service bus (`require` + `onChange`, zero polling); the plugin idles when aiti-codehub is absent and re-attaches automatically when either side reloads.

## Mapping

| codehub concept | Joplin |
|---|---|
| Work-item scope (project) | Notebook (`GET /folders`, hierarchical label "parent / child"), plus a virtual "All notes" scope |
| Work item | Note `type: note` / todo `type: todo` |
| Status | `is_todo && todo_completed > 0` → completed, otherwise open |
| Description | Note body Markdown; HTML notes render as sanitized rich text |
| Tags / extra fields | Note tags, source URL, due date |
| Open link | `joplin://x-callback-url/openNote?id=…` deep link to wake the desktop app |
| Tree badge | Open count + changes since last read (capped at 1000 per scope) |
| Filters | Keyword (the All notes scope uses Joplin's search engine), status, exclude completed |

## Configuration

1. **Joplin desktop**: `Tools > Options > Web Clipper` — enable the service and copy the token.
2. **aiti-codehub settings**: add a **Joplin** platform, paste the token, test the connection.

The API address must be loopback (the port may change; a remote Joplin Server speaks a different protocol and is not supported).

## Boundaries

- **Read-only** by design: tick completion / create notes in Joplin itself (the codehub work-item contract has no write path).
- Keyword search inside a given notebook is in-page local filtering (best effort).
- Resource references inside notes (`:/<id>` images) are not proxied in this version.

## Security

- The token lives server-side only (`providers/joplin.json`, 0600); the API never echoes it and error messages are redacted first.
- Joplin only accepts the token as a URL query parameter, so the plugin injects it at a single exit point and redacts it from every error.

## Dependencies and degradation

- `dependsOn: aiti-codehub` — the plugin idles when it is absent (the standard service-bus degradation), the panel simply loses one platform, and there are no leftover side effects.
- Configured instance data stays on the aiti-codehub side and comes back when the plugin is reinstalled.
