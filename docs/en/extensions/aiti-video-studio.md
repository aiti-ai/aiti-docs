---
title: aiti-video-studio (video studio)
icon: 🎬
description: Deterministic scene.json replay to demo video — browser/desktop capture, TTS narration, cursor/overlays, transitions, subtitles and multi-format export.
---

# aiti-video-studio (video studio)

> Write the scene once, replay it forever.

**Chinese narration with polyphone disambiguation**: before synthesis, narration text is rewritten by [tts-polyphone](../../extensions/tts-polyphone.md) to same-sound stand-ins (`一行代码` reads háng, `行数` reads háng) while subtitles and on-screen text keep the original wording — see [Pronunciation disambiguation](#pronunciation-disambiguation-pronounce).

> 🟡 **Internal beta**: not distributed with releases and not on npm; currently deployed from the experimental source only (dev instance recommended). Interfaces and behavior may change — wait for an official release before production use.

Scenes are deterministic `scene.json` scripts. Video Studio records them, adds TTS
narration and composes a final video; runtime recording and composing do not call AI.

## Feature tour video

<video controls preload="metadata" playsinline poster="https://video.aiti.pw/en/feature-tour-showcase/poster.jpg" style="width:100%;border-radius:12px">
  <source src="https://video.aiti.pw/en/feature-tour-showcase/video.mp4" type="video/mp4">
  <track kind="captions" src="https://video.aiti.pw/en/feature-tour-showcase/subtitles.en-US.vtt" srclang="en-US" label="English" default>
</video>

[Video page](https://video.aiti.pw/en/feature-tour-showcase/) · [中文版](https://video.aiti.pw/feature-tour-showcase/) · [Source assets & scene.json](https://video.aiti.pw/en/feature-tour-showcase/?source=1)

### 3D code-rendered films and interactive explorer

A procedural Forbidden City model built with `surface: "film"` + Three.js — one scene source drives both the deterministic rendered films and a free-camera web explorer:

- Dusk film: [video.aiti.pw/en/forbidden-city-3d/](https://video.aiti.pw/en/forbidden-city-3d/) · [中文](https://video.aiti.pw/forbidden-city-3d/)
- Snow film: [video.aiti.pw/en/forbidden-city-snow/](https://video.aiti.pw/en/forbidden-city-snow/) · [中文](https://video.aiti.pw/forbidden-city-snow/)
- Interactive 3D explorer (free camera, landmark cards, dusk/snow toggle): [demo.aiti.pw/forbidden-city-3d/?lang=en](https://demo.aiti.pw/forbidden-city-3d/?lang=en)
- All demo videos and source assets: [video.aiti.pw](https://video.aiti.pw/en/)

## Pronunciation disambiguation (pronounce)

Chinese polyphones (行 = háng "row" / xíng "walk") have no pronunciation-markup channel in the
supported TTS engines, so narration is rewritten to **same-sound, same-tone stand-ins** before
synthesis via [@aiti-ai/tts-polyphone](../../extensions/tts-polyphone.md):
`一行代码` reads háng, `中标` reads zhòng, `第3行` (and 第一百行/三千行…) read háng — while the
on-screen text, subtitles, SRT/VTT and timeline keep the original wording.

```jsonc
"pronounce": {
  "useDefaults": true,                  // built-in table (on by default)
  "rules": [
    { "from": "杉山系统", "to": "山山系统", "note": "shan1 shan1" },
    { "from": "杉山(?!银行)", "to": "山山", "regex": true }
  ]
}
```

- Project-level `scene.pronounce.rules` applies to every step; `step.pronounce.rules` appends
  after them. A **cross-project user mapping file** (edited in aiti-ai-speek settings →
  "Polyphone mappings") is read as a global rule layer between the defaults and scene rules.
- Synthesis cache keys include the rewritten text: rule changes re-synthesize only the
  affected sentences and never serve stale audio.
- Validated at save time: malformed rules are errors; no-op rules or sentence punctuation
  inside `to` are warnings.
- **Demo**: [live demo page](https://aiti.pw/demo/tts-polyphone/) · [demo video (81s)](https://aiti.pw/demo/tts-polyphone/demo.mp4) — the page is the recording set itself; the Chinese narration in the video is disambiguated live by the default table.

## System audio

Default: `system.audio.system: false` (no loopback device needed).

To capture application/system sound:

### Windows — VoiceMeeter

**Tested 2026-11-22 (Windows 11 26200 x64)**: VoiceMeeter 1.1.3.0 installed successfully;

> **SSH-only host note**: Windows OpenSSH sessions run in session 0 without a logged-in desktop; VoiceMeeter and the default-output/B1 routing need an interactive desktop session. On an unattended box, log in once via RDP/local first. the driver registers as `VB-Audio Voicemeeter VAIO`; ffmpeg enumerates `Voicemeeter Out 1..8`; dshow capture of a 44.1kHz stereo WAV works. Default-output/B1 routing still needs the manual steps below, and the audio driver needs a reboot.

1. Install the official VoiceMeeter ZIP as administrator.
2. Reboot after installing the audio driver.
3. Start **VoiceMeeter x64**.
4. Windows Settings → Sound → Output: select **VoiceMeeter Input (VB-Audio VoiceMeeter VAIO)**.
5. In VoiceMeeter: route **A1** to real speakers/headphones and enable **B1** on the virtual input strip.
6. Verify:

```powershell
ffmpeg -hide_banner -list_devices true -f dshow -i dummy
```

Expected capture device:

```text
"Voicemeeter Out 1 (VB-Audio Voicemeeter VAIO)" (audio)
```

7. Scene:

```json
"system": {
  "audio": {
    "system": true,
    "device": "Voicemeeter Out 1 (VB-Audio Voicemeeter VAIO)"
  }
}
```

A single virtual cable (**VB-CABLE**) is a simpler alternative: set playback to
`CABLE Input` and capture `CABLE Output`.

### macOS — BlackHole 2ch

Install `blackhole-2ch`, create a Multi-Output Device (Built-in Output + BlackHole),
select it as system output, then use `system.audio.device: "BlackHole 2ch"`.

### Linux

`system.audio.device: "auto"` selects a PulseAudio/PipeWire `.monitor` source.

## AI tools in `ai-decide` / `ai-fix`

Both runtime AI points may call tools before answering:

```text
ai-decide → {"tool":"page.snapshot"} → tool-result → {"tool":"page.click",...} → {"value":"..."}
ai-fix    → {"tool":"page.snapshot"} → tool-result → {"patch":{"selector":"#real"}}
```

- Protocol: JSON-in-text (the host AI channel is text-only), identical across pi-web, the exported
  endpoint and CLI `--ai-url`.
- Tools execute inside the runner (which owns the live page); the server drives the loop with a 90s
  budget, 8 rounds, 10s per tool and a 2-consecutive-error circuit breaker.
- Browser tools: `page.info/snapshot/screenshot/assert/console/network/click/dblclick/hover/type/press/scroll/waitFor`,
  `cdp.snapshot`, `cdp.send`.
- Desktop tools: `desktop.windows/screenshot/assert/click/dblclick/type/key/scroll/focus/window`.
- CDP is allowlisted (`DOM.*`, `Page.getLayoutMetrics`, `Page.captureScreenshot`,
  `Runtime.getProperties`); Browser/Target/Network/Storage/Fetch/Debugger/Profiler/Security/Emulation
  and `Page.navigate` / `Runtime.evaluate` are always blocked.
- Scene privacy masks apply: redacted element text is masked before any DOM reaches the model.
- Diagnostics: a console/pageerror ring and failed requests (HTTP >=400) are captured and included in
  the initial evidence; `page.console` / `page.network` expose them on demand.
- Audit: `status.json` `toolCalls` plus `<runDir>/ai-tools.jsonl` (full payloads) and a collapsible
  list in the panel.
- Switches: `ai.tools.enabled`, `ai.tools.mutations` (default on), `ai.tools.vision` (default off),
  `ai.tools.maxCalls`, `ai.tools.allowAnyCdp` (default off).

### Vision

With `ai.tools.vision: true` the decision/repair screenshot is attached as an image part, and any
`page.screenshot` the model takes is attached on the next turn (<=2MB each). Requires a
vision-capable model (verified with `zai-coding-cn/glm-5.3-flash`, `opencode-go/hy4-flash-free`).
Scene `redact` masks are part of the rendered page, so they apply to screenshots too — enabling vision
does not bypass the privacy rules.

### Result loop (`until`)

```jsonc
{ "action": "ai-decide", "id": "fill", "output": "var:name",
  "prompt": "Fill the form and submit",
  "until": { "selector": "#created", "state": "visible", "timeoutMs": 2000, "retries": 3 } }
```

After the AI answers, the runner asserts the target state; on failure it feeds the reason plus a fresh
snapshot back into the loop (3 retries by default, `retries: 0` fails fast).

- browser: `{ selector, state: visible|hidden|attached|detached|text }` via `page.assert`
- desktop: `{ window: "<title>", state: exists|absent|focused|title }` via `desktop.assert` (no DOM)
- a **list** is allowed: `until: [{…}, {…}]` — all must hold, and a failure names which one (`#2/3`)

### Repair pre-flight (ai-fix)

A proposed patch is verified **before** it is applied (`page.assert` on the patch `selector` and every
`fx[].selector`). A selector that does not exist is fed back inside the same fix loop, so a bad guess
does not burn a `heal.maxFixes` slot.

## Desktop recording

```json
{
  "surface": "desktop",
  "system": {
    "capture": { "fps": 30 },
    "audio": { "system": true, "device": "auto" }
  }
}
```

Desktop capture needs a graphical login session. Windows requires an interactive
session; macOS requires Screen Recording permission.

## CLI

The CLI is registered as the pi-web extension command `pi-web vs` (`piWeb.cli` → `cli/pi-web-cli.mjs`):

```bash
pi-web vs check  ./demo
pi-web vs record ./demo
pi-web vs compose ./demo
pi-web vs doctor
pi-web vs audio-devices
pi-web vs vault-list
```

`--ai-url` can point at the in-process pi-web endpoint:

```text
/api/extensions/aiti-video-studio/ai/chat/completions
```

No external OpenAI-compatible gateway is required.

To run without the pi-web launcher, execute the CLI JS directly (`GET /api/extensions/aiti-video-studio/cli-info` returns the deployed path):

```bash
node <extDir>/cli/aiti-video-studio.mjs check ./demo
```
