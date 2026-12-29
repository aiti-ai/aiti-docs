# Coral Cream (珊瑚黑) Template Design Guide

> Template ID: `coral-cream` · Source: https://github.com/zarazhangrui/beautiful-html-templates (MIT) · Pre-converted for aiti-ppt as a 1920x1080 fixed-px layout kit.

## Design voice

Near-black cover, cream inner pages and a coral accent; bold magazine-style headlines.

Best for: Creative / Magazine / High Contrast / Mixed. Replace placeholder copy and slide count freely, but keep the visual system below consistent.

## Color roles

| Role | Value | Usage |
|---|---|---|
| Background | `#F5F0E8` | Content slide background |
| Surface | `#FFFFFF` | Cards, table rows, comparison panels |
| Text | `#1A1A1A` | Headlines and body copy |
| Muted | `#6B6B6B` | Captions, footers, notes |
| Accent | `#E85D5D` | Numbers, highlights, table header, accent bars |
| Accent 2 | `#1A1A1A` | Secondary accents only; do not use at scale |
| Line | `#DCD4C6` | Borders and dividers |
| Soft | `#EFE7DB` | Takeaway card, alternating rows |

Section pages use `#1A1A1A` background with `#F5F0E8` text; do not introduce arbitrary colors.

## Typography and hierarchy

- Heading font: `"Arial Narrow", "Helvetica Neue", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`
- Body font: `"Noto Sans CJK SC", "Microsoft YaHei", "PingFang SC", Arial, sans-serif`
- Mono / numbers: `Consolas, Menlo, "Noto Sans CJK SC", monospace`
- Titles: 68px (cover 100–142px); body 30–36px; footer / notes at least 24px
- Use fixed px layout only; avoid vw/vh, transform animations, clip-path, backdrop-filter, mix-blend-mode, conic-gradient and inset shadows (lost in PPTX export).

## Layout library (10 slides)

| data-layout | Layout | Best for |
|---|---|---|
| `cover` | Cover | Topic, subtitle, presenter and date |
| `agenda` | Agenda | 3–4 sections and what each covers |
| `section` | Section divider | Number + section title + one-line lead-in |
| `bullets` | Key points | Up to 4 points + takeaway card |
| `cards` | Cards | Three parallel modules / capabilities / strategies |
| `compare` | Comparison | Two columns compared on the same dimensions |
| `metrics` | Metrics | Three key figures + definition note |
| `table` | Table | Native table, up to 5 rows x 4 columns |
| `timeline` | Timeline | Four-phase roadmap / process |
| `closing` | Closing | Thanks, contact details, next step |

## Replacement rules

1. Read this file and `template.en.ppt.html` first; keep the palette, type roles, radii, card style and decorative language.
2. Replace placeholder copy; duplicate or delete `.slide` blocks to change the slide count, keeping the `data-layout` semantics.
3. Keep every `.slide` at 1920x1080 with `position: relative; overflow: hidden`; use fixed px only.
4. One idea per slide; at most 4 points per slide and 5 rows x 4 columns per table.
5. Use https CORS-enabled image URLs or data URLs; never local relative paths.
6. Do not add fonts, accent colors or complex CSS outside this template; new slides should reuse the same tokens and spacing.
7. After editing, run `validate.mjs` and `preview.mjs` to confirm no overflow, out-of-bounds content or tiny text.

## Source and license

- Upstream: https://github.com/zarazhangrui/beautiful-html-templates
- Path: `templates/coral`
- Revision: `e5e204fb1f3b`
- License: MIT (full text in `LICENSE.txt`)
- Modification notice: pre-converted for aiti-ai / aiti-ppt into a fixed 1920x1080 conversion-friendly HTML layout kit with reworked layouts and placeholder content.
