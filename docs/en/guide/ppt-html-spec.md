---
title: .ppt.html Deck Format Specification
icon: 📐
description: Complete specification for aiti-ppt .ppt.html files — deck marker, AI authoring note, .slide contract, conversion whitelist, narration, template player and tooling
tags: [guide, ppt, ppt-html, spec, aiti-ppt]
---

# .ppt.html Deck Format Specification

> **Why HTML-first?** In the AI era, a presentation's first creator — and increasingly even its first reader — is AI — and HTML is the format AI reads and writes best, as well as the richest presentation surface we have: structure, style and content live in one file, with native support for typography, vector graphics, layout, motion, audio, video and interaction, backed by the world's engineering momentum on the web platform. Our goal is to **remove PowerPoint as the authoring origin**: HTML is the single source file you maintain; editing, previewing and presenting all happen in the browser, while formatted/image PDF, formatted/image PPTX and video (via Video Studio) are exported on demand — all outputs, no longer the authoring tool or the center of the workflow.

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
<!-- aiti-ppt-deck-ai:2
  AI authoring note: this is a .ppt.html slide deck (aiti-ppt v1). Each slide is one .slide
  block, fixed 1920x1080 px (or the imported native size), position:relative; overflow:hidden.
  Use fixed-px layout, real text elements and data-pptx-notes="..." for speaker notes.
  Images: https (CORS) or data: URI. Narration: per-slide <ppt-narration> elements.
  Keep this note and the byte-0 deck marker; leave the data-aiti-player block untouched.
  Full spec: https://aiti.pw/guide/ppt-html-spec.html
-->
<html lang="en">
```

  - The comment is versioned `aiti-ppt-deck-ai:2`; when this spec changes the version is bumped and writers replace the old note in place (never stack duplicates).
  - The note is a summary + link only and never renders or exports; AI edits should keep it and the line-1 marker intact.
  - For legacy files without `<!DOCTYPE html>`, writers fall back to placing the note after the marker.

## 2. Document Skeleton and `.slide` Contract

```html
<!-- aiti-ppt-deck:1 -->
<!DOCTYPE html>
<!-- aiti-ppt-deck-ai:2 ... -->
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

Each slide carries its narration in a hidden `<ppt-narration>` element inside the `.slide` (**no** central JSON block); it is never rendered while presenting or publishing:

```html
<!-- default TTS source: synthesized from the element text -->
<ppt-narration source="tts" duration="12000" subtitle="ASR transcript">Hello everyone. [[pause 1.5]] Three things today.</ppt-narration>

<!-- recorded / attached audio (wins over TTS) -->
<ppt-narration source="record"
  src="deck-1a2b3c4d.ppt.assets/narration-9a8b7c6d5e4f3a2b.webm"
  audio-duration="12400" mime="audio/webm" recorded="2026-12-30T08:15:30Z">Hello everyone. [[pause 1.5]] Three things today.</ppt-narration>
```

- `source`: `tts` (default, synthesized from the text) | `record` (recorded in the editor) |
  `upload` (attached local audio); `record`/`upload` win over TTS.
- `duration`: slide on-screen time in ms (0/absent = fit to speech); `audio-duration`: actual clip
  length in ms; `mime` / `recorded`: audio metadata; `subtitle`: optional subtitle text.
- `src`: audio path relative to the deck; recorded/attached clips live in
  `<stem>-<hash8>.ppt.assets/narration-<sha1_16>.<ext>` (content-addressed, deduplicated). Dynamic
  TTS omits `src`; the editor can pre-generate/audition TTS (`tts-<hash>.<ext>` cache in the same
  directory), and publishing materializes TTS clips on the published copy only.
- Inner text is the narration script; break points: `[[pause 1.5]]` (seconds), `[[pause 800ms]]`,
  bare `[[pause]]` = 1 second.
- Restoring TTS keeps text/timing/subtitle and switches `source` back to `tts`; the old clip goes to
  the system trash (reference-checked so shared clips are never removed).
