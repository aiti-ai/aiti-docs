---
title: Message Intelligence (aiti-msg-smart)
icon: 💬
description: Message click recognition — paragraph/heading/code-line clicks → quote/copy/option popups + clause/line highlighting
---

# aiti-msg-smart

> ❝ **However well the AI says it, copying it is still a chore.** ❞

![The message smart-action popup: copy, quote, fill, new session, share](/images/en/extensions/aiti-msg-smart.png)


pi-web's **message click intelligence**: any piece of text in the chat can be quoted/copied/acted on with a click — the recognition capability and popup UI live entirely in this extension, and core only provides thin extension points (broadcasting paragraph clicks + passing through host capabilities).

## What it can do

- **Paragraph/heading/list/table-row clicks**: pop a card → copy / quote (full text or a single sentence) / option buttons (yes/no, A/B prefill)
- **Code block line clicks**: click a line → copy that line / quote that line + **clicked-line highlight** (accent selection ring, scroll-following)
- **Hover quote-single-sentence button** → **clause highlighting** circles the corresponding text in the original (similar to the inject selection ring)
- **Inline code click**: one-click copy of inline code + a small action layer (default "copy"; external providers can append actions)
- **Recognizers** (features can enable/disable them, managed by extman):
  - `recognizer.question`: closed-ended questions → yes/no, A/B option buttons (quote prefill)
  - `recognizer.file`: file/directory paths → 📂 open + 📁 locate (existence check, silent on 404); when the cwd misses, directories named in the same message become candidates too (trailing-slash dirs, file dirnames, extensionless paths; at most 6 hints, probed lazily in parallel and memoized). Candidate order: cwd → message dirs → external roots → self-name, and the open title shows the resolved full path (message scan capped at 200k chars)
  - `recognizer.url`: http/https links → 🔗 link confirmation (no direct navigation); local/LAN addresses can be exposed in one click via service-tunnels
  - `recognizer.summary`: any paragraph → copy full text / quote full text
  - `recognizer.selection`: text selection → popup copy / quote-reply (current session) / quote into a new session
  - `recognizer.fileExternalRoots`: when the primary cwd misses, resolves files across repos via aiti-git-trace's session-recognized repos / watched paths (optional dependency)
- **user messages**: a fixed 💬 quote inside the bubble (action area, no paragraph-click detection)

## Link confirmation and quick expose (service-tunnels)

http/https links in messages no longer navigate directly: the first click opens a confirmation area with the full URL laid out (only the password is masked when credentials are present; copy still yields the complete link), and "Open" is the second click that actually opens a new window.

- **Local / LAN addresses** (loopback, `10/8`, `172.16/12`, `192.168/16`, link-local, `*.local`, single-label host names, IPv6 ULA/link-local) additionally get an **Expose** button.
- **The expose parameter panel** reuses service-tunnels' capability model: all five modes (tunnel / proxy / both / portmap / ipv6), protocol, tunnel, auth provider, site, port, Base Path, dynamic tunnel/provider parameters, router mapping, IPv6 address, and whether to allow tunnel tool downloads.
- **Unauthenticated or tcp exposes** require an explicit risk acknowledgement; a private IP also requires "I confirm this address belongs to this machine".
- **After exposing**, result URLs are shown with the original path/query/hash composed back in (Base Path is not duplicated, the `?tk=` token is kept); clicking a result URL goes through the same confirmation.
- **Already-exposed ports** are listed with a stop button; the panel can also open the full service-tunnels UI for advanced configuration.
- **Without service-tunnels** link confirmation still works; only the expose entry disappears (`optionalDependsOn`, not a hard dependency).

## Architecture (boundary with core)

```
Page (markdown paragraphs/pre)            aiti-msg-smart (client bundle)
  └─ core thin extension points            └─ all business logic
     registerParagraphClick (broadcast)     Recognizers: question/file/url/summary
     handler.tags declares clickable tags   Popup cards: copy/quote/options/file/url
     (p/li/tr/h1-h6 + pre lines)            Overlay positioning: tr/pre fixed following scroll
     host-api: openFile/revealDir/appendText  Clause highlight / clicked-line highlight
     tip visual contract (hint copy provided by the extension)   Inline code click-to-copy (event delegation)
                                                                 URL confirm -> service-tunnels expose (optional)
```

core holds no recognition/decision/UI copy (i18n hints are moved out too); adding a new clickable scenario (e.g. headings) = the extension declares `tags` and it takes effect.

Action provider extension point: other extensions can register under the `msg-popover-action` / `inline-code-action` topics to append actions to the popups (e.g. aiti-cmd commands).

## AI self-management capability

> The AI can, for you: **understand popup behavior and recognition boundaries, and troubleshoot clicks not taking effect (first check the extension enabled + core sync).**

```yaml
ai:
  manage: true
  skills:
    - Troubleshooting "clicking a paragraph does nothing": extension loaded/enabled (/api/extensions/status) + whether core contains registerParagraphClick (unavailable if the production build lags behind)
    - Adding clickable semantic blocks: within the core CLICKABLE_TAGS candidates + declared in the extension's ph.tags (no hardcoding core business)
    - Popup positioning: tr/pre go through portal fixed (the extension manages anchorRect + scroll following itself); p/li/h go in-flow sibling
    - Quick-expose an internal address: http://127.0.0.1 / LAN IP in a message -> click the link -> Expose -> pick mode/tunnel/auth -> copy the result URL or open it after confirmation
  storage_dir: none (no server-side storage; only a resolve-roots read-only API, consuming the aiti-git-trace outlet in-process for cross-repo file resolution; optionalDependsOn aiti-git-trace / service-tunnels)
  page: direct clicks on chat message paragraphs/code blocks
```

## Recognition boundaries (narrowed decisions)

- **The code recognizer has been removed** (redundant with "copy full text"; tr cell `|` concatenation mis-triggers); path merged into file
- **Table cells (td/th) are not handled** — tr whole-row clicks already cover them
- Images/blockquote not done (nesting conflicts TBD)
