---
title: IM Channels (aiti-channels)
icon: 📮
description: IM channel integration + a full frontend shell for cc-connect — hosts the cc-connect process, a six-tab management panel, a five-step bot wizard (with Model/Backend selection), live chat, and mobile remote control
---

# aiti-channels

> ❝ **AI shouldn't be locked inside a web page — DingTalk/Feishu/WeChat are all its windows.** ❞

IM channel integration extension: hosts the cc-connect process and gives cc-connect a full frontend shell. Platform schemas cover 14 kinds: dingtalk / feishu / wechat / telegram / discord / slack / line / qq / qqbot / wecom / matrix / webex / yuanbao / googlechat.

## Panels (six tabs)

- **Overview**: state-driven onboarding — the next step follows the instance's real state (not installed → install, not running → start, no bots → open the wizard, unbound → diagnose, all ready → phone access / chat)
- **Bots**: one row per bot (= one cc-connect project, 1:1) + a **five-step wizard** (basics → platform → credentials → apply → verify, all inside the tab; the apply action is reload or restart depending on how the bot was created) + **Model/Backend selection** (piweb: pi-web model catalogue and session backend; CLI agents: free-text `agentOptions.model`) + inline project settings (heartbeat / work dir / model) + reply granularity
- **Chat**: bridge WebSocket live stream + session management (outbound send / delete) + message log
- **Automate**: cron schedules / Providers (37 presets, activated per project) / Skills (installed matrix + preset market place, one search box)
- **System**: install/update (justget, github + gitee), process hosting (systemd transient unit + adopting external processes), global settings, bulk config generation (with an explicit whole-file overwrite warning), instance log (journald or file tail)
- **Native console**: embeds cc-connect's own admin UI (URL derived from the page host by swapping in the `cc.` subdomain, or an explicit `adminOrigin`)

## Onboarding

- **Bot wizard** is the only creation path: QR sign-in (WeChat/Feishu/Lark via cc-connect's official device flow — credentials are filled back into the form, never stored on its behalf) or a token form rendered from the platform schema; create → apply → verify in one pass
- **Channel health**: platform connection state, `allow_from` whitelist and heartbeat, read live through the management API
- **Phone-card column (service-tunnels)**: the mobile access card's right column reads this extension's `/bots` + `/bot-meta` and lists the bound bots plus a chip per platform; clicking a chip opens this panel on the Bots tab with that platform preselected (the lazy client is materialized first). Without this extension — or with the instance stopped — the whole column hides and the card keeps its original single-column layout

## Agent backend (ACP)

- **Resident ACP server in pi-web**, one endpoint per instance: POSIX = Unix socket; **Windows = TCP (127.0.0.1, port derived per instance in 29000-29999) alongside a named pipe** — on Windows the cc-connect piweb agent dials `tcp://` directly, so the native chain has no child process
- The cc-connect-side connector (a few KB, stdio ⇄ endpoint forwarding) stays as a fallback; the POSIX native chain dials the unix socket directly
- Reverse human gate: `session/request_permission` → an approval card in the IM thread
- Mobile remote: the QR deep link carries the current session (`?session=<id>`); signing in on the phone takes over the conversation

## Hosting and operations

- **Process hosting**: Linux systemd transient unit (cgroup tree kill); Windows CIM/taskkill; external processes (hand-written unit / nohup) can be adopted into panel hosting with one click
- **Outbound API**: management API channel (`projects/{name}/send` for text), attachments over socket/TCP; the `aiti-im-list` / `aiti-im-send` agent tools use the same channel (off by default — enable `agentTools.enabled` in extman)
- **Config generation**: bulk form → config.toml (backup before write, explicit confirmation before overwrite, tokens never rotated); day-to-day work goes through the wizard
- **Multi-instance**: every instance has its own config/dataDir/endpoint; the default instance is protected and cannot be deleted
