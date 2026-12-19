---
title: Word 编辑（aiti-word-superdoc）
icon: ✍️
ext:
  id: aiti-word-superdoc
  name: Word 文档编辑器
  nameEn: "Word Editor"
  description: .docx 在线编辑（SuperDoc：ProseMirror docx 双向）。AGPL 留在本扩展内，不进产品分发物，按需安装
  descriptionEn: "Online .docx editing (SuperDoc: ProseMirror bidirectional docx). AGPL-3.0 stays inside this extension, which is excluded from the product packages — install it on demand"
  iconUrl: "/ext-icons/aiti-word-superdoc.svg"
  soul: ProseMirror 双向——打开即 docx 结构，导出即 docx 文件。
  type: aiti-ext
  category: 开发工具
  version: "0.1.21"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-word-superdoc"
  install: |
    # 本包不随 pi-web 的 npm 包 / Docker 镜像 / 发行归档分发（内含 AGPL 的 SuperDoc）
    # 部署到 ~/.pi/web/extensions/aiti-word-superdoc/ 后 reload
    # 依赖：aiti-editor（多编辑器仲裁宿主）
    # 注意：SuperDoc 为 AGPL-3.0——基础产品不含 AGPL 代码，安装本扩展即按 SuperDoc 自身条款引入
  license: AGPL-3.0（本包单独分发许可；不进 pi-web 的 npm 包 / 镜像 / 归档）
  tags: [word, docx, editor, superdoc, prosemirror]
---

# aiti-word-superdoc

> ❝ ProseMirror 双向——打开即 docx 结构，导出即 docx 文件。 ❞

![Word 编辑：.docx 以结构化文档打开，带编辑工具栏与保存能力](/images/zh/extensions/aiti-word-superdoc.png)


多编辑器机制（aiti-editor M0）的 Word 编辑实现扩展（M1b）。

## 能力

- **.docx 所见即所得编辑**（标题 / 粗斜体 / 列表 / 表格 / 图片 / 链接）+ 编辑态内建工具栏
- Ctrl+S 保存回原文件（409 冲突确认覆盖）；另存为 .docx 副本
- 预览态 = 只读编辑器（与编辑态同一渲染引擎，无二次转换）
- 文件变化实时跟随（watch）

## 功能开关

- `word.edit`：关闭后 .docx 仅预览（编辑能力整体关闭）

## AGPL 策略红利

SuperDoc 的 AGPL-3.0 义务**隔离在此单扩展**，且该扩展**不进产品分发物**——npm 包、Docker 镜像、发行归档一律排除，按需安装：
docx 预览走 `aiti-word-docx-preview`（Apache），深度编辑走 `aiti-onlyoffice`（可选 Docker 档，进程/HTTP 边界）。

> 许可注记：本包按 AGPL-3.0 单独分发（目录 LICENSE 与 package.json 一致，上游与源码见文末「上游与许可」）；基础产品 pi-web 不含 AGPL 代码。门禁 `agpl-boundary` 守住这条边界。

## 技术要点

- SuperDoc 经 npm 依赖进 vite 单 vendor chunk（dist 把 vue/yjs external，浏览器直连 import 无法解析；
  Univer 同款结论：node_modules 全家收进单一 chunk），打开 .docx 且切到本 provider 才拉取（gzip ~3.5MB）
- worker entry（browser/review-index/collaboration）随 chunk 落 `client/assets/`，部署脚本递归拷贝
- 保存链：`sd.export({ exportType: ["docx"] })` → host.save(ArrayBuffer) → save-blob 原子写

## 上游与许可

- [SuperDoc](https://github.com/superdoc/docx-editor)（AGPL-3.0）——docx 双向编辑引擎；AGPL 义务隔离于本扩展目录
- [ProseMirror](https://github.com/ProseMirror/prosemirror)（MIT）、[Vue](https://github.com/vuejs/core)（MIT）、[Yjs](https://github.com/yjs/yjs)（MIT）——编辑底座与协作数据结构
