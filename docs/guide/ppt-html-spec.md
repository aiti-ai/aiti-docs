---
title: .ppt.html 演示格式规范
icon: 📐
description: aiti-ppt 的 .ppt.html 文件格式完整规范——deck 标记、AI 作者注释、.slide 契约、转换白名单、旁白、模板播放器与工具链
tags: [guide, ppt, ppt-html, spec, aiti-ppt]
---

# .ppt.html 演示格式规范

> **为什么 HTML 优先？** AI 时代，演示的第一读者越来越多是 AI，而 HTML 是 AI 最擅长读写、也最具表现力的载体：结构、样式与内容同处一个文件，原生承载文字、矢量、布局、动效、音视频与交互；同时，全世界最活跃的工程投入都汇聚在 Web 平台，能力边界仍在持续扩大。我们的目标是**彻底移除 PPT 作为创作原点的依赖**：以 HTML 作为唯一需要维护的源文件，把编辑、预览、演示全部留在浏览器里；交付时按需导出带格式/图片版 PDF、带格式/图片版 PPTX，以及经 Video Studio 生成的视频——它们都只是输出格式，不再是创作工具或工作流中心。

`.ppt.html` 是 aiti-ppt 的演示工程文件格式：**一个自包含的 HTML 文件**，每页是一条
`.slide` 区块，浏览器里可直接预览/放映，工具链可将其转换为可编辑或图片版 PPTX，
也能把 PPTX 回导入成同格式 HTML。本页是格式的完整规范；[aiti-ppt 扩展页](/extensions/aiti-ppt.md)
介绍产品能力与安装，[PPT 模板库](/guide/ppt-templates/) 提供预转换好的模板设计规范。

> 英文版：[/en/guide/ppt-html-spec.html](/en/guide/ppt-html-spec.md)

## 1. 文件名与文件头

- 项目文件命名为 `*.ppt.html`，直接放在工作区中（没有隐藏工程目录）。
- **第 1 行（byte 0）必须是 deck 标记**：`<!-- aiti-ppt-deck:1 -->`。
  - 标记前不允许有 UTF-8 BOM、空行或其它注释；保存工具会自动剥掉 BOM。
  - pi-web-desktop 用它识别 `.ppt.html`；旧文件没有标记时仍可按文件名打开，保存/导入时补上。
  - `deck-index` 按字节区间做懒加载索引，标记与文件头注释都落在 prefix 区，不影响 `.slide` 分块。
- `<!DOCTYPE html>` 之后紧跟一段**给 AI 看的版本化注释**（AI authoring note）：

```html
<!-- aiti-ppt-deck:1 -->
<!DOCTYPE html>
<!-- aiti-ppt-deck-ai:1
  AI authoring note: this is a .ppt.html slide deck (aiti-ppt v1). Each slide is one .slide
  block, fixed 1920x1080 px (or the imported native size), position:relative; overflow:hidden.
  Use fixed-px layout, real text elements and data-pptx-notes="..." for speaker notes.
  Images: https (CORS) or data: URI. Narration: aiti-ppt-narration JSON block.
  Keep this note and the byte-0 deck marker; leave the data-aiti-player block untouched.
  Full spec: https://aiti.pw/guide/ppt-html-spec.html
-->
<html lang="zh-CN">
```

  - 注释版本号为 `aiti-ppt-deck-ai:1`；规范更新时递增版本，写入工具会原地替换旧注释而不是叠加。
  - 注释内容只是摘要与链接，不参与渲染/导出；AI 改稿时应保留它和第 1 行标记。
  - 没有 `<!DOCTYPE html>` 的历史文件，写入工具会把注释放在标记之后作为兜底。

## 2. 文档骨架与 `.slide` 契约

```html
<!-- aiti-ppt-deck:1 -->
<!DOCTYPE html>
<!-- aiti-ppt-deck-ai:1 ... -->
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Noto Sans CJK SC", "Microsoft YaHei", Arial, sans-serif; }
    .slide {
      width: 1920px; height: 1080px;      /* 固定 px，16:9 */
      position: relative;                 /* 必需 */
      overflow: hidden;                   /* 必需 */
      background: #fff;
      padding: 100px 120px;
    }
  </style>
</head>
<body>
  <section class="slide" data-pptx-notes="演讲者备注">
    ...
  </section>
  <section class="slide">...</section>
</body>
</html>
```

硬性规则：

