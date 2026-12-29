# Academic (学术严谨) Template Design Guide

> Template ID: `slideforge-academic` · Source: https://github.com/fanquanpp/slide-forge (MIT) · Pre-converted for aiti-ppt as a 1920x1080 fixed-px layout kit.

## Design voice

Calm gray-blue palette with serif headings and rigorous structure for research, teaching and data reports.

Best for: Academic / Research / Rigorous / Light. Replace placeholder copy and slide count freely, but keep the visual system below consistent.

## Color roles

| Role | Value | Usage |
|---|---|---|
| Background | `#FFFFFF` | Content slide background |
| Surface | `#F4F6F8` | Cards, table rows, comparison panels |
| Text | `#22252A` | Headlines and body copy |
| Muted | `#6B7280` | Captions, footers, notes |
| Accent | `#34508C` | Numbers, highlights, table header, accent bars |
| Accent 2 | `#B4552D` | Secondary accents only; do not use at scale |
| Line | `#DDE3EA` | Borders and dividers |
| Soft | `#E9EDF3` | Takeaway card, alternating rows |

Section pages use `#34508C` background with `#F4F6F8` text; do not introduce arbitrary colors.

## Typography and hierarchy

- Heading font: `Georgia, "Noto Serif CJK SC", "Songti SC", SimSun, serif`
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

- Upstream: https://github.com/fanquanpp/slide-forge
- Path: `generator/themes.py#academic`
- Revision: `4d6bf3ea06e8`
- License: MIT (full text in `LICENSE.txt`)
- Modification notice: pre-converted for aiti-ai / aiti-ppt into a fixed 1920x1080 conversion-friendly HTML layout kit with reworked layouts and placeholder content.
