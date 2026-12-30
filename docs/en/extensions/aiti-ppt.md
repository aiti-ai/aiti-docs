---
title: aiti-ppt (HTML presentation workbench)
icon: 🎞️
description: Author, edit, preview and present HTML decks in pi-web; export formatted or image PDF, editable or high-fidelity image PPTX, import PPTX back into editable HTML; per-slide narration with break points and ASR subtitles, video export via Video Studio, a per-workspace deck library and static publishing.
---

# aiti-ppt (HTML presentation workbench)

> ❝ **Decks and slides, finally speaking both ways.** ❞

> **Why HTML-first?** In the AI era, a presentation's first creator — and increasingly even its first reader — is AI — and HTML is the format AI reads and writes best, as well as the richest presentation surface: structure, style and content in one file, with native support for typography, vector graphics, layout, motion, audio, video and interaction, backed by the world's engineering momentum on the web platform. Our goal is to **remove PowerPoint as the authoring origin**: HTML is the single source file you maintain; editing, previewing and presenting all happen in the browser, while formatted/image PDF, formatted/image PPTX and video (via Video Studio) are exported on demand — all outputs, no longer the authoring tool or the center of the workflow.

`aiti-ppt` turns pi-web into a presentation workbench: write `.slide` blocks as HTML, edit,
preview slide by slide or present fullscreen, and export **formatted / image PDF** or
**editable / high-fidelity image PPTX** in one click. Existing `.pptx` files can also be
imported back into editable HTML, then edited and re-exported. The
extension itself is only UI and a process boundary — the heavy lifting is delegated to the
[`@aiti-ai/ppt-deck`](https://www.npmjs.com/package/@aiti-ai/ppt-deck) toolkit in a child process,
never blocking the host event loop.

## Capabilities

- **Preview and present**: per-slide deck preview; fullscreen presenting supports keyboard/wheel navigation, speaker notes and autoplay.
- **Page setup (custom elements)**: header/footer (`<ppt-header>` / `<ppt-footer>`), background styles (`<ppt-background>`), slide number (`<ppt-page-number>` with `mode=hold/skip`, `start`, `{n}` / `{total}` / `{subtotal}` and zero-padding) configured by attributes with standard CSS styling; the panel applies header/footer/background/page numbers to all / missing / current slides and syncs at edit time. Uploaded background images live in `<stem>-<hash8>.ppt.assets/` (hash-named files + `meta.json`; renames migrate the directory and references). These conventions are not restrictions for AI: AI is free to reorganize this information according to its own needs (inline elements, shared CSS or custom structure) as long as rendering and exports remain correct.
- **Export PPTX (two modes)**
  - `editable` (default): dom-to-pptx produces **native** text boxes / shapes / tables that can be edited directly in PowerPoint;
  - `image`: per-slide screenshots are composited, preserving the layout 1:1.
- **Export PDF (two modes)**
  - `formatted` (default): Chromium print-to-PDF keeps selectable text, vectors and links;
  - `image`: one full-slide screenshot per page, highest fidelity (text not selectable); both skip hidden slides.
- **Import back**: convert `.pptx` back into editable HTML and keep editing in pi-web.
- **Per-slide narration**: each slide gets narration text (`[[pause 1.5]]` break points, total-duration control) and live recording; ASR can transcribe recordings into subtitles (via `aiti-ai-speek` / `aiti-ai-input` services when installed).
- **AI repair**: imported/exported artifacts can be handed to the chat agent together with the toolkit docs so AI can fix layout details.
- **New deck**: create from a curated template, from an AI instruction, or pick a template then add an AI instruction. Templates load on demand from the public static catalog; AI hand-offs include the template design guide and the `ppt-deck` skill rules.
- **Bilingual templates**: every template ships Chinese and English placeholder HTML, previews, design guides and metadata; the New deck dialog switches between 中文 and English.
- **Deck library**: per-workspace presentation library.
- **Video export**: deck → demo video through [aiti-video-studio](/en/extensions/aiti-video-studio.html) (when installed).
- **Static publishing**: publish a deck as a static site (GitHub Pages / EdgeOne).
- **File format**: `.ppt.html` starts with the byte-0 deck marker and a versioned AI authoring note (`<!-- aiti-ppt-deck-ai:2 ... -->`) linking to the full [.ppt.html Deck Format Specification](/en/guide/ppt-html-spec.md).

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

1. Ask AI in chat to draft a deck (e.g. "turn this release into a seven-slide HTML deck"), or open the extension panel's **PPT** entry and click **New deck**: choose a curated open-source template (18 presets, or leave blank), optionally enter an AI instruction, and create the project for direct editing or AI generation; you can also upload/select a `.ppt.html` deck;
2. Preview slide by slide, edit, and record narration;
3. Export `editable` / `image` PPTX, or `formatted` / `image` PDF (`formatted` keeps selectable text/vectors; `image` screenshots each slide for maximum fidelity); you can also import back, export video, or publish a static site.

## Template library

- Templates are **bilingual**: `template.ppt.html` / `template.en.ppt.html`, `design.md` / `design.en.md`, `preview.png` / `preview.en.png`, and metadata includes `descriptionEn` / `tagsEn`; creating a deck picks the chosen language and hands the matching design guide to AI.

- Gallery: <https://aiti.pw/ppt-templates/> (search, tag filters, slide-by-slide preview/present, download); template HTML embeds a self-contained marked `data-aiti-player` player so opening it directly plays the deck (zh/en switch, autoplay, fullscreen, keyboard/touch navigation); `/ppt-templates/<id>/` redirects to the language-matching template, and `?static=1` gives the plain source used by validation/export tools; machine catalog `index.json`; each template ships `template.ppt.html`, `design.md`, `preview.png`, `LICENSE.txt` (plus English variants).
- Sources: `beautiful-html-templates`, `slide-forge`, `minimal-elegant-ppt-skill` (MIT) and `li-talk-skills` (Apache-2.0); per-template upstream license and modification notes are kept in `LICENSE.txt` and `SOURCES.md`.
- On-demand loading: opening the new-deck dialog fetches the catalog and thumbnails; selecting a template fetches its HTML and design guide only when needed, with local caching. Offline still supports cached templates or blank + AI.
- Overrides: `AITI_PPT_TEMPLATES_DIR`, `AITI_PPT_TEMPLATES_BASE`, `AITI_PPT_TEMPLATES_CACHE`; CLI: `node skills/ppt-deck/scripts/templates.mjs get <id> --lang zh|en --out deck.ppt.html`.

After import/export the extension hands the artifacts and toolkit docs to the chat agent — one
sentence like "align the table on slide 3" is enough for AI to take over the layout fix.
