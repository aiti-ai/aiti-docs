# aiti-ppt 演示模板库

> English version: [`README.en.md`](./README.en.md)

`aiti-ppt` 的「新建演示」模板目录。所有模板都已**预先转换**为 `ppt-deck` 规范的
1920×1080 `.ppt.html` 版式库，可直接用于预览、AI 填充与 PPTX 导出；每套模板提供
**中文 / 英文双语版本**（占位 HTML、预览图、设计规范与元数据）。

- 画廊页面：<https://aiti.pw/ppt-templates/>（可搜索/按标签筛选/逐页在线预览播放/全屏演示并下载模板）
- 设计规范 HTML 页：<https://aiti.pw/guide/ppt-templates/<id>.html>（英文 <https://aiti.pw/en/guide/ppt-templates/<id>.html>）；原始 `design.md` 仅保留下载，不再作为查看入口
- 每套模板的独立播放站：<https://aiti.pw/ppt-templates/<id>/> 重定向到 <https://aiti.pw/ppt-templates/<id>/template.ppt.html>（模板 HTML 自带标记为 `data-aiti-player` 的播放器，可直接播放；加 `?static=1` 为纯静态源稿，供导出/校验工具使用）
- 机器目录：<https://aiti.pw/ppt-templates/index.json>
- 扩展按需加载：打开「新建演示」时只拉 `index.json` 与缩略图；选择模板后才拉所需语言的 `template*.ppt.html` 与 `design*.md`，并缓存在本地。
- 许可证与来源见 [`SOURCES.md`](./SOURCES.md) / [`SOURCES.en.md`](./SOURCES.en.md) 与各模板目录下的 `LICENSE.txt`。

## 目录结构

```text
ppt-templates/
  index.html              # 模板画廊网页（读取 index.json；中英切换 + 逐页预览播放/全屏演示）
  index.json              # 机器可读目录（扩展/CLI 读取；含 locale 与双语字段）
  README.md               # 中文说明
  README.en.md            # 英文说明
  SOURCES.md              # 上游仓库、版本、许可证与修改说明（中文）
  SOURCES.en.md           # 上游仓库、版本、许可证与修改说明（英文）
  <id>/
    index.html            # 重定向到对应语言的 template*.ppt.html
    meta.json             # 模板元数据（中英名称/描述/标签、色板、文件、hash、来源）
    template.ppt.html     # 10 页固定 1920×1080 中文模板 + 内嵌播放器（直接打开即演示站点；?static=1 为纯静态源稿）
    template.en.ppt.html  # 10 页固定 1920×1080 英文模板 + 内嵌播放器
    design.md             # 给 AI 的中文设计规范
    design.en.md          # 给 AI 的英文设计规范
    preview.png           # 2×2 中文版式预览缩略图（1280×720）
    preview.en.png        # 2×2 英文版式预览缩略图（1280×720）
    LICENSE.txt           # 上游许可证全文 + 本项目修改说明
```

## 模板约定

