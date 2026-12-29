---
title: aiti-ppt（PPT 导出与放映）
icon: 🎞️
ext:
  id: aiti-ppt
  name: PPT 导出（HTML → PPTX）
  nameEn: "PPT Export"
  description: 在 pi-web 里写 HTML 演示、逐片预览与全屏放映，导出可编辑 PPTX（原生文本/形状/表格）或高保真图片 PPTX，PPTX 可回导入可编辑 HTML；逐片旁白（断点/时长/录音/ASR 字幕）、经 Video Studio 出视频、deck 库与静态发布
  descriptionEn: "Author HTML decks in pi-web with per-slide preview and fullscreen presenting; export an editable PPTX (native text/shapes/tables) or a high-fidelity image PPTX, import PPTX back into editable HTML; per-slide narration with break points and ASR subtitles, video export via Video Studio, a per-workspace deck library and static publishing."
  soul: 讲稿和 PPT，从此双向奔赴。
  iconUrl: "/ext-icons/aiti-ppt.svg"
  soulEn: "Decks and PPTX, finally speaking both ways."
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

# aiti-ppt（PPT 导出与放映）

> ❝ **讲稿和 PPT，从此双向奔赴。** ❞

`aiti-ppt` 把 pi-web 变成演示工作台：用 HTML 写 `.slide` 区块组稿，逐片预览或全屏放映，
一键导出 **可编辑 PPTX**（原生文本框、形状、表格）或 **高保真图片 PPTX**（每页整图）；
现有的 `.pptx` 也能回导入可编辑 HTML 再改再导。扩展本身只是 UI 与进程边界——
重活委托给 [`@aiti-ai/ppt-deck`](https://www.npmjs.com/package/@aiti-ai/ppt-deck) 工具包，
子进程执行，绝不阻塞宿主事件循环。

## 能力

- **预览与放映**：deck 逐片预览；全屏演示支持键盘/滚轮翻页、演讲者备注、自动播放。
- **导出 PPTX（两种模式）**
  - `editable`（默认）：dom-to-pptx 转出**原生**文本框/形状/表格，PPT 里可直接改；
  - `image`：逐片截图合成，版式 1:1 高保真。
- **回导入**：把 `.pptx` 转回可编辑 HTML，继续在 pi-web 里改。
- **逐片旁白**：每片配旁白文本（`[[pause 1.5]]` 断点、总时长控制）、现场录音；
  ASR 可把录音转成字幕（走 `aiti-ai-speek` / `aiti-ai-input` 服务，装了才有）。
- **AI 修复**：导入/导出的产物可与工具包文档一起交给聊天 agent，让 AI 修版式细节。
- **新建演示**：支持「仅模板」「仅 AI 指令」「选择模板 + AI 指令」三种方式；模板库按需从公开静态目录加载，AI 生成会同时带上模板设计规范与 `ppt-deck` skill 约束。
- **deck 库**：按工作区保存的演示库。
- **视频导出**：deck → 演示视频，走 [aiti-video-studio](aiti-video-studio.md)（装了才有）。
- **静态发布**：deck 发布为静态站点（GitHub Pages / EdgeOne）。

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
3. 导出 `editable` / `image` PPTX 下载；或回导入、出视频、发静态站。

## 模板库

- 模板为**中英双语**：`template.ppt.html` / `template.en.ppt.html`、`design.md` / `design.en.md`、`preview.png` / `preview.en.png`，元数据含 `descriptionEn` / `tagsEn`；新建时按所选语言生成项目并给 AI 对应的设计规范。

- 模板画廊：<https://aiti.pw/ppt-templates/>（可搜索/筛选/逐页预览播放/全屏演示并下载）；模板 HTML 内嵌标记为 `data-aiti-player` 的自包含播放器，直接打开即演示站点（中英切换、自动播放、全屏、键盘/触摸翻页）；`/ppt-templates/<id>/` 重定向到对应语言模板，`?static=1` 为纯静态源稿（工具链校验/导出自动使用）；机器目录 `index.json`；每套模板含 `template.ppt.html`、`design.md`、`preview.png`、`LICENSE.txt`（另附英文版）。
- 来源：`beautiful-html-templates`、`slide-forge`、`minimal-elegant-ppt-skill`（MIT）与 `li-talk-skills`（Apache-2.0），逐套保留上游许可证与修改说明（见目录内 `SOURCES.md`）。
- 按需加载：打开新建弹窗时才拉取目录与缩略图，选中模板后才拉取模板 HTML 与设计规范；本地缓存，离线仍可用已缓存模板或「空白 + AI」。
- 可用 `AITI_PPT_TEMPLATES_DIR` / `AITI_PPT_TEMPLATES_BASE` / `AITI_PPT_TEMPLATES_CACHE` 覆盖目录、远端基址与缓存目录；CLI：`node skills/ppt-deck/scripts/templates.mjs get <id> --lang zh|en --out deck.ppt.html`。

导入/导出完成后，扩展会把产物与工具包文档一起递给聊天 agent，一句"把第 3 页的表格
对齐"就能让 AI 接手修版式。