- `scripts/ppt-elements.mjs sync` canonicalizes attributes/text and hides the element
  (`display:none`); it never renders into the slide or published page body.


## 5. Page Elements: Header / Footer / Background / Slide Number / Narration

Following the PPTX placeholder/field model there is **no central config block**: place custom elements
where they render and configure them through attributes. Typography uses standard CSS so editable PPTX
export yields native text runs. Decks without these elements are unchanged.

These conventions are not restrictions for AI: AI is free to reorganize this information according to its own needs (inline elements, shared CSS or custom structure) as long as rendering and exports remain correct.

```html
<section class="slide">
  <ppt-background preset="paper" color="#FDFAE7" accent="#1E2BFA" angle="135"></ppt-background>
  <h1>Title</h1>
  <ppt-header align="left">2026 Launch · {title}</ppt-header>
  <ppt-footer align="left">Confidential · {date}</ppt-footer>
  <ppt-footer align="right"><ppt-page-number format="{n:2} / {total:2}"></ppt-page-number></ppt-footer>
</section>
```

### 5.1 `<ppt-background>`

- First child of `.slide`; renders a full-bleed background layer (`position:absolute; inset:0; z-index:-1`).
- Attributes: `preset` = `solid` (default) `| gradient | paper | dots | grid | blueprint | glow | image`;
  `color`, `accent`, `angle`, `image` (URL or relative path for `preset="image"`).
- Omit the element on a slide to keep that slide's own CSS background.
- Presets are single-layer CSS (solid / single `linear-gradient` / SVG tile data URI) so editable PPTX export can convert them.
- Sync derives inline CSS from the preset (preserving other inline declarations).

### 5.2 `<ppt-header>` / `<ppt-footer>`

- Top / bottom text placeholders; attribute `align="left|center|right"` (three non-overlapping zones, default left).
- Content supports tokens `{title}` (`<title>` text or file name) and `{date}` (sync date `YYYY-MM-DD`), resolved by sync.
- Style with standard CSS (`style` / class): `font-size`, `color`, `opacity`, `font-family`, ...; fallback
  24px / inherit the slide text color (`color: inherit`) / 0.62 scaled to the slide width (legible on dark covers).
- Absent on a slide = not shown on that slide.

### 5.3 `<ppt-page-number>`

- Slide-number field placed inside `<ppt-header>` / `<ppt-footer>` (inherits position/style) or directly under `.slide`.
- Attributes:
  - `format`: display template, default `{n} / {total}`; variables `{n}` (alias `{page}`), `{total}` (all counted
    slides in the deck), `{subtotal}` (counted slides in the current numbering segment since the last `start` reset);
    zero-padding width supported as `{n:2}` / `{total:2}` / `{subtotal:2}`.
  - `mode`: `normal` (default) / `hold` (show the previous number, not counted) / `skip` (hidden, not counted).
  - `start`: reset the counter to this value at this slide (starts a new numbering segment; PPTX "start numbering at").
- Numbering rules: hidden slides (`data-pptx-hidden="1"`) are not shown or counted; **every visible slide counts by
  default** (no element = not displayed but still counted); explicit `mode="skip"` / `hold` do not count. The element
  text is a cached field value refreshed by sync as slides are added, duplicated, deleted or hidden.

### 5.4 `<ppt-narration>`

- Per-slide narration element: placed inside `.slide` (hidden, `display:none`), holding the script text
  (inner text), slide duration, subtitle and audio source — see section 4.
- Attributes: `source` (`tts` default / `record` / `upload`), `duration` (slide ms), `audio-duration`
  (clip ms), `src` (relative audio path, required for recorded/attached), `mime`, `recorded`, `subtitle`.
- New slides do not inherit it; duplicating a slide copies the element (shared audio file,
  reference-safe cleanup); hidden slides are skipped in playback/export.
- Sync canonicalizes attributes/text; `validate` warns about missing audio files.

### 5.5 Sync and export

- Toolkit command: `node scripts/ppt-elements.mjs sync deck.ppt.html`. Sync refreshes page numbers, replaces tokens,
  derives background CSS and maintains the generated `<style data-ppt-elements="1">` base layout block in `<head>`
  (removed when no elements exist).
