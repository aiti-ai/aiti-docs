---
title: 文件编辑器（aiti-editor）
icon: ✍️
ext:
  id: aiti-editor
  name: 文件编辑器
  nameEn: "File Editor"
  description: 可扩展编辑器 —— Monaco 编辑接管 + 保存（mtime 冲突 409 + 白名单/大小校验）+ 压缩包解析 + 统一图片查看器（消息图片/文件图片合一，缩放·捏合·信息面板）
  descriptionEn: "Extensible editor — Monaco editing take over + save (mtime conflict 409 + whitelist/size checks) + archive extraction + unified image viewer (message images and file images unified, zoom · pinch · info panel)"
  iconUrl: "/ext-icons/aiti-editor.svg"
  soulEn: "See wrong code, fix it on the spot — no switching out to open an IDE."
  soul: 看到不对的代码，当场就能改——不用切出去开 IDE。
  type: aiti-ext
  category: 开发工具
  version: "1.0.38"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-editor"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-editor/ 后 reload
  license: MIT
  tags: [editor, monaco, save, file-viewer, archive]
---

# aiti-editor

> ❝ **看到不对的代码，当场就能改——不用切出去开 IDE。** ❞

![右侧文件面板：Markdown 预览与目录](/images/zh/extensions/aiti-editor.png)


pi-web 文件编辑器扩展（可扩展编辑器架构）：

- **fileViewer slot 接管**：文本类文件由扩展组件渲染（Monaco 编辑），非文本交核心旧查看器
- **图片预览统一承载（2026-09-17）**：消息列表/输入框/markdown 点出的图片（base64/API URL，无磁盘路径）与磁盘图片文件共用同一套全功能查看器（缩放·pinch·平移·旋转·信息面板·复制·下载）。宿主经 `__aitiEditor.openImagePreview(src,{alt})` 调起（宿主侧无图片容器/image tab；懒扩展由入口桥幂等物化）；扩展以浮窗呈现——dialogs 插槽 + aiti-float 契约（拖拽/小屏全屏），未装 aiti-float 时自身 fixed 兑底；宿主侧扩展不可用回退上游原生 lightbox。小屏工具条换行限宽不溢出、棋盘格背景跟随宿主主题。
- **保存**：`POST /save` fs 写入 + baseMtime 冲突检测（409）+ 白名单/大小校验
- **读/watch**：走自有票据端点（路径不进 URL，防 access log 泄露）——`POST /ticket`（TTL 1h 滑动续期）换票据 → `/t/<ticket>/raw|stat|file`（provider 委派 + Range 流式）；watch 为自有 fs.watch（300ms 防抖）→ event-bus topic `ed-watch` 推送，30min 空闲自动停
- **压缩包解析**：7-Zip 解析链——系统已装直接用，未装经 justget 多源竞速下载 portable 7za 缓存本地
- **已交付**（原 M2+ 路线）：注册表 `window.__aitiEditor` 已开放；文件 provider 注册（registerFileProvider + `/file` 委派）；Markdown 智能预览（editor.mdPreviewSmart）；TS 兄弟文件 extraLib（/ts-siblings）
- **文档预览**：票据化 `/preview`（CSP sandbox + opaque origin + `noscript=1` 可剥作者脚本）；soffice 转 PDF（doc-pdf，feature `soffice.path`）；转可编辑格式另存（`POST /convert-saveas`：.doc→.docx / .ppt→.pptx）；AI 自管理 skill install-soffice
- **HTML 预览信任模型（2026-12）**：默认沙箱运行，图片/媒体换成占位符。打开前用浏览器自身的 DOMParser 做惰性审计（脚本面、嵌套文档、外部请求、CSS 向量）：审计干净即自动信任，但强制紧 CSP（`connect/form/frame/object/worker none`，媒体只允许命名空间来源 + `data:`/`blob:`）；用户也可显式信任，以同源全权运行（仅本次、不持久化），手动撤销不会被审计覆盖。信任决定按票据保存（`POST /t/<ticket>/preview-trust`），URL 不携带 `trusted`/`tight` 参数。
- **命名空间感知的预览资源（2026-12）**：相对路径与 `/` 根路径统一相对文档目录解析，`..` 不越过票据命名空间根；HTML 根绝对属性与 CSS `url()` 被重写并注入 `<base>`，过期票据在窗口聚焦时重新换票；坏图替换为带说明的占位符。图片页签从图片自己的目录列举，前后切换不受全项目扫描上限影响。
- **下载原始字节**：`/file?download=1` 按 RFC 6266 以附件返回（UTF-8 `filename*`，忽略 `<a download>` 的移动浏览器也能保存）；下载动作强制换新票据（内存票据表在扩展 reload 后清空，旧票据会 403），换票失败显式提示而不静默。
- **编辑器周边**：文件重命名/移动（`/rename` `/move`）；未保存编辑缓存（cache-write/read/delete，重开不丢）；git 变更标记（git-changes/git-base）；session-files 会话文件聚合；`GET/PUT /prefs` 偏好（editor-prefs.json 入 aiti-configs 备份）

依赖 js-yaml / sql-formatter / tar-stream / yauzl / exifr / @aiti-ai/ext-shared。

## 上游与许可

- [Monaco Editor](https://github.com/microsoft/monaco-editor)（MIT）——编辑视图；`monaco/vs` AMD 资产随包分发，许可文本（`monaco/LICENSE`、`monaco/ThirdPartyNotices.txt`）随资产保留
