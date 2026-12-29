# Tech Dark (科技暗黑) Template Design Guide

> Template ID: `lit-talk-dark` · Source: https://github.com/xiaoli1999/li-talk-skills (Apache-2.0) · Pre-converted for aiti-ppt as a 1920x1080 fixed-px layout kit.

## Design voice

Deep blue-black canvas with sky-blue and violet accents; product launches, tech talks and AI themes.

Best for: Tech / Dark / Launch / Dark. Replace placeholder copy and slide count freely, but keep the visual system below consistent.

## Color roles

| Role | Value | Usage |
|---|---|---|
| Background | `#0B1220` | Content slide background |
| Surface | `#141C2E` | Cards, table rows, comparison panels |
| Text | `#E6EEF8` | Headlines and body copy |
| Muted | `#8FA1B8` | Captions, footers, notes |
| Accent | `#38BDF8` | Numbers, highlights, table header, accent bars |
| Accent 2 | `#A78BFA` | Secondary accents only; do not use at scale |
| Line | `#243044` | Borders and dividers |
| Soft | `#111B2E` | Takeaway card, alternating rows |

Section pages use `#141C2E` background with `#E6EEF8` text; do not introduce arbitrary colors.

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

- Upstream: https://github.com/xiaoli1999/li-talk-skills
- Path: `skills/li-talk-skills (style: dark)`
- Revision: `6f648eca4d86`
- License: Apache-2.0 (full text in `LICENSE.txt`)
- Modification notice: pre-converted for aiti-ai / aiti-ppt into a fixed 1920x1080 conversion-friendly HTML layout kit with reworked layouts and placeholder content.
