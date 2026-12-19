---
title: aiti-secret-vault (vault management UI)
icon: 🔑
description: pi-web management dialog for the encrypted secret vault — list/add/rotate/reveal/remove aliases, lock/unlock, switch between keyfile and OS-keychain unlock, and inspect which aliases are mounted per session. Values travel browser → local pi-web server → encrypted vault, never through the AI conversation.
---

# aiti-secret-vault (vault management UI)

> ❝ **Manage the vault in the browser; the AI only gets tokens.** ❞

![Secret Vault panel (real UI)](/images/en/extensions/aiti-secret-vault.png)


The pi-web management surface for `@aiti-ai/pi-secret-vault` (toolbar key icon → dialog).

## Dialog

**Vault tab**

- Entry table: alias, scope (global/project), description, tags, version, last use (**zero values**); each row shows its **masked token** under the alias
- Search box: alias / description / tag / scope / **token** — paste the `rsec_<hash8>` you saw in a chat to locate its alias (tokens are derived from the alias, so a token search equals an alias search)
- Add / rotate with a write-only value field (browser → local server → encrypted vault, never logged)
- Reveal: display + copy in this browser only (`cache-control: no-store`)
- Delete: two-step confirmation; mounted tokens become invalid (guarded)
- Bottom-left icon bar: lock/unlock, refresh and the unlock-mode switch (keyfile ↔ OS keychain; regenerates the master key and re-encrypts the whole vault, with confirmation). The top of the panel keeps status text only — on a phone the old text buttons ate a full row

**Sessions tab**

- Zero-value session records written by the pi extension: session id, cwd, landing mode, mounted alias names
- Answers "which session holds which alias" without exposing any value

## Looking up a masked value

`rsec_<hash8>` in the chat is a **placeholder**, not the password itself. To get the value back:

### 1. Search the token in the vault dialog

- Copy the token from the chat (the whole line works too — the search extracts the `rsec_` fragment)
- Toolbar key icon → **Vault** tab, paste it into the search box → the table narrows to the entry → **Reveal** shows the plaintext (or **Copy**)
- Tokens are derived from the alias (`fnv1a("vault:"+alias)`), so a token search equals an alias search; alias, description, tags and scope match as well. Each row prints its token under the alias for eyeball matching; the right-hand `matches / all` counter and the × button clear the query
- Vault-stable tokens only: purely session-scoped placeholders (pi-secret-mask session entries, entries created while landing is `plain`/`ephemeral`) are not in the vault and cannot be found this way → use method 2, or `/secret list` in the pi TUI

### 2. Ask the AI to write it to a file, then open the file in your terminal

- Just say "write XXX to a file" — let the AI pick the path
- Tool arguments are restored to the **real value**, so the file lands with plaintext (masking only rewrites text entering the model); open it in your terminal with an editor or `cat`
- ⚠️ **Delete the file when you are done** — plaintext on disk is another copy of the secret; and do not paste the content back into the chat (re-reading it into the context masks it again)

## API (same-origin, behind pi-web auth)

```text
GET    /api/extensions/aiti-secret-vault/status
GET    /api/extensions/aiti-secret-vault/entries
POST   /api/extensions/aiti-secret-vault/entries            {alias,value,desc?,tags?,project?}
DELETE /api/extensions/aiti-secret-vault/entries/:alias
POST   /api/extensions/aiti-secret-vault/entries/:alias/reveal
POST   /api/extensions/aiti-secret-vault/lock | /unlock
POST   /api/extensions/aiti-secret-vault/mode               {mode:"keyfile"|"keychain"}
GET    /api/extensions/aiti-secret-vault/sessions
```

All responses are `no-store`; values never enter server logs or the AI context.

## Dependencies

Server dependency `@aiti-ai/secret-vault-core` resolves from the aiti-extman-managed shared `node_modules`. The dialog follows the aiti-float contract; the 🤖 / 🔧 buttons are injected by the host.
