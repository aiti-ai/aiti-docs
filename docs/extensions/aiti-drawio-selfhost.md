---
title: draw.io 图表（aiti-drawio-selfhost）
icon: 📐
ext:
  id: aiti-drawio-selfhost
  name: draw.io 图表
  nameEn: "draw.io Diagrams"
  description: 自托管 .drawio 支持：只读预览 + 可视化编辑（自托管 draw.io 静态版，完全离线，无需 Docker）
  descriptionEn: "Self-hosted .drawio support for aiti-editor: read-only preview (draw.io viewer) + visual editing (self-hosted draw.io embed editor), fully offline without Docker"
  iconUrl: "/ext-icons/aiti-drawio-selfhost.svg"
  soul: 图就在文件里——预览和编辑都自托管，不出内网。
  soulEn: "Diagrams live in the file — preview and edit are self-hosted, nothing leaves the intranet."
  type: aiti-ext
  category: 开发工具
  version: "0.1.1"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-drawio-selfhost"
  install: |
    # 默认单发：不随 @aiti-ai/pi-web 主包、Docker 镜像与发行归档分发
    # 部署到 ~/.pi/web/extensions/aiti-drawio-selfhost/ 后 reload
    # 依赖：aiti-editor（多编辑器仲裁宿主）
    # 源码检出首次需运行：node tools/vendor-drawio.mjs（物化 draw.io 33.0.9 静态运行时，约 49MB）
  license: MIT（本扩展；随包 draw.io 静态运行时为 Apache-2.0）
  tags: [drawio, diagram, editor, self-hosted, file-viewer]
  installable: true
  defaultBundled: false
---

# aiti-drawio-selfhost

> ❝ **图就在文件里——预览和编辑都自托管，不出内网。** ❞

[aiti-editor](/extensions/aiti-editor.html) 的 `.drawio`（draw.io / diagrams.net）支持扩展，遵循 `aiti-<filetype>-<impl>` 命名规范。
打开 `.drawio` 文件默认进入**只读预览**，可切到完整 draw.io 编辑器做**可视化编辑**并保存回原文件；
官方 draw.io 静态运行时由本扩展自己同源提供，**不需要 Docker / Java / 桌面版 / 第三方在线服务**，运行期零外网请求。

## 能力

- **只读预览（默认）**：draw.io viewer 渲染 SVG，支持分页（多页切换）、缩放、图层、灯箱；压缩 / 未压缩的 `<mxfile>` 都能打开
- **可视化编辑**：切「编辑」进入官方 draw.io 编辑器（embed 模式 iframe），图形化拖拽、样式、连线、多页
- **保存与冲突处理**：走 aiti-editor 既有 `/save`（mtime 乐观锁）；磁盘被外部修改时保存返回 409 并显示冲突条——**覆盖磁盘 / 重新加载磁盘 / 取消**
- **外部修改实时跟随**：经 aiti-editor `onFileChanged`（ed-watch 事件流，零轮询）自动刷新；编辑态脏时只提示不覆盖
- **预览 / 编辑切换保留未保存缓冲**：切到预览会显示当前未保存内容并给出「重新加载磁盘版本」；切回编辑继续编辑
- **打开方式**：保留内置 Text Editor 编辑原始 XML（带 XML 高亮），并可在工具条 ▦ 菜单里互相切换
- **完全自托管**：draw.io 33.0.9 静态运行时（Apache-2.0，约 49MB，SHA-256 锁定）随 npm 包携带，由扩展自己的 `/api/extensions/aiti-drawio-selfhost/drawio/*` 路由提供；`offline=1&pwa=0` 关闭云存储 / 插件 / Service Worker，PreConfig/PostConfig 把导出链接与资源路径都指向本实例

## 功能开关

- `drawio.edit`：关闭后 `.drawio` 只保留只读预览（编辑能力整体关闭）

## 安装

本包**默认单发**：不随 `@aiti-ai/pi-web` 主包、Docker 镜像与发行归档分发。按需在工作台内的扩展管理器（ExtMan / 应用中心）安装，或手动部署到 `~/.pi/web/extensions/aiti-drawio-selfhost/` 后 reload。

- 依赖：[aiti-editor](/extensions/aiti-editor.html)（多编辑器仲裁宿主）
- npm 包自带 `vendor/drawio/`（约 49MB 未压缩）；源码检出里首次需运行 `node tools/vendor-drawio.mjs`（固定版本下载 + SHA-256 校验 + 运行时子集物化）
- 发布 / 升级：独立 npm 包单发；升级 draw.io 版本 = 更新 `vendor/drawio.lock.json` 后重跑物化脚本并回归

## 限制

- 无多人实时协同（draw.io 开源版不含 RT 服务）
- 保存会把压缩 XML 展开为未压缩 `<mxfile>`（文件体积可能变大）
- 保存沿用 aiti-editor `/save` 的 1MB 上限（超出返回 413，界面提示保存失败）
- 暂不支持另存为（提示复制文件后编辑副本）
- 不接管 `.drawio.png` / `.drawio.svg` 内嵌图（仍走图片查看器）
- 同源 iframe 信任锁定的官方 draw.io 静态产物（版本 + SHA-256 锁定）

## 技术要点

- 多编辑器 provider：`selector: { extensions: [".drawio"] }`、`priority: "preferred"`（排在 Monaco 文本 provider 之前）、`capabilities: ["preview","edit"]`、`defaultCapability: "preview"`
- 预览页 `web/preview.html` 加载本地 `viewer-static.min.js` + `stencils.min.js`；父页经 `postMessage` 传 XML，支持分页 / 缩放 / 图层 / 灯箱
- 编辑 iframe 走 draw.io embed 协议（`embed=1&proto=json&offline=1&pwa=0`）：`init → load(xml, autosave:1)`，`autosave`/`save` 回传完整 `<mxfile>`；父页自行维护保存基线 mtime，确保外部修改能触发 409
- 静态路由：`/drawio/status`、`/drawio/preview.html`、`/drawio/<rel>`；拒绝路径穿越 / 反斜杠 / 盘符 / NUL，带 MIME、ETag/304、`frame-ancestors 'self'`、`nosniff`
- 资源物化：`tools/vendor-drawio.mjs` 按 `vendor/drawio.lock.json` 固定 tag v33.0.9 与归档 SHA-256，只抽取运行期子集；`vendor/drawio/` 不入 git，随 npm 包 / 部署携带

## 上游与许可

- [draw.io / diagrams.net](https://github.com/jgraph/drawio)（Apache-2.0）——编辑器与只读 viewer 运行时；固定 v33.0.9（commit `cdf72adc…`），许可文本随包保留
- 本扩展：MIT
