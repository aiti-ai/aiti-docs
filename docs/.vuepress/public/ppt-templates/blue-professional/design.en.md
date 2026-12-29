# Blue Professional (商务蓝调) Template Design Guide

> Template ID: `blue-professional` · Source: https://github.com/zarazhangrui/beautiful-html-templates (MIT) · Pre-converted for aiti-ppt as a 1920x1080 fixed-px layout kit.

## Design voice

Warm cream paper with a single electric cobalt accent; clean, restrained modern business and consulting style.

Best for: Business / Consulting / Light / Modern. Replace placeholder copy and slide count freely, but keep the visual system below consistent.

## Color roles

| Role | Value | Usage |
|---|---|---|
| Background | `#FDFAE7` | Content slide background |
| Surface | `#F3F0DE` | Cards, table rows, comparison panels |
| Text | `#111111` | Headlines and body copy |
| Muted | `#6B6B6B` | Captions, footers, notes |
| Accent | `#1E2BFA` | Numbers, highlights, table header, accent bars |
| Accent 2 | `#111111` | Secondary accents only; do not use at scale |
| Line | `#D4D1BE` | Borders and dividers |
| Soft | `#ECEBF8` | Takeaway card, alternating rows |

Section pages use `#1E2BFA` background with `#FFFFFF` text; do not introduce arbitrary colors.

## Typography and hierarchy

- Heading font: `"Noto Sans CJK SC", "Microsoft YaHei", "PingFang SC", Arial, sans-serif`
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
- Path: `templates/blue-professional`
- Revision: `e5e204fb1f3b`
- License: MIT (full text in `LICENSE.txt`)
- Modification notice: pre-converted for aiti-ai / aiti-ppt into a fixed 1920x1080 conversion-friendly HTML layout kit with reworked layouts and placeholder content.
