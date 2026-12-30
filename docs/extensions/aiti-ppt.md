---
title: aiti-ppt（HTML 演示工作台）
icon: 🎞️
ext:
  id: aiti-ppt
  name: HTML 演示（编辑 / 放映 / 导出）
  nameEn: "HTML Presentations"
  description: 在 pi-web 里用 HTML 写演示、编辑、逐片预览与全屏放映，导出带格式或图片版 PDF、可编辑 PPTX 或高保真图片 PPTX，PPTX 可回导入可编辑 HTML；逐片旁白（断点/时长/录音/ASR 字幕）、经 Video Studio 出视频、deck 库与静态发布
  descriptionEn: "Author, edit, preview and present HTML decks in pi-web; export formatted or image PDF, editable or high-fidelity image PPTX, import PPTX back into editable HTML; per-slide narration with break points and ASR subtitles, video export via Video Studio, a per-workspace deck library and static publishing."
  soul: 讲稿和演示，从此双向奔赴。
  iconUrl: "/ext-icons/aiti-ppt.svg"
  soulEn: "Decks and slides, finally speaking both ways."
  type: extension
  category: 媒体
  version: "0.1.11"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-ppt"
  license: MIT
  tags: [ppt, pptx, slides, presentation, deck, html, export, import, narration, tts, asr, video, office]
  installable: true
  defaultBundled: false
---

# aiti-ppt（HTML 演示工作台）

> ❝ **讲稿和演示，从此双向奔赴。** ❞

> **为什么 HTML 优先？** AI 时代，演示的第一创作者甚至第一读者越来越多是 AI，而 HTML 是 AI 最擅长读写、也最具表现力的载体：结构、样式与内容同处一个文件，原生承载文字、矢量、布局、动效、音视频与交互；全世界的工程投入都汇聚在 Web 平台。我们的目标是**彻底移除 PPT 作为创作原点的依赖**：HTML 是唯一需要维护的源文件，编辑、预览、演示都在浏览器里完成；带格式/图片版 PDF 与 PPTX、以及经 Video Studio 生成的视频按需导出——它们都只是输出格式，不再是创作工具或工作流中心。

