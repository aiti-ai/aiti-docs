# Template Sources and Licenses (SOURCES)

All templates in this directory come from the following open-source repositories.
Each repository-level LICENSE has been verified, and each template keeps the full
license text and modification notice in its `LICENSE.txt`. All templates were
pre-converted (fixed 1920x1080 HTML layout kits, 10 placeholder layouts,
`design.md` / `design.en.md`, Chinese and English previews). Upstream copyrights
remain with their respective authors.

| Upstream repository | License | Revision (commit) | Templates | Upstream path |
|---|---|---|---|---|
| <https://github.com/zarazhangrui/beautiful-html-templates> | MIT | `e5e204fb1f3b` | `blue-professional`, `soft-editorial`, `signal-institution` (upstream `signal`), `monochrome-ledger` (upstream `monochrome`), `studio-yellow` (upstream `studio`), `coral-cream` (upstream `coral`), `cobalt-grid`, `editorial-forest` | `templates/<slug>/` |
| <https://github.com/fanquanpp/slide-forge> | MIT | `4d6bf3ea06e8` | `slideforge-brockmann`, `slideforge-corporate`, `slideforge-academic`, `slideforge-terminal`, `slideforge-luxury`, `slideforge-bauhaus` | `generator/themes.py` (theme tokens) |
| <https://github.com/sky-awe/minimal-elegant-ppt-skill> | MIT | `ad62d688bc5e` | `minimal-elegant` | `skills/minimal-elegant-ppt/` |
| <https://github.com/xiaoli1999/li-talk-skills> | Apache-2.0 | `6f648eca4d86` | `lit-talk-ink` (style `ink`), `lit-talk-paper` (style `paper`), `lit-talk-dark` (style `dark`) | `skills/li-talk-skills/` (style docs and tokens) |

## Modification notes

- `beautiful-html-templates` (MIT): extracted each design system's palette, typography and tone; reworked into the shared 10-layout fixed-pixel kit; removed `vw/vh`, animations and blocked CSS; replaced with bilingual placeholder content and system font stacks.
- `slide-forge` (MIT): generated bilingual layout kits from the theme palette/font/radius/decor tokens in `generator/themes.py`.
- `minimal-elegant-ppt-skill` (MIT): generated bilingual layout kits based on its `design-guide.md` palette, type scale and layout semantics.
- `li-talk-skills` (Apache-2.0): generated bilingual layout kits from the `ink` / `paper` / `dark` style descriptions in `references/styles.md`; kept the upstream NOTICE attribution and Apache-2.0 text and marked the files as modified.

## Excluded sources

- Templates under non-commercial (NC) licenses (e.g. template folders with separate commercial restrictions).
- Repositories with an unclear license or a README stating copyright belongs to original authors without explicit permission.
- Repositories without a LICENSE or with unknown provenance.

## Maintenance

- Catalog: `index.json` (rebuilt from each `<id>/meta.json`); gallery page: `index.html` (<https://aiti.pw/ppt-templates/>).
- Structure validation: `node tools/validate-ppt-templates.mjs`.
- Conventions and adding templates: see `README.md` / `README.en.md`.