- 每套模板 10 页标准版式：`cover / agenda / section / bullets / cards / compare / metrics / table / timeline / closing`，每页带 `data-layout` 与 `data-pptx-notes`。
- 模板 HTML 文件头遵循 [.ppt.html 演示格式规范](https://aiti.pw/guide/ppt-html-spec.html)：第一行 byte-0 标记 `<!-- aiti-ppt-deck:1 -->`，`<!DOCTYPE html>` 后带版本化 AI 格式提示注释 `<!-- aiti-ppt-deck-ai:1 ... -->`（指向完整规范，不要删除或改动该注释）。
- 所有 `.slide` 固定 `1920×1080`、`position: relative; overflow: hidden;`，只用固定 px；不使用 `vw/vh`、`transform` 动画、`backdrop-filter`、`clip-path`、`mix-blend-mode`、`conic-gradient`、内阴影或 `position: fixed/sticky`。
- 不引用外部图片或字体；字体使用系统字体栈（含 CJK 与 web-safe fallback）。模板只在 `data-aiti-player` 标记块内包含内嵌播放器 style/script，静态工具模式（`?static=1`）下该块显示为 `none` 且脚本不执行。
- 元数据双语：`name` / `nameEn`、`description` / `descriptionEn`、`tags` / `tagsEn`；文件成对：`template.ppt.html` / `template.en.ppt.html`、`design.md` / `design.en.md`、`preview.png` / `preview.en.png`。
- 中文占位文案为中文示例，英文版为英文示例；AI 按 `design*.md` 保留配色、字体层级与版式语言后替换内容。

## 新增或更新模板

1. 先确认上游仓库具备明确的白名单许可证（MIT / Apache-2.0 / CC0 / CC-BY-4.0），记录来源、commit 与上游路径。
2. 按上述约定生成中英两套 `template*.ppt.html`、`design*.md`、`preview*.png` 与 `meta.json`（`sha256` 覆盖 html / htmlEn / design / designEn / preview / previewEn）。
3. 把上游许可证全文与本项目修改说明写入 `LICENSE.txt`；Apache-2.0 来源同时保留 `NOTICE` 内容。
4. 更新 `index.json`（按 `meta.json` 重建，含 `default_locale: "zh"`、`locales: ["zh","en"]`），并运行校验：

```bash
node tools/validate-ppt-templates.mjs
```

5. 使用 `@aiti-ai/ppt-deck` 工具链验证中英两套模板：

```bash
node ../aiti-ai/skills/ppt-deck/scripts/validate.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html --json
node ../aiti-ai/skills/ppt-deck/scripts/validate.mjs docs/.vuepress/public/ppt-templates/<id>/template.en.ppt.html --json
node ../aiti-ai/skills/ppt-deck/scripts/preview.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html --out /tmp/tpl-preview
node ../aiti-ai/skills/ppt-deck/scripts/export.mjs docs/.vuepress/public/ppt-templates/<id>/template.ppt.html -o /tmp/tpl.pptx --json
```

## index.json 字段

| 字段 | 说明 |
|---|---|
| `schema_version` | 目录结构版本，当前为 `1` |
| `default_locale` / `locales` | 默认中文 `zh`；支持 `["zh", "en"]` |
| `template_count` | 模板数量 |
| `templates[]` | 模板元数据：`id` / `name` / `nameEn` / `description` / `descriptionEn` / `tags` / `tagsEn` / `scheme` / `palette` / `fonts` / `slideCount` / `layouts` / 中英文件路径 / `source` / `sha256` |

## 维护

- 独立播放站：运行 `node tools/build-ppt-template-sites.mjs` 可按 `meta.json` 将 `tools/ppt-template-player/` 的播放器内嵌进各 `template*.ppt.html`，并生成各 `<id>/index.html` 重定向页。
- 内嵌播放器脚本信任：若有人修改了模板里的 `data-aiti-player` 脚本，validator 会计算实际 hash；不在 `tools/ppt-template-player/trusted-hashes.json` 时不会直接拒绝——交互终端会询问是否接受（输入 y 即记录新 hash）；非交互环境会打印 `--trust-player-hash <hash>` 命令，确认接受后执行即可把新 hash 记入信任列表。
- 设计规范 HTML 页：由 VuePress 插件 `docs/.vuepress/plugins/ppt-template-docs.ts` 在构建期直接读取各 `design.md` / `design.en.md` 生成虚拟路由（`/guide/ppt-templates/<id>.html` 与 `/en/guide/ppt-templates/<id>.html`），不复制 Markdown 到 docs 源目录。

## 许可与署名

每个模板的上游版权归原作者所有，按各自许可证使用（MIT / Apache-2.0）。本项目对模板做了面向静态 HTML 与 PPTX 导出的预转换和重排，具体改动见每套模板的 `LICENSE.txt` 与 [`SOURCES.md`](./SOURCES.md)。
