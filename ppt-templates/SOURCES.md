# 模板来源与许可（SOURCES）

> English version: [`SOURCES.en.md`](./SOURCES.en.md)

本目录的模板来自以下开源仓库，均已核对仓库级 LICENSE，并在每套模板的 `LICENSE.txt` 中保留许可证全文与修改说明。
所有模板都经过预转换（1920×1080 固定 px 中英双语 HTML 版式库、重排 10 个占位版式、补齐 `design.md` / `design.en.md` 与双语预览图），
上游版权归原作者所有。

| 上游仓库 | 许可证 | 版本（commit） | 选入模板 | 上游路径 |
|---|---|---|---|---|
| <https://github.com/zarazhangrui/beautiful-html-templates> | MIT | `e5e204fb1f3b` | `blue-professional`、`soft-editorial`、`signal-institution`（上游 `signal`）、`monochrome-ledger`（上游 `monochrome`）、`studio-yellow`（上游 `studio`）、`coral-cream`（上游 `coral`）、`cobalt-grid`、`editorial-forest` | `templates/<slug>/` |
| <https://github.com/fanquanpp/slide-forge> | MIT | `4d6bf3ea06e8` | `slideforge-brockmann`、`slideforge-corporate`、`slideforge-academic`、`slideforge-terminal`、`slideforge-luxury`、`slideforge-bauhaus` | `generator/themes.py`（对应主题 token） |
| <https://github.com/sky-awe/minimal-elegant-ppt-skill> | MIT | `ad62d688bc5e` | `minimal-elegant` | `skills/minimal-elegant-ppt/` |
| <https://github.com/xiaoli1999/li-talk-skills> | Apache-2.0 | `6f648eca4d86` | `lit-talk-ink`（风格 `ink`）、`lit-talk-paper`（风格 `paper`）、`lit-talk-dark`（风格 `dark`） | `skills/li-talk-skills/`（风格说明与设计 token） |

## 修改说明

- `beautiful-html-templates`（MIT）：提取各套设计系统的配色、字体与设计语气，重排为本目录统一的中英双语 10 页固定像素版式库；去掉 `vw/vh`、动画与转换黑名单 CSS，替换为中英文占位内容与系统字体栈。
- `slide-forge`（MIT）：依据 `generator/themes.py` 的主题色板/字体/圆角/装饰 token 生成中英双语规范 HTML 模板。
- `minimal-elegant-ppt-skill`（MIT）：依据其 `design-guide.md` 的白底深绿配色、字号层级与版式语义生成中英双语规范 HTML 模板。
- `li-talk-skills`（Apache-2.0）：依据其 `references/styles.md` 中 `ink` / `paper` / `dark` 三种风格说明与视觉语言生成中英双语规范 HTML 模板；保留上游 NOTICE 署名与 Apache-2.0 全文，并标注已修改。

## 未采用的来源

以下类型的仓库不纳入模板库：

- 模板为非商用（NC）许可（例如模板目录单独声明禁止商用）；
- 仓库标注许可证但 README/来源声明版权归原始作者且授权不明；
- 无 LICENSE 或来源不明的模板搬运合集。

## 维护

- 目录索引：`index.json`（按各 `<id>/meta.json` 重建）；画廊页：`index.html`（<https://aiti.pw/ppt-templates/>）。
- 结构校验：`node tools/validate-ppt-templates.mjs`。
- 模板规范与新增流程：见 `README.md`（English: `README.en.md`）。
