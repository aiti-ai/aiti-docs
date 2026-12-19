---
title: AI Input Enhancement (aiti-ai-input)
icon: ⌨️
description: Chat input box enhancement — L0/L1 two-layer autocomplete + favorite suggestions + 🎤 real-time ASR voice input (pluggable engines/hotwords/2-pass refinement) + dictation detection and repair
---

# aiti-ai-input

> ❝ **Before you finish typing, it has already guessed half of it.** ❞

![Input enhancer: typing a keyword pops up command and app suggestions](/images/en/extensions/aiti-ai-input.png)


Input enhancement extension for the AI chat input box (long-term keeper, not a temporary experiment).

### Autocomplete (L0 local instant → L1 AI)

Typing pauses 700ms with the cursor at the end → gray ghost text shows the next sentence (Tab/→ to accept, Esc/keep typing to cancel).

- **L0 local layer (zero-model, instant)**: first checks locally favorited prompts + session history inputs; the server `POST /complete mode=local` prefix-matches, and on a hit the gray text appears immediately with a ↦favorite/↦history badge, without calling the AI
- **L1 AI layer**: only when L0 misses does it make a small same-model request (gray text appears after 0.4–2s)
- **Governance**: extman feature management — `autocomplete.enabled` master switch · `autocomplete.localOnly` (L0 only, zero network egress) · `autocomplete.minChars` (minimum trigger length, default 3, CJK weighted ×1.5) · ctx three-tier context budget

### Favorite suggestions (suggest)

Typing a prefix in the input box pops a candidate panel:

- **Static sources first**: commands ⚡ rank0 + prompts 📌 rank1; when nothing matches, `aiFallback` serves as the fallback
- **Backend extension point**: `POST /providers {id,path,label,rank}` registers a suggestion source
- **`POST /suggest`**: aggregates provider results + strict filtering for short input (`suggest.looseLen` default 10)
- **⚡ one-click run**: feature `ai-input.suggestRun` default off (enable in extman)

### Primary send/continue variant menu (2026-12)

Long-press (touch) or hover (desktop) the composer's primary send/continue button → a variant menu appears: entries come from the host's `composerPrimaryVariants` slot (the host owns the gesture, the menu chrome and item rendering), and this extension maps its `composer.primaryVariants` string setting to them — comma-separated (ASCII or full-width), de-duplicated case-insensitively, capped at 8. Built-in tokens (`continue` / `confirm` / `reject`) use localized labels with a second-line hint; custom tokens are sent verbatim as the text. A picked entry is sent through the host's extension-send path and does not clear the composer.

### Delayed send (2026-12)

The alarm control in the new-session options row (next to "survive restarts"): give the first message a send time instead of sending it immediately.

- **Time and repeat**: first send time (second precision) plus a repeat rule — once, interval (minute/hour/day/week), daily, weekdays, weekly, or a cron expression; the button shows a compact target (`HH:mm:ss` same day, otherwise `MM-DD HH:mm`) and can be edited or cleared anytime
- **Becomes a scheduled task**: submitting does not send from this page; it creates an aiti-ai-schedule plan — a one-shot task runs as a fire-and-forget plan at the target time (it still runs after the page closes), and repeat rules become cron/interval plans with a startAt anchor
- **Carried with the message**: cwd, model, session backend and detach preference, plus image attachments; file attachments only go to backends declaring the fileAttachments capability (otherwise a notice says it is unsupported)
- **Validation and notices**: a target time already past → expired notice; creation success/failure each get a notice. The plan is executed by aiti-ai-schedule (creation fails when that extension is absent)

### Voice input (three layers)

**① Dictation detection + repair** (default off: `voice.fix` / `voice.indicator`)

1. Pure browser event-feature detection of voice/high-speed input (`beforeinput` inputType + rhythm), zero server dependency
2. On detection → a "🎤 checking and fixing transcription errors for you" marker bar above the input box, dismissible with ✕
3. On send, AI spelling repair for typos/transliterated words/repeated words, giving replacement suggestions only at ambiguous spots

**② 🎤 Real-time ASR (push to talk)** (two master switches `voice.enabled` / `toolbar.enabled`, default off; enable in extman)

Real-time streaming WS recognition + VAD auto segmentation (~0.7s) + pseudo-real-time sentence segmentation via SenseVoice + on release a 2-pass offline refinement (Qwen3-ASR).

**③ Pluggable ASR engines (asr-config.json)**

- **Self-hosted 8767** (FunASR / Qwen3 / GLM): true streaming + model-level hotwords
- **iFlytek**: local bridge 8768, true streaming
- **Baidu / SiliconFlow / Azure / OpenAI-compatible endpoints**
- Switch engines in the panel; keys are masked and only the last 4 characters are returned

### Hotwords / usage stats / self-healing

- **Hotwords**: the session-manager `hotwords` service auto-extracts per workspace and merges with the user lexicon (`user-hotwords.json` ≤500), pushing per-workspace biasing to 8767 recognition (hash key + 10min TTL debounce)
- **Usage stats**: the "Voice traffic statistics" tab in the right panel (`GET /asr/usage`)
- **8767 self-healing**: `/asr/ensure` launches it via the aiti-cmd runner PTY (circuit breaker 60s / dedup window 120s); `/asr/control start|stop|restart`
