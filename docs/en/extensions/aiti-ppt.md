---
title: aiti-ppt (PPT export & presenting)
icon: 🎞️
description: Author HTML decks in pi-web with per-slide preview and fullscreen presenting; export an editable PPTX (native text/shapes/tables) or a high-fidelity image PPTX, import PPTX back into editable HTML; per-slide narration with break points and ASR subtitles, video export via Video Studio, a per-workspace deck library and static publishing.
---

# aiti-ppt (PPT export & presenting)

> ❝ **Decks and PPTX, finally speaking both ways.** ❞

`aiti-ppt` turns pi-web into a presentation workbench: write `.slide` blocks as HTML, preview
slide by slide or present fullscreen, and export an **editable PPTX** (native text boxes, shapes,
tables) or a **high-fidelity image PPTX** (one full-page image per slide) in one click. Existing
`.pptx` files can also be imported back into editable HTML, then edited and re-exported. The
extension itself is only UI and a process boundary — the heavy lifting is delegated to the
[`@aiti-ai/ppt-deck`](https://www.npmjs.com/package/@aiti-ai/ppt-deck) toolkit in a child process,
never blocking the host event loop.

## Capabilities

- **Preview and present**: per-slide deck preview; fullscreen presenting supports keyboard/wheel navigation, speaker notes and autoplay.
- **Export PPTX (two modes)**
  - `editable` (default): dom-to-pptx produces **native** text boxes / shapes / tables that can be edited directly in PowerPoint;
  - `image`: per-slide screenshots are composited, preserving the layout 1:1.
- **Import back**: convert `.pptx` back into editable HTML and keep editing in pi-web.
- **Per-slide narration**: each slide gets narration text (`[[pause 1.5]]` break points, total-duration control) and live recording; ASR can transcribe recordings into subtitles (via `aiti-ai-speek` / `aiti-ai-input` services when installed).
- **AI repair**: imported/exported artifacts can be handed to the chat agent together with the toolkit docs so AI can fix layout details.
- **Deck library**: per-workspace presentation library.
- **Video export**: deck → demo video through [aiti-video-studio](/en/extensions/aiti-video-studio.html) (when installed).
- **Static publishing**: publish a deck as a static site (GitHub Pages / EdgeOne).

## Toolkit dependency and lookup order

At runtime `ppt-deck` is located in this order, first match wins:

1. `AITI_PPT_SKILL_DIR` environment variable (explicit override)
2. `node_modules/@aiti-ai/ppt-deck` (declared dependency, bundled in the pi-web install layer)
3. `<cwd>/skills/ppt-deck` (when running inside an aiti-ai checkout)
4. `~/.pi/agent/skills/ppt-deck` (installed skill)

## Install

The npm package is published independently from the main pi-web package:

```bash
npm i -g @aiti-ai/aiti-ppt     # or place into the pi-web extension layer
```

## Usage

1. Ask AI in chat to draft a deck (e.g. "turn this release into a seven-slide HTML deck"), or open the extension panel's **PPT** entry and upload/select a `.ppt.html` deck;
2. Preview slide by slide, edit, and record narration;
3. Export `editable` / `image` PPTX and download it; or import back, export video, or publish a static site.

After import/export the extension hands the artifacts and toolkit docs to the chat agent — one
sentence like "align the table on slide 3" is enough for AI to take over the layout fix.
