---
title: image-audit (image spec review & annotation)
icon: 🖼️
description: Agent skill + npx CLI that reviews an image against any written specification and annotates the findings back onto it (boxes, badges, legend, conclusion card)
---

# image-audit (image spec review & annotation)

> ❝ **Put the conclusion where the problem is.** ❞

Check an image against any written specification and draw the findings back onto it: colored boxes, numbered badges, a per-item legend and a conclusion card. The spec can be a regulation, a national or industry standard, a design system, a brand guide, a nameplate or instruction requirement, a screenshot or a UI mock — the tool itself is not tied to any industry.

One package, two pieces:

- **Agent skill** (`skills/image-audit/SKILL.md`): the review workflow, evidence discipline and output contract.
- **CLI** (`npx @aiti-ai/image-audit`): renders the annotated image, calibrates coordinates, crops for self-check, validates the spec.

## Install

This is a **pi plugin / skill package**, not a pi-web extension: it installs into `~/.pi/agent` and never shows up in the extman extension list.

```sh
# pi package (recommended: skill and CLI in one install)
pi install npm:@aiti-ai/image-audit

# skills.sh ecosystem, skill only
npx skills add aiti-ai/image-audit -a pi

# no install, use the CLI directly
npx @aiti-ai/image-audit --help
npm i -g @aiti-ai/image-audit
```

## Commands

```sh
image-audit annotate spec.json                 # render (spec.out or <image>-annotated.png)
image-audit annotate spec.json --out r.png --scale 2
image-audit annotate spec.json --format webp --quality 90
image-audit inspect original.png --axis both --step 4   # dark row/column profile (coordinate calibration)
image-audit crop original.png --rect 577,19,96,91 --scale 3 --nearest -o /tmp/zoom.png
image-audit validate spec.json --strict        # exit 2 on errors / strict warnings
image-audit init -o spec.json                  # starter spec
```

Exit codes: `0` ok · `1` usage/IO/render error · `2` spec validation failed.
Relative `image`/`out` paths resolve against the spec file.

## Spec JSON

Coordinates are image pixels:

```json
{
  "image": "./original.png",
  "out": "./annotated.png",
  "title": "Interface spec review",
  "boxes": [{ "n": 1, "rect": [120, 64, 360, 120], "color": "red", "width": 3 }],
  "items": [{ "n": 1, "color": "red", "title": "Button: text contrast", "detail": "Design spec §3.2 requires ≥ 4.5:1; measured about 3.1:1." }],
  "summary": [{ "text": "1. Fix the contrast first.", "color": "red" }]
}
```

Common fields: `boxes` (solid/dashed boxes, badges, short in-image labels), `checks` (green checks), `items` (legend), `summary` (conclusion card), `panel_width`. Colors: `red` / `orange` / `blue` / `green` / `dark` / `grey`, `#rrggbb`, `rgb(r,g,b)` or `[r,g,b]`. The full field reference ships with the package: `skills/image-audit/references/spec-schema.md`.

## Skill workflow

1. Read the image and record its pixel size.
2. Build a checklist from the spec, each requirement with its clause id and exact text.
3. Review item by item: conclusion + evidence + concrete fix.
4. Calibrate coordinates with `inspect` / `crop`; never eyeball.
5. Write the spec JSON and `annotate`.
6. Self-check the output image (crop and zoom dense areas).
7. Reply with the output path and a summary.

Four conclusion levels: **red (fail)** only for a clear violation of an explicit requirement; **orange (verify)** for ambiguity, a threshold that needs measuring or imprecise wording; **blue (info)** for something not mandatory but worth noting; **green check** for a verifiably satisfied requirement. An item without a source is at most orange, never red.

## Environment and fonts

- Node ≥ 18, `npx`.
- A CJK font is auto-detected (Windows `msyh.ttc`, macOS `PingFang.ttc`, Linux Noto CJK / WQY); override with `--font <path>` or `IMAGE_AUDIT_FONT`. On a bare container install `fonts-noto-cjk`.
- Everything runs locally: images are never uploaded and nothing calls the network.

## Related

- Spec-driven extension development: [Extension development](/en/ext-dev/)
- Other pi plugins: [pi-subagents](/en/extensions/pi-subagents.html), [pi-session-search](/en/extensions/pi-session-search.html)
