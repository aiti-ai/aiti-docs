---
title: aiti-provider-usage
icon: 📶
description: Provider balance/quota lookup — 17 adapter ids (DeepSeek/OpenRouter/Z.AI/OpenCode Go/Kimi/Codex/Copilot/QwenAI Token Plan etc.), session info panel "remaining quota" section with the current session pinned on top, 5min TTL overview + manual refresh, event-driven zero polling, built-in console-session login (one-click device-code authorization)
---

# aiti-provider-usage

> ❝ **How much quota each provider has left, all on one panel.** ❞

![Models, quotas and secrets: balance, quota and multi-key management](/images/en/extensions/aiti-provider-usage.png)


Provider balance/quota lookup extension (pi-web defork B1 migration product): an adapter registry system + the session info panel's "remaining quota" section.

## Capabilities

- **17 adapter ids**: DeepSeek / OpenRouter / Z.AI(+CN) / OpenCode Go / Kimi Coding / OpenAI Codex / GitHub Copilot / Baseten / MiniMax(+CN) / Moonshot(+CN) / Vercel AI Gateway / SiliconFlow(+CN) / QwenAI Token Plan — declarative JSON adapters add one provider per line; complex window protocols (Z.AI quota window, OpenCode rate-limit state) get standalone adapters
- **sessionInfoPanel slot**: the whole balance section of the session info panel, current-session provider pinned at top expanded; severity-graded progress bars + window state (rate-limited/exhausted) + reset countdown
- **Overview aggregation**: 5min TTL in-process cache, concurrency 3, allSettled so one provider's failure doesn't drag the rest; manual refresh forces through
- **Multi-key rotation pool** (2026-09-18): when a provider carries `apiKeys[]` (≥2 enabled entries), pi-models-combo installs a local proxy and registers with a per-session dummy token — quota lookups instead read models.json's real key pool and query key by key, windows annotated per key (`Rolling · key-1`), single-key failures degrade to notes; keys with `enabled:false` are skipped
- **Console-session login** (2026-12-09): providers whose quota lives behind a browser session (QwenAI Token Plan) do not use an API key — a built-in login registry drives an OAuth device-code handshake (RFC 8628), the panel shows one-click "log in" and re-prompts automatically when the token expires; users never have to dig cookies out of a web console
- **OpenCode only recognizes Go**: `/zen/go/v1/usage` is the only usage endpoint OpenCode exposes to API keys (Go plan window); Zen's pay-per-use balance has **no API** (web console only, requires a logged-in session), so `opencode` / `opencode-zen` are not registered (no rows shown, and the Go window is not filed under Zen)
- **Zero-config auth**: the host loader aliases `@earendil-works/*` to the host node_modules; ModelRuntime.getAuth shares the same source as core
- **Feature switch**: `providerUsage.enabled` off → instant fall-back (upstream-identical shape = no balance section in the info panel)

## API (host-gated dispatch)

- `POST /api/extensions/aiti-provider-usage/overview` `{force?}` → overview of all providers
- `POST /api/extensions/aiti-provider-usage/query` `{providerId}` → single-provider detail report
- **Login family** (console-session providers):
  - `POST /api/extensions/aiti-provider-usage/logins` → registered login providers with state (`ok` / `login-required` + account + expiry)
  - `POST /api/extensions/aiti-provider-usage/login/start` `{loginId}` → `{ verificationUrl, expiresIn, intervalSeconds }`; the UI opens it in a new window
  - `POST /api/extensions/aiti-provider-usage/login/poll` `{loginId}` → `pending` / `ok` (credential persisted, overview cache invalidated) / `none`
- **`ctx.services` service outlet**: `provide "aiti-provider-usage.overview"` — three methods `overview(force?) / query(providerId) / invalidate()`, reusing the same TTL cache/concurrency gate and adding no new upstream request surface (consumers like model-wizard's balance health bar); silently absent when the bus is missing, REST as fallback

## Console-session login (provider integration guide)

A provider whose quota is only visible behind a browser session cannot ask for an API key. Integration is three steps:

1. **Register a login provider**: `lib/server/logins/<id>.ts`
2. **Throw the marker from the usage adapter**: `throw loginRequired(id)` when no token is usable
3. **Done**: the panel renders "{provider} · console login expired [Log in]" and the three host APIs drive the handshake

```ts
registerUsageLogin({
  id: "qianwenai-token-plan",           // login id shared with the adapter
  providerName: "QwenAI Token Plan",
  status: () => ({ id, providerName, state: "ok", expiresAt }),   // or "login-required"
  start: async () => ({ verificationUrl, expiresIn, intervalSeconds }),
  poll: async () => ({ status: "pending" }),                       // or "ok" / "none"
});
```

- **Generic UI**: the panel scans `query-failed` entries for the `USAGE_LOGIN_REQUIRED:<loginId>` marker and renders one login row per id; several providers can wait for login at the same time without interfering
- **Polling contract**: strictly the `intervalSeconds` returned by `start()`, chained `setTimeout`, 5-minute cap; no persistent polling, no background timers
- **Any token lifetime**: 30 minutes or 2 days behaves the same — `status()` reporting `login-required` brings the button back, and one click is all the user does
- **Credential storage**: `<configDir>/qianwenai-auth.json` (0600); the QwenAI implementation also reads the local `qianwen` CLI's encrypted store (AES-256-GCM + PBKDF2 260k rounds, machine-fingerprint derived; **verified on Linux, macOS and Windows**, so one CLI login is reused by the extension on every platform), so an existing CLI login needs no re-authorization. Several fingerprints are computed under different PATH environments and tried in turn — service processes run with a thinner PATH than a terminal, and trusting a single environment breaks decryption on some hosts
- **Fail honest**: missing login → `USAGE_LOGIN_REQUIRED:<id>`; other failures → `query-failed`, the row is hidden (no placeholder, no invented numbers)

### QwenAI Token Plan implementation notes

- The model key (`sk-sp-…`) authorizes inference only; quota requires the console session — the official docs state the same
- Chain: `access_token` → (`GenerateCLIAccessToken`) → cs-data bearer → three console APIs (`usage` / `subscription` / `quota-config`)
- The cs-data bearer is a **single-session token**: each issuance invalidates the previous one, so dev/prod sharing one OAuth token would knock each other out — the implementation uses an instance-shared file cache plus one automatic re-mint/retry on `NotLogined`
- Displayed: absolute monthly Credits (used / remaining / total / reset time) + plan + remaining days + expiry + auto-renew

## Provenance

Migrated out of the pi-web fork's `lib/provider-usage/*` (landed 2026-09-13); the core side was restored to upstream v0.9.1's original shape (`pi-web-defork-batch-2026-09-plan.md` §2).