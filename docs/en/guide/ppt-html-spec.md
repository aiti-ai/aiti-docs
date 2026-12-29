---
title: .ppt.html Deck Format Specification
icon: 📐
description: Complete specification for aiti-ppt .ppt.html files — deck marker, AI authoring note, .slide contract, conversion whitelist, narration, template player and tooling
tags: [guide, ppt, ppt-html, spec, aiti-ppt]
---

# .ppt.html Deck Format Specification

> **Why HTML-first?** In the AI era, a presentation's first reader is increasingly an AI — and HTML is the format AI reads and writes best, as well as the richest presentation surface we have: structure, style and content live in one file, with native support for typography, vector graphics, layout, motion, audio, video and interaction, backed by the world's engineering momentum on the web platform. Our goal is to **remove PowerPoint as the authoring origin**: HTML is the single source file you maintain; editing, previewing and presenting all happen in the browser, while formatted/image PDF, formatted/image PPTX and video (via Video Studio) are exported on demand — all outputs, no longer the authoring tool or the center of the workflow.

`.ppt.html` is the aiti-ppt presentation project format: **one self-contained HTML file**
where every slide is a `.slide` block. It previews/presents directly in the browser and the
toolchain converts it to editable or image PPTX (and imports PPTX back into the same format).
This page is the complete format specification; see the [aiti-ppt extension page](/en/extensions/aiti-ppt.md)
for product capabilities and installation, and [PPT template design guides](/en/guide/ppt-templates/)
for the pre-converted template library.

> Chinese version: [/guide/ppt-html-spec.html](/guide/ppt-html-spec.md)

## 1. File Name and Header

- Project files are named `*.ppt.html` and live directly in the workspace (no hidden project directory).
- **Line 1 (byte 0) must be the deck marker**: `<!-- aiti-ppt-deck:1 -->`.
  - Nothing may precede it (no UTF-8 BOM, blank line or other comment); writers strip a leading BOM.
  - pi-web-desktop uses it to recognize `.ppt.html`; legacy files without it still open by file name and get the marker added on save/import.
  - `deck-index` performs byte-range lazy indexing; the marker and header comments live in the prefix span and never disturb `.slide` chunking.
- Immediately after `<!DOCTYPE html>` comes a **versioned AI authoring note**:

```html
<!-- aiti-ppt-deck:1 -->
<!DOCTYPE html>
<!-- aiti-ppt-deck-ai:1
  AI authoring note: this is a .ppt.html slide deck (aiti-ppt v1). Each slide is one .slide
  block, fixed 1920x1080 px (or the imported native size), position:relative; overflow:hidden.
  Use fixed-px layout, real text elements and data-pptx-notes="..." for speaker notes.
  Images: https (CORS) or data: URI. Narration: aiti-ppt-narration JSON block.
  Keep this note and the byte-0 deck marker; leave the data-aiti-player block untouched.
  Full spec: https://aiti.pw/guide/ppt-html-spec.html
-->
<html lang="en">
```

  - The comment is versioned `aiti-ppt-deck-ai:1`; when this spec changes the version is bumped and writers replace the old note in place (never stack duplicates).
  - The note is a summary + link only and never renders or exports; AI edits should keep it and the line-1 marker intact.
  - For legacy files without `<!DOCTYPE html>`, writers fall back to placing the note after the marker.

## 2. Document Skeleton and `.slide` Contract

```html
<!-- aiti-ppt-deck:1 -->
<!DOCTYPE html>
<!-- aiti-ppt-deck-ai:1 ... -->
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Noto Sans CJK SC", "Microsoft YaHei", Arial, sans-serif; }
    .slide {
      width: 1920px; height: 1080px;      /* fixed px, 16:9 */
      position: relative;                 /* required */
      overflow: hidden;                   /* required */
      background: #fff;
      padding: 100px 120px;
    }
  </style>
</head>
<body>
  <section class="slide" data-pptx-notes="Speaker notes">
    ...
  </section>
  <section class="slide">...</section>
</body>
</html>
```

Hard rules:

1. **One `.slide` element per page** (usually `<section class="slide">`), directly under `<body>`; no shared wrapper that transforms/scales all slides.
2. Fixed slide size: `1920x1080` px by default; decks imported from PPTX keep the native PPTX size (commonly `960x540` px). The toolchain measures the first `.slide`.
3. Every `.slide` declares `position: relative` and `overflow: hidden`.
4. Put text in real text elements (`h1`–`h6`, `p`, `li`, `td`, `span`, …); the converter measures final DOM rects.
5. Use fixed px layout; avoid `vw/vh/vmin/vmax` and `transform: translate/scale/skew`. `flex`/`grid` is safe; percentage sizes are fine when the parent has a fixed px size.
6. One idea per slide; ~15 words per text block is a good ceiling.
7. Speaker notes go in the slide's `data-pptx-notes="..."` attribute; add `data-pptx-hidden="1"` for hidden slides (editable export marks them hidden, image export skips them).
8. Template `data-layout="cover|agenda|section|bullets|cards|compare|metrics|table|timeline|closing"` is an optional layout recipe marker.
9. Images: `https://…` (CORS-enabled) or `data:image/...;base64,...`. Local relative paths work through the CLI (verified), but browser/panel surfaces that receive HTML text only cannot resolve local files.
10. Every custom `font-family` needs a web-safe fallback (e.g. `Arial, sans-serif`); use system stacks or CORS-enabled `@font-face` woff2 / Google Fonts `<link crossorigin="anonymous">`.
11. Avoid `position: fixed/sticky`, `backdrop-filter`, `clip-path`, `mix-blend-mode`, `conic-gradient`, inset shadows and inline `animation`/`transition` (see §3).

## 3. Conversion Whitelist (HTML → PPTX)

Status legend: **safe** = use freely; **caveat** = works with conditions; **blocked** = dropped or breaks export; use an alternative.

### 3.1 Layout

| Feature | Status | Note |
|---|---|---|
| `position: relative` on `.slide` | safe | Required anchor |
| `position: absolute` with px `left/top/width/height` | safe | Most predictable placement |
| `flex`, `grid`, `gap`, `justify-content`, `align-items` | safe | Final rects are measured |
| `transform: rotate(deg)` | safe | Mapped to shape rotation |
| `transform: translate/scale/skew/matrix` | **blocked** | Ignored; use `left/top` or final width/height |
| `vh`, `vw`, `vmin`, `vmax` | **blocked** | Use fixed px |
| `%` sizes | caveat | Fine when the parent has a fixed px size |
| `float` | caveat | Brittle; prefer flex/grid |

### 3.2 Color & Background

| Feature | Status | Note |
|---|---|---|
| `background-color` (hex/rgb/rgba/named) | safe | |
| `linear-gradient(angle, stops)` | safe | Multi-stop and transparent stops supported |
| `radial-gradient` | caveat | Simple cases only |
| `conic-gradient` | **blocked** | Not supported |
| `background-image: url(https://…)` | safe | HTTPS + CORS required |
| Multiple background layers | caveat | Only the first layer is reliable; stack divs |
| `mix-blend-mode`, `background-blend-mode` | **blocked** | Ignored |
| `opacity` | safe | Applied to the shape |

### 3.3 Borders, Radius & Shadows

| Feature | Status | Note |
|---|---|---|
| `border: Npx solid <color>` | safe | Per-side borders supported |
| dashed/dotted borders | caveat | Often approximated as solid |
| `border-radius` (px / % / per-corner) | safe | |
| `outline` | **blocked** | Use `border` |
| Outer `box-shadow` | safe | Angle + distance derived; only the first shadow |
| Inset / multiple shadows | **blocked** / caveat | Inset ignored; only first outer shadow kept |
| `text-shadow` | caveat | Often dropped |

### 3.4 Typography

| Feature | Status | Note |
|---|---|---|
| `font-family` with web-safe fallback | safe | Always end with `Arial, sans-serif` or similar |
| `font-size` px | safe | Fractional pt preserved |
| `font-weight`, `font-style`, `line-height`, `letter-spacing` | safe | |
| `text-align`, `text-transform`, `text-decoration`, `white-space` | safe | |
| `@font-face` woff2 with CORS | safe | Auto-embedded; Google Fonts `<link>` needs `crossorigin="anonymous"` |
| `-webkit-text-stroke` | safe | Native text outline |
| `word-break` / `overflow-wrap` | caveat | CJK text boxes auto-grow |

### 3.5 Images & SVG

| Feature | Status | Note |
|---|---|---|
| `<img src="https://…">` with CORS | safe | |
| `<img src="data:image/…;base64,…">` | safe | Most portable |
| `<img src="./local.png">` | caveat | Works through the CLI; not in browser-only surfaces |
| `object-fit: cover/contain/fill` | safe | |
| `border-radius` on images | safe | Canvas-masked, no halo |
| `loading="lazy"` | **blocked** | Image may not be loaded when measured |
| Inline SVG | safe | Keep simple; complex filters may rasterize |

### 3.6 Elements

| Feature | Status | Note |
|---|---|---|
| `h1`–`h6`, `p`, `ul/ol/li`, `table`, `img`, `div`, `span`, `b/i/u`, `br` | safe | |
| `video`, `audio` | **blocked** | Not representable |
| `canvas`, `iframe` | caveat | Usually rasterized or skipped |
| `input`, `textarea`, `select` | **blocked** | Static text only |
| `position: fixed/sticky` | **blocked** | Repeats or overlays on every exported slide |
| `backdrop-filter`, `clip-path` | **blocked** | Ignored by the converter |
| Inline `animation` / `transition` | caveat | Use whitelisted animation classes if motion is needed |

### 3.7 Emoji & CJK

- Emoji export as text; final appearance depends on the target machine's fonts. Prefer simple symbols for portability.
- CJK works; use fonts available on both authoring and target machines (`Microsoft YaHei`, `Noto Sans CJK SC`, `PingFang SC`) or provide a CORS web font.

## 4. Narration

Narration lives in a JSON block at the end of the file and is never rendered into slides:

```html
<script type="application/json" id="aiti-ppt-narration">
{
  "version": 1,
  "voice": "zh-CN-XiaoxiaoNeural",
  "rate": 1,
  "autoplay": false,
  "slides": [
    {
      "text": "Hello everyone. [[pause 1.5]] Three things today.",
      "durationMs": 12000,
      "audio": "deck.ppt.assets/narration-1.mp3",
      "subtitle": "ASR transcript"
    }
  ]
}
</script>
```

- Break points: `[[pause 1.5]]` (seconds), `[[pause 800ms]]`, bare `[[pause]]` = 1 second.
- `durationMs`: total on-screen time for that slide (0 = fit to speech end).
- `audio`: optional recorded audio path (usually under `<name>.ppt.assets/`); `subtitle`: optional subtitle text.
- `autoplay`: optional top-level boolean that starts a published site in autoplay.
- The block is never rendered into the slide or the published page body.

## 5. Templates and Embedded Player