1. **每页一条 `.slide` 元素**（通常是 `<section class="slide">`），全部直接放在 `<body>` 下；不要在外层套统一缩放/变换的容器。
2. `.slide` 固定尺寸：默认 `1920x1080` px；从 PPTX 导入的 deck 使用原 PPT 原生尺寸（常见 `960x540` px），工具链以第一条 `.slide` 的实际尺寸为准。
3. 每条 `.slide` 必须声明 `position: relative` 与 `overflow: hidden`。
4. 文字必须放在真实文本元素中：`h1`–`h6`、`p`、`li`、`td`、`span` 等；转换器测量最终 DOM 盒子。
5. 使用固定 px 布局；避免 `vw/vh/vmin/vmax` 与 `transform: translate/scale/skew`。`flex`/`grid` 排版安全，百分比尺寸在父级有固定 px 时可用。
6. 每页一个重点；每块文字 15 词左右上限较稳妥。
7. 演讲者备注写在 `.slide` 的 `data-pptx-notes="..."` 属性里；隐藏页加 `data-pptx-hidden="1"`（导出可编辑 PPTX 时标记为隐藏页，图片版跳过隐藏页）。
8. 模板中的 `data-layout="cover|agenda|section|bullets|cards|compare|metrics|table|timeline|closing"` 只是版式语义标记，可选；模板样式复用时可保留。
9. 图片使用 `https://…`（目标站允许 CORS）或 `data:image/...;base64,...`。本地相对路径在 CLI 脚本里可用（已实测），但通过面板/浏览器只传 HTML 文本时不解析本地文件。
10. 自定义 `font-family` 必须带 web-safe fallback（如 `Arial, sans-serif`）；字体可用系统字体栈或带 CORS 的 `@font-face` woff2 / Google Fonts `<link crossorigin="anonymous">`。
11. 不要使用 `position: fixed/sticky`、`backdrop-filter`、`clip-path`、`mix-blend-mode`、`conic-gradient`、内阴影、内联 `animation`/`transition` 等禁止项（详见 §3 白名单）。

## 3. 转换白名单（HTML → PPTX）

状态说明：**safe** = 可自由使用；**caveat** = 有条件可用；**blocked** = 会被丢弃或破坏导出，请改用替代方案。

### 3.1 布局

| 特性 | 状态 | 说明 |
|---|---|---|
| `.slide` 上 `position: relative` | safe | 必需锚点 |
| `position: absolute` + px `left/top/width/height` | safe | 最可预测的定位方式 |
| `flex` / `grid` / `gap` / `justify-content` / `align-items` | safe | 以最终测量矩形为准 |
| `transform: rotate(deg)` | safe | 映射为形状旋转 |
| `transform: translate/scale/skew/matrix` | **blocked** | 被忽略；用 `left/top` 或最终宽高 |
| `vh` / `vw` / `vmin` / `vmax` | **blocked** | 使用固定 px |
| `%` 尺寸 | caveat | 父级有固定 px 时可用 |
| `float` | caveat | 脆弱，优先 flex/grid |

### 3.2 颜色与背景

| 特性 | 状态 | 说明 |
|---|---|---|
| `background-color`（hex/rgb/rgba/命名色） | safe | |
| `linear-gradient(angle, stops)` | safe | 支持多停靠点与透明停靠点 |
| `radial-gradient` | caveat | 仅简单情形可靠 |
| `conic-gradient` | **blocked** | 不支持 |
| `background-image: url(https://…)` | safe | 需要 HTTPS + CORS |
| 多层背景 | caveat | 仅第一层可靠；改用叠放 div |
| `mix-blend-mode` / `background-blend-mode` | **blocked** | 被忽略 |
| `opacity` | safe | 应用到形状 |

### 3.3 边框、圆角与阴影

| 特性 | 状态 | 说明 |
|---|---|---|
| `border: Npx solid <color>` | safe | 支持分方向边框 |
| 虚线/点线边框 | caveat | 常近似为实线 |
| `border-radius`（px / % / 逐角） | safe | |
| `outline` | **blocked** | 改用 `border` |
| 外层 `box-shadow` | safe | 角度与距离可映射；仅第一个阴影 |
| 内阴影 / 多阴影 | **blocked** / caveat | 内阴影忽略；仅保留第一个外阴影 |
| `text-shadow` | caveat | 常被丢弃 |

### 3.4 排版