- The aiti-ppt panel syncs automatically on page-setup applies, page add/duplicate/delete/hide, slide/full saves and
  external changes.
- Export / publish / validate scripts sync a temp copy on read (source untouched), so outputs never carry stale numbers.
- Real DOM + standard CSS: editable PPTX gets native text boxes for header/footer/page numbers and a full-slide
  background shape for `<ppt-background>`; PDF, video, published sites and direct browser opening behave the same.

### 5.6 Asset directory and renames

- Each `xxxxx.ppt.html` owns one asset directory `<stem>-<hash8>.ppt.assets/` (`hash8 = first 8 hex of sha1(stem)`)
  holding all referenced files (background images `bg-<sha1_16>.<ext>`, narration/publish audio, ...) plus a
  `meta.json` recording the source deck filename (`{"version":1,"source":"xxxxx.ppt.html"}`).
- Uploaded background images: **small files (≤ 64 KB) are inlined as data URLs** (no file written); larger files
  are stored hash-named in that directory and the HTML stores relative paths (never inline data URLs).
- Publishing can inline everything (`publish.mjs --inline-assets`): referenced local images/backgrounds/audio are
  embedded as data URLs in `index.html` and no assets are copied, producing a single-file site.
- Renaming a deck moves the directory, updates `meta.json` and rewrites internal references (panel/API rename or
  automatic migration on next open after an external rename). If the referenced directory belongs to another deck that
  still exists (copy scenario), only the files this deck references are copied into its own directory.

## 6. Templates and Embedded Player

Templates in the open-source catalog (<https://aiti.pw/ppt-templates/>) play directly when their
`template*.ppt.html` is opened in a normal browser: the HTML embeds a self-contained player block
marked `<!-- aiti-ppt-player:start --> … <!-- aiti-ppt-player:end -->` (`data-aiti-player="1"`,
style/script tagged `data-aiti-player-style` / `data-aiti-player-script` with a content hash):

- Open directly: the player activates with zh/en switching, autoplay (reads each slide's `<ppt-narration>`: plays `src` audio or browser speech for the text, honors `duration`/`audio-duration` and `[[pause]]` markers; 5s default dwell without narration), a voice toggle when narration exists, keyboard/touch navigation and fullscreen.
- Toolchain (validate / preview / export) opens local decks with `?static=1`: the player is dormant and slides show as plain stacked source.
- **Do not modify the `data-aiti-player` block when editing templates**; only edit `.slide` content and theme CSS. The template validator checks the player script hash against its trust list.

Templates also carry `data-aiti-template-id` / `data-aiti-template-lang` attributes and `data-layout` semantics;
each template ships `design.md` / `design.en.md`, `preview*.png` thumbnails and `LICENSE.txt`.

## 7. Tooling and Panel Behavior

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
node scripts/narration.mjs deck.ppt.html --json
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

## 8. Versioning and Compatibility

| Version token | Current | Meaning |
|---|---|---|
| `<!-- aiti-ppt-deck:1 -->` | 1 | Deck file-type marker (byte 0) |
| `<!-- aiti-ppt-deck-ai:2 ... -->` | 2 | AI authoring note; increment when its content/link changes |
| Spec page | this page | `https://aiti.pw/guide/ppt-html-spec.html` (Chinese) / `https://aiti.pw/en/guide/ppt-html-spec.html` (English) |

- Legacy files without the deck marker remain valid (recognized by `*.ppt.html` file name); writers add the marker and latest AI note on save/import.
- The format stays backward compatible: new capabilities evolve through optional attributes/comment versions without forcing rewrites of old decks.

## Related

- [aiti-ppt extension page](/en/extensions/aiti-ppt.md)
- [PPT template design guides](/en/guide/ppt-templates/)
- [Template catalog](https://aiti.pw/ppt-templates/)
- [@aiti-ai/ppt-deck (npm)](https://www.npmjs.com/package/@aiti-ai/ppt-deck)
