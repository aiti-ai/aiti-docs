# aiti-ppt Presentation Template Library

Template catalog for the **New deck** flow in `aiti-ppt`. Every template is
**pre-converted** into a `ppt-deck` compliant 1920×1080 `.ppt.html` layout kit,
ready for preview, AI content filling and PPTX export. Templates are available
in Chinese (`template.ppt.html`) and English (`template.en.ppt.html`).

- Gallery page: <https://aiti.pw/ppt-templates/> (search, tag filters, slide-by-slide live preview/present, download)
- Rendered design guide pages: <https://aiti.pw/guide/ppt-templates/<id>.html> (English: <https://aiti.pw/en/guide/ppt-templates/<id>.html>); raw `design*.md` is kept for download only
- Standalone player site per template: <https://aiti.pw/ppt-templates/<id>/> (e.g. <https://aiti.pw/ppt-templates/blue-professional/>) with zh/en switch, prev/next, autoplay, fullscreen, keyboard and touch navigation
- Machine catalog: <https://aiti.pw/ppt-templates/index.json>
- On-demand loading: opening the New deck dialog fetches `index.json` and thumbnails;
  `template*.ppt.html` and `design*.md` are fetched only when a template is chosen.
- Licenses and attribution: see [`SOURCES.md`](./SOURCES.md) / [`SOURCES.en.md`](./SOURCES.en.md)
  and each template's `LICENSE.txt`.

## Layout

```text
ppt-templates/
  index.html              # static gallery page (reads index.json; zh/en switch + live slide preview/present)
  index.json              # machine-readable catalog (extension / CLI)
  README.md               # Chinese docs
  README.en.md            # English docs
  SOURCES.md              # upstream repos, revisions, licenses, modifications (zh)
  SOURCES.en.md           # same in English
  player.css / player.js  # shared player styles/script for standalone sites
  <id>/
    index.html            # standalone player site (zh/en switch, navigation, autoplay, fullscreen)
    meta.json             # metadata: names/tags/palette/files/sha256/source (zh + en)
    template.ppt.html     # 10-slide fixed 1920x1080 Chinese placeholder layout kit
    template.en.ppt.html  # 10-slide fixed 1920x1080 English placeholder layout kit
    design.md             # Chinese design guide for AI
    design.en.md          # English design guide for AI
    preview.png           # 2x2 Chinese preview thumbnail (1280x720)
    preview.en.png        # 2x2 English preview thumbnail (1280x720)
    LICENSE.txt           # upstream license text + modification notice
```

## Conventions

- 10 standard layouts: `cover / agenda / section / bullets / cards / compare / metrics / table / timeline / closing`;
  each slide carries `data-layout` and `data-pptx-notes`.
- Every `.slide` is fixed `1920×1080`, `position: relative; overflow: hidden;` and uses px only;
  no `vw/vh`, `transform` animation, `backdrop-filter`, `clip-path`, `mix-blend-mode`,
  `conic-gradient`, inset shadows or `position: fixed/sticky`.
- No external images, fonts or scripts; fonts use system stacks with CJK and web-safe fallbacks.
- Metadata is bilingual: `name` / `nameEn`, `description` / `descriptionEn`, `tags` / `tagsEn`;
  files are paired (`template.ppt.html` / `template.en.ppt.html`, etc.).

## Adding or updating a template

1. Verify the upstream repository has an explicit allowed license (MIT / Apache-2.0 / CC0 / CC-BY-4.0),
   record the source, commit and upstream path.
2. Produce both language variants following the conventions above, plus `preview*.png` and
   `meta.json` (`sha256` for html/htmlEn/design/designEn/preview/previewEn).
3. Keep the upstream license text and modification notice in `LICENSE.txt`; preserve the
   upstream `NOTICE` content for Apache-2.0 sources.
4. Update `index.json` (rebuilt from `meta.json` files) and run the checks:

```bash
node tools/validate-ppt-templates.mjs
```

5. Validate both HTML variants with the `@aiti-ai/ppt-deck` toolkit:

```bash
node ../aiti-ai/skills/ppt-deck/scripts/validate.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html --json
node ../aiti-ai/skills/ppt-deck/scripts/validate.mjs docs/.vuepress/public/ppt-templates/<id>/template.en.ppt.html --json
node ../aiti-ai/skills/ppt-deck/scripts/preview.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html --out /tmp/tpl-preview
node ../aiti-ai/skills/ppt-deck/scripts/export.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html -o /tmp/tpl.pptx --json
```

## index.json fields

| Field | Description |
|---|---|
| `schema_version` | Catalog schema version, currently `1` |
| `default_locale` / `locales` | `zh` / `["zh", "en"]` |
| `template_count` | Number of templates |
| `templates[]` | `id` / `name` / `nameEn` / `description` / `descriptionEn` / `tags` / `tagsEn` / `scheme` / `palette` / `fonts` / `slideCount` / `layouts` / file paths / `source` / `sha256` |

## Standalone player sites

Run `node tools/build-ppt-template-sites.mjs` to regenerate each `<id>/index.html` from `meta.json`; each site loads the shared `player.js` / `player.css` plus the template HTML in its folder.

The design-guide pages are compiled at build time by a VuePress plugin (`docs/.vuepress/plugins/ppt-template-docs.ts`) that reads each `design.md` / `design.en.md` directly into virtual routes (`/guide/ppt-templates/<id>.html` and `/en/guide/ppt-templates/<id>.html`); no Markdown is duplicated into the docs source tree.

## License and attribution

Upstream copyrights belong to the original authors and are used under their
respective licenses (MIT / Apache-2.0). This project pre-converted the templates
for static HTML and PPTX export; see each template's `LICENSE.txt` and
[`SOURCES.en.md`](./SOURCES.en.md).