| 特性 | 状态 | 说明 |
|---|---|---|
| 带 web-safe fallback 的 `font-family` | safe | 始终以 `Arial, sans-serif` 等收尾 |
| `font-size` px | safe | 保留小数 pt |
| `font-weight` / `font-style` / `line-height` / `letter-spacing` | safe | |
| `text-align` / `text-transform` / `text-decoration` / `white-space` | safe | |
| 带 CORS 的 woff2 `@font-face` | safe | 自动内嵌；Google Fonts `<link>` 需 `crossorigin="anonymous"` |
| `-webkit-text-stroke` | safe | 原生文字描边 |
| `word-break` / `overflow-wrap` | caveat | CJK 文本框自动增高 |

### 3.5 图片与 SVG

| 特性 | 状态 | 说明 |
|---|---|---|
| `<img src="https://…">`（带 CORS） | safe | |
| `<img src="data:image/…;base64,…">` | safe | 最便携 |
| `<img src="./local.png">` | caveat | CLI 可用；浏览器-only 入口不解析 |
| `object-fit: cover/contain/fill` | safe | |
| 图片 `border-radius` | safe | 画布蒙版，无光晕 |
| `loading="lazy"` | **blocked** | 测量时图片可能未加载 |
| 内联 SVG | safe | 保持简单；复杂滤镜可能被栅格化 |

### 3.6 元素

| 特性 | 状态 | 说明 |
|---|---|---|
| `h1`–`h6`、`p`、`ul/ol/li`、`table`、`img`、`div`、`span`、`b/i/u`、`br` | safe | |
| `video` / `audio` | **blocked** | 无法表示 |
| `canvas` / `iframe` | caveat | 通常被栅格化或跳过 |
| `input` / `textarea` / `select` | **blocked** | 只支持静态文字 |
| `position: fixed/sticky` | **blocked** | 会重复或覆盖每一页导出 |
| `backdrop-filter` / `clip-path` | **blocked** | 转换器忽略 |
| 内联 `animation` / `transition` | caveat | 使用白名单动画类（如需要动效） |

### 3.7 Emoji 与 CJK

- Emoji 以文字导出，最终外观由目标机器字体决定；需要可移植时优先简单符号。
- CJK 可用；建议使用两端都有的字体（`Microsoft YaHei`、`Noto Sans CJK SC`、`PingFang SC`），或提供 CORS web font。

## 4. 旁白（Narration）

旁白嵌在文件末尾的 JSON 块里，放映/发布时不直接渲染在页面上：

```html
<script type="application/json" id="aiti-ppt-narration">
{
  "version": 1,
  "voice": "zh-CN-XiaoxiaoNeural",
  "rate": 1,
  "autoplay": false,
  "slides": [
    {
      "text": "大家好。[[pause 1.5]]今天讲三件事。",
      "durationMs": 12000,
      "audio": "deck.ppt.assets/narration-1.mp3",
      "subtitle": "ASR 识别文本"
    }
  ]
}
</script>
```

- 断点语法：`[[pause 1.5]]`（秒）、`[[pause 800ms]]`、裸 `[[pause]]` = 1 秒。
- `durationMs`：该页总展示时长（0 = 跟随语音结束）。
- `audio`：可选录音音频相对路径（通常放 `<name>.ppt.assets/`）；`subtitle`：可选字幕文本。
- `autoplay`：可选顶层布尔值，发布站点时自动开始播放。
- 该块永远不会被渲染进幻灯片画面或发布页面正文。

## 5. 模板与内嵌播放器

开源模板库（<https://aiti.pw/ppt-templates/>）中的 `template*.ppt.html` 在普通浏览器中直接打开即可播放：
模板 HTML 内嵌一段标记为 `<!-- aiti-ppt-player:start --> … <!-- aiti-ppt-player:end -->` 的自包含播放器块
（`data-aiti-player="1"`，样式/脚本带 `data-aiti-player-style` / `data-aiti-player-script` 与内容 hash）：

- 直接打开模板：播放器生效，支持中英切换、自动播放、键盘/触摸翻页与全屏。
- 工具链（validate / preview / export）打开本地 deck 时追加 `?static=1`：播放器休眠，看到纯静态叠放的源稿。
- **编辑模板时不要修改 `data-aiti-player` 块**；只改 `.slide` 内容与主题 CSS。模板校验器会核对播放器脚本 hash 白名单。

模板通常还带 `data-aiti-template-id` / `data-aiti-template-lang` 属性与 `data-layout` 版式语义；
每套模板另附 `design.md` / `design.en.md` 设计规范、`preview*.png` 缩略图与 `LICENSE.txt`。