`aiti-ppt` 把 pi-web 变成演示工作台：用 HTML 写 `.slide` 区块组稿，编辑、逐片预览或全屏放映，
一键导出 **带格式 / 图片版 PDF** 与 **可编辑 / 高保真图片 PPTX**；
现有的 `.pptx` 也能回导入可编辑 HTML 再改再导。扩展本身只是 UI 与进程边界——
重活委托给 [`@aiti-ai/ppt-deck`](https://www.npmjs.com/package/@aiti-ai/ppt-deck) 工具包，
子进程执行，绝不阻塞宿主事件循环。

## 能力

- **预览与放映**：deck 逐片预览；全屏演示支持键盘/滚轮翻页、演讲者备注、自动播放。
- **页面设置（自定义元素）**：页眉/页脚（`<ppt-header>` / `<ppt-footer>`）、背景样式（`<ppt-background>`）、页码（`<ppt-page-number>`，支持 `mode=hold/skip`、`start`、`{n}`/`{total}`/`{subtotal}` 与零填充）属性即配置，样式用标准 CSS；面板可应用到全部/仅补缺失/仅当前页，编辑时自动同步页码；背景图上传存 `<stem>-<hash8>.ppt.assets/`（hash 命名 + `meta.json`，重命名自动迁移引用）。这些约定对 AI 不是限制：AI 完全也可以按照自己的需求重新组织这些信息（例如内联元素、统一 CSS 或自定义结构），只要最终渲染与导出结果正确即可。
- **导出 PPTX（两种模式）**
  - `editable`（默认）：dom-to-pptx 转出**原生**文本框/形状/表格，PPT 里可直接改；
  - `image`：逐片截图合成，版式 1:1 高保真。
- **导出 PDF（两种模式）**
  - `formatted`（默认）：Chromium 打印，保留可选文本、矢量与链接；
  - `image`：逐页整图截图合成，还原度最高（文本不可选）；两种模式都自动跳过隐藏页。
- **回导入**：把 `.pptx` 转回可编辑 HTML，继续在 pi-web 里改。
- **逐片旁白**：每片用 `<ppt-narration>` 元素记录旁白文本（`[[pause 1.5]]` 断点）、时长与字幕；来源支持 TTS 自动生成（可预生成试听）或用户录制/附加音频（录制优先；可随时恢复为 TTS，旧音频入回收站）；
  ASR 可把录音转成字幕（走 `aiti-ai-speek` / `aiti-ai-input` 服务，装了才有）。
- **AI 修复**：导入/导出的产物可与工具包文档一起交给聊天 agent，让 AI 修版式细节。
- **新建演示**：支持「仅模板」「仅 AI 指令」「选择模板 + AI 指令」三种方式；模板库按需从公开静态目录加载，AI 生成会同时带上模板设计规范与 `ppt-deck` skill 约束。
- **deck 库**：按工作区保存的演示库。
- **视频导出**：deck → 演示视频，走 [aiti-video-studio](aiti-video-studio.md)（装了才有）。
- **静态发布**：deck 发布为静态站点（GitHub Pages / EdgeOne）。
- **文件格式**：`.ppt.html` 开头带 byte-0 deck 标记与给 AI 的版本化格式注释（`<!-- aiti-ppt-deck-ai:2 ... -->`），指向完整规范 [.ppt.html 演示格式规范](/guide/ppt-html-spec.md)。

## 工具包依赖与查找顺序

运行时按以下顺序找到 `ppt-deck` 工具包，找到即用：

1. `AITI_PPT_SKILL_DIR` 环境变量（显式覆盖）
2. `node_modules/@aiti-ai/ppt-deck`（声明的依赖，pi-web 安装层自带）
3. `<cwd>/skills/ppt-deck`（在 aiti-ai 检出内运行）
4. `~/.pi/agent/skills/ppt-deck`（安装的 skill）

## 安装

npm 包独立于 pi-web 主包发布：

```bash
npm i -g @aiti-ai/aiti-ppt     # 或放入 pi-web 扩展层
```

## 使用

1. 在聊天里让 AI 起草一份演示（"把这次发布要点做成一页七片的 HTML 演示"），或打开
   扩展面板的 **PPT** 入口点 **新建演示**：选择开源模板（18 套预设，可留空用空白模板）、
   可选输入 AI 指令，创建后可直接编辑或交给 AI 生成；也可以直接上传/选择 `.ppt.html` deck；
2. 逐片预览、改稿、配音旁白；
3. 导出 `editable` / `image` PPTX，或 `formatted` / `image` PDF（`formatted` 保留可选文本/矢量，`image` 逐页截图还原度最高）；也可回导入、出视频、发静态站。

## 模板库

- 模板为**中英双语**：`template.ppt.html` / `template.en.ppt.html`、`design.md` / `design.en.md`、`preview.png` / `preview.en.png`，元数据含 `descriptionEn` / `tagsEn`；新建时按所选语言生成项目并给 AI 对应的设计规范。

- 模板画廊：<https://aiti.pw/ppt-templates/>（可搜索/筛选/逐页预览播放/全屏演示并下载）；模板 HTML 内嵌标记为 `data-aiti-player` 的自包含播放器，直接打开即演示站点（中英切换、自动播放、全屏、键盘/触摸翻页）；`/ppt-templates/<id>/` 重定向到对应语言模板，`?static=1` 为纯静态源稿（工具链校验/导出自动使用）；机器目录 `index.json`；每套模板含 `template.ppt.html`、`design.md`、`preview.png`、`LICENSE.txt`（另附英文版）。
- 来源：`beautiful-html-templates`、`slide-forge`、`minimal-elegant-ppt-skill`（MIT）与 `li-talk-skills`（Apache-2.0），逐套保留上游许可证与修改说明（见目录内 `SOURCES.md`）。
- 按需加载：打开新建弹窗时才拉取目录与缩略图，选中模板后才拉取模板 HTML 与设计规范；本地缓存，离线仍可用已缓存模板或「空白 + AI」。
- 可用 `AITI_PPT_TEMPLATES_DIR` / `AITI_PPT_TEMPLATES_BASE` / `AITI_PPT_TEMPLATES_CACHE` 覆盖目录、远端基址与缓存目录；CLI：`node skills/ppt-deck/scripts/templates.mjs get <id> --lang zh|en --out deck.ppt.html`。

导入/导出完成后，扩展会把产物与工具包文档一起递给聊天 agent，一句"把第 3 页的表格
对齐"就能让 AI 接手修版式。