Templates in the open-source catalog (<https://aiti.pw/ppt-templates/>) play directly when their
`template*.ppt.html` is opened in a normal browser: the HTML embeds a self-contained player block
marked `<!-- aiti-ppt-player:start --> … <!-- aiti-ppt-player:end -->` (`data-aiti-player="1"`,
style/script tagged `data-aiti-player-style` / `data-aiti-player-script` with a content hash):

- Open directly: the player activates with zh/en switching, autoplay, keyboard/touch navigation and fullscreen.
- Toolchain (validate / preview / export) opens local decks with `?static=1`: the player is dormant and slides show as plain stacked source.
- **Do not modify the `data-aiti-player` block when editing templates**; only edit `.slide` content and theme CSS. The template validator checks the player script hash against its trust list.

Templates also carry `data-aiti-template-id` / `data-aiti-template-lang` attributes and `data-layout` semantics;
each template ships `design.md` / `design.en.md`, `preview*.png` thumbnails and `LICENSE.txt`.

## 6. Tooling and Panel Behavior

Toolkit: `@aiti-ai/ppt-deck` (source under `skills/ppt-deck/` in aiti-ai; also on npm).
Common commands (run from that directory):

```bash
node scripts/validate.mjs deck.ppt.html [--strict] [--json]
node scripts/preview.mjs deck.ppt.html --out /tmp/deck-preview
node scripts/export.mjs deck.ppt.html -o deck.pptx               # editable PPTX (default)
node scripts/export.mjs deck.ppt.html --image -o deck-image.pptx # high-fidelity image PPTX
node scripts/export-pdf.mjs deck.ppt.html -o deck.pdf            # formatted PDF (default)
node scripts/export-pdf.mjs deck.ppt.html --image -o deck-image.pdf # high-fidelity image PDF
node scripts/import.mjs deck.pptx -o deck.ppt.html               # PPTX → HTML
node scripts/narration.mjs deck.ppt.html --generate --write
node scripts/export.mjs deck.ppt.html -o deck.pptx --template corp.pptx --base-layout "Title Slide"
node scripts/templates.mjs get blue-professional --lang en --out deck.ppt.html --design-out design.md
node scripts/publish.mjs deck.ppt.html --out publish-demo --target local
node scripts/video.mjs deck.ppt.html --out deck.mp4
```

- `validate` checks overflow, out-of-bounds, tiny text and unsupported tags; `--strict` turns warnings into failures.
- `export` defaults to `editable` (native text boxes/shapes/tables); `--image` produces per-slide screenshots; `--width/--height` are inches (`10 x 5.625` = 16:9). Editable conversion uses the vendored `dom-to-pptx@2.1.3` browser bundle (MIT) instead of its npm package, which would pull in Puppeteer and a second Chrome download; see `vendor/README.md` in the toolkit for the audit.
- `export-pdf` has two modes: `formatted` (default, Chromium print-to-PDF keeping selectable text, vectors and links) and `image` (`--image`, one `.slide` screenshot per page — highest fidelity, text not selectable). Both skip `data-pptx-hidden="1"` slides and output pages at the slide's native size (e.g. 1920x1080 px -> 1440x810 pt).
- All browser rendering uses **Playwright 1.63.0 Chromium** (`~/.cache/ms-playwright`) — the same package and browser cache as Video Studio, so no separate Puppeteer/Chrome install is needed.
- `import` outputs a deck at the PPTX native size and preserves hidden-slide flags; oversized images are downscaled to 2× their display box; repeated inline images share CSS custom properties `var(--ppt-img-N)` (the lazy indexer moves `:root{--ppt-img-N:url(data:...)}` to a sidecar).
- `publish` builds a standalone static site (`index.html` + `assets/` + `manifest.json`); `--no-voice` builds a silent site.
- Opening/uploading a `.ppt.html` in the pi-web aiti-ppt panel previews/edits/saves the same file, follows external edits over `fs.watch` + SSE, and lazy-loads large decks via byte ranges (`/deck/manifest`, `/deck/slides`, …) without loading the whole file.

## 7. Versioning and Compatibility

| Version token | Current | Meaning |
|---|---|---|
| `<!-- aiti-ppt-deck:1 -->` | 1 | Deck file-type marker (byte 0) |
| `<!-- aiti-ppt-deck-ai:1 ... -->` | 1 | AI authoring note; increment when its content/link changes |
| Spec page | this page | `https://aiti.pw/guide/ppt-html-spec.html` (Chinese) / `https://aiti.pw/en/guide/ppt-html-spec.html` (English) |

- Legacy files without the deck marker remain valid (recognized by `*.ppt.html` file name); writers add the marker and latest AI note on save/import.
- The format stays backward compatible: new capabilities evolve through optional attributes/comment versions without forcing rewrites of old decks.

## Related

- [aiti-ppt extension page](/en/extensions/aiti-ppt.md)
- [PPT template design guides](/en/guide/ppt-templates/)
- [Template catalog](https://aiti.pw/ppt-templates/)
- [@aiti-ai/ppt-deck (npm)](https://www.npmjs.com/package/@aiti-ai/ppt-deck)