## 6. 工具链与面板行为

工具包：`@aiti-ai/ppt-deck`（源码位于 aiti-ai 的 `skills/ppt-deck/`，另见 npm 包）。
常用命令（在该目录下执行）：

```bash
node scripts/validate.mjs deck.ppt.html [--strict] [--json]
node scripts/preview.mjs deck.ppt.html --out /tmp/deck-preview
node scripts/export.mjs deck.ppt.html -o deck.pptx              # 可编辑 PPTX（默认）
node scripts/export.mjs deck.ppt.html --image -o deck-image.pptx # 高保真图片 PPTX
node scripts/export-pdf.mjs deck.ppt.html -o deck.pdf           # 带格式 PDF（默认）
node scripts/export-pdf.mjs deck.ppt.html --image -o deck-image.pdf # 高保真图片 PDF
node scripts/import.mjs deck.pptx -o deck.ppt.html              # PPTX → HTML
node scripts/narration.mjs deck.ppt.html --generate --write
node scripts/export.mjs deck.ppt.html -o deck.pptx --template corp.pptx --base-layout "Title Slide"
node scripts/templates.mjs get blue-professional --lang en --out deck.ppt.html --design-out design.md
node scripts/publish.mjs deck.ppt.html --out publish-demo --target local
node scripts/video.mjs deck.ppt.html --out deck.mp4
```

- `validate` 检查溢出、越界、过小字号、不支持标签等；`--strict` 把警告升级为失败。
- `export` 默认 `editable`（原生文本框/形状/表格），`--image` 为逐页截图版；`--width/--height` 单位英寸（`10 x 5.625` = 16:9）。可编辑转换使用 vendored 的 `dom-to-pptx@2.1.3` 浏览器 bundle（MIT；不直接依赖其 npm 包，以免引入 Puppeteer 与第二套 Chrome 下载，详见工具包的 `vendor/README.md`）。
- `export-pdf` 有 `formatted`（默认，Chromium 打印：保留可选文本、矢量与链接）与 `image`（`--image`，逐页 `.slide` 截图后合成，还原度最高但文本不可选）两种模式；均跳过 `data-pptx-hidden="1"` 隐藏页，按 `.slide` 原生尺寸（如 1920×1080px → 1440×810pt）逐页输出。
- 浏览器渲染统一走 **Playwright 1.63.0 Chromium**（`~/.cache/ms-playwright`）——与 Video Studio 共用同一个包和同一份浏览器缓存，不需要另装 Puppeteer/Chrome。
- `import` 输出 PPTX 原生尺寸的 deck，继承隐藏页标记；过大图片会按展示框 2× 降采样；同一张内联图片通过 CSS 自定义属性 `var(--ppt-img-N)` 复用（懒加载索引器会把 `:root{--ppt-img-N:url(data:...)}` 移到 sidecar）。
- `publish` 生成独立静态站点（`index.html` + `assets/` + `manifest.json`），可用 `--no-voice` 生成静音站。
- 上传/打开 `.ppt.html` 到 pi-web 的 aiti-ppt 面板：预览/编辑/保存同一文件，外部改动经 `fs.watch` + SSE 自动同步；大 deck 走字节区间懒加载（`/deck/manifest`、`/deck/slides` 等接口），不整文加载。

## 7. 版本与兼容

| 版本标识 | 当前值 | 含义 |
|---|---|---|
| `<!-- aiti-ppt-deck:1 -->` | 1 | deck 文件类型标记（byte 0） |
| `<!-- aiti-ppt-deck-ai:1 ... -->` | 1 | AI 作者注释；内容/链接更新时递增 |
| 规范页面 | 本文 | `https://aiti.pw/guide/ppt-html-spec.html`（中文）/ `https://aiti.pw/en/guide/ppt-html-spec.html`（English） |

- 没有 deck 标记的旧文件仍兼容（按 `*.ppt.html` 文件名识别）；写入/保存工具会补上标记与最新 AI 注释。
- 格式保持向后兼容；新增能力以可选属性/注释版本演进，不强制重写旧 deck。

## 相关链接

- [aiti-ppt 扩展页](/extensions/aiti-ppt.md)
- [PPT 模板库设计规范](/guide/ppt-templates/)
- [模板库静态目录](https://aiti.pw/ppt-templates/)
- [@aiti-ai/ppt-deck (npm)](https://www.npmjs.com/package/@aiti-ai/ppt-deck)
