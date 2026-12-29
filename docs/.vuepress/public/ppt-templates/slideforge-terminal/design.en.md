# Cyber Terminal (赛博终端) Template Design Guide

> Template ID: `slideforge-terminal` · Source: https://github.com/fanquanpp/slide-forge (MIT) · Pre-converted for aiti-ppt as a 1920x1080 fixed-px layout kit.

## Design voice

Black canvas with green monospace type and a command-line feel for technical teaching and geek talks.

Best for: Terminal / Geek / Dark / Tech. Replace placeholder copy and slide count freely, but keep the visual system below consistent.

## Color roles

| Role | Value | Usage |
|---|---|---|
| Background | `#0A0E0A` | Content slide background |
| Surface | `#111711` | Cards, table rows, comparison panels |
| Text | `#C8FACC` | Headlines and body copy |
| Muted | `#6F9E78` | Captions, footers, notes |
| Accent | `#38D39F` | Numbers, highlights, table header, accent bars |
| Accent 2 | `#E2E23F` | Secondary accents only; do not use at scale |
| Line | `#1E2A1E` | Borders and dividers |
| Soft | `#101910` | Takeaway card, alternating rows |

Section pages use `#111711` background with `#38D39F` text; do not introduce arbitrary colors.

## Typography and hierarchy

- Heading font: `Consolas, Menlo, "Noto Sans CJK SC", monospace`
- Body font: `Consolas, Menlo, "Noto Sans CJK SC", monospace`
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
- Path: `generator/themes.py#terminal`
- Revision: `4d6bf3ea06e8`
- License: MIT (full text in `LICENSE.txt`)
- Modification notice: pre-converted for aiti-ai / aiti-ppt into a fixed 1920x1080 conversion-friendly HTML layout kit with reworked layouts and placeholder content.
