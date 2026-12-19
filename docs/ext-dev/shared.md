---
title: 公共组件与共享模块
icon: 🧩
description: 扩展开发常用的公共组件索引——页面事件总线、宿主客户端服务、@aiti-ai/ext-shared 共享模块、部署脚本，以及各自的文档覆盖情况
keywords: event-bus, 公共组件, ext-shared, ext-float-dock, ui-dialogs, file-type-icons, git-ops-client, 共享模块
tags: [ext-dev, shared, event-bus, services]
---

# 公共组件与共享模块

> ❝ 先找现成的——能用宿主或共享层的能力，就不要在扩展里再写一份。 ❞

这一页是「写扩展时应该先查一遍」的公共件索引，同时标明哪些有专门文档、哪些只有源码。找不到想要的，先去 [`extensions/_shared/`](https://github.com/aiti-ai/aiti-ai/tree/main/extensions/_shared)（npm 身份 `@aiti-ai/ext-shared`）翻一遍。

## 1. 宿主客户端服务（`pi-web.*`）

宿主注册、扩展消费，属**客户端服务**，`ctx.getExtService(key)` 同步取、缺席必须降级：

| 服务 | 提供方 | 用途 | 文档 |
|---|---|---|---|
| `pi-web.ui` | AppShell | 宿主导航/提及回调与组件工厂（`get(name)` / `names()`） | ✅ [扩展服务规范 §5.1](/guide/ext-services.md) |
| `pi-web.composer` | ChatInput | composer 回调：`setInputValue` / `focusComposer` / `queueActions` … | ✅ [扩展服务规范](/guide/ext-services.md) |
| `pi-web.session` | AppShell | 当前会话句柄、切换、`refreshBackendUsage()` | ✅ [扩展服务规范](/guide/ext-services.md) |

## 2. 页面事件总线（aiti-event-bus）

pi-web 的所有页面事件（running / 定时提醒 / 模型可用性 / 文件 watch…）都走**总线**，扩展不要自建 EventSource，也不要再写「总线缺席就全帧订阅」的旧兜底。

| 方向 | 入口 |
|---|---|
| 消费 | `ctx.getExtService("aiti-event-bus.subscribe-topics")` → `h = topics(handler, ["cmd-x", "sched:*"], onStatus)`，`await h.ready` 后再拉初始快照 |
| 生产（低频状态帧） | `ctx.services.get("aiti-event-bus.publish").publish("my:evt", payload)` |
| 生产（高频大帧） | `ctx.services.get("aiti-event-bus.publish-local").publish("cmd-x", payload)` |

- 完整契约（主题白名单、SSE 帧、heartbeat、STALE_CONN、加载优先级）：[aiti-event-bus 扩展页](/extensions/aiti-event-bus.md)（中文）
- 宿主 `contract.md` 也有 topics 消费的约束说明：[扩展对象契约](/ext-dev/contract.md)

## 3. `@aiti-ai/ext-shared`（共享模块）

共享层源码在 [`extensions/_shared/`](https://github.com/aiti-ai/aiti-ai/tree/main/extensions/_shared)，有正式 npm 身份，**按子路径 import**：

```ts
import { uiConfirm } from "@aiti-ai/ext-shared/ui-dialogs";
import { DockBody, present } from "@aiti-ai/ext-shared/ext-float-dock";
```

两条纪律（踩过坑）：

- **服务端 import 新导出 → 同步 bump 扩展 package.json 里 `@aiti-ai/ext-shared` 的 floor**：server/index.ts 由 jiti 在运行时从共享根解析，floor 不升会装到旧版。
- **纯 client / 宿主侧使用**由构建期内联（vite alias 到 `extensions/_shared/`），不需要 bump。
- 少数模块是**按部署单元复制**的（`ext-model-state.ts`、`cursor-cli-store.ts`）：改共享源后要同步各扩展目录的副本，别只改一处。
- 会话后端的能力键表与门控：[Agent 能力矩阵](/ext-dev/agent-capabilities.md)（`@aiti-ai/ext-shared/agent-capabilities` 是纯数据模块，不做类型强制）。

### 3.1 常用 UI / 客户端模块

| 模块（子路径） | 提供什么 | 文档 |
|---|---|---|
| `ext-float-dock` | 停靠/浮窗状态机（`present` / `usePresent` / `DockBody` / `sidebarZoneOf` / 折叠同步 `initDockCollapseSync`）；左栏 DockStack、右栏 dock tab、浮窗三面共用 | 📄 属性契约见 [aiti-float](/extensions/aiti-float.md)；模块 API 见源码 |
| `file-type-icons` | 文件类型图标（`FileTypeIcon` / `fileTypeIconDecl`，线图库 `icons/*.svg`） | 🧩 源码 |
| `file-name` | 文件名中间省略（`middleEllipsisName` / `middleEllipsisNameToFit` / `middleEllipsisPathToFit`） | 🧩 源码 |
| `ui-dialogs` | 页内确认/输入/选择（`uiConfirm` / `uiPrompt` / `uiAlert` / `uiChoice`）——**禁止** `window.confirm/alert/prompt` | 🧩 源码 |
| `open-viewer-window` | 独立查看窗（`openViewerWindow` + postMessage 握手） | 🧩 源码 |
| `new-session-cwd` | 带 @ 文本开新会话（`openNewSessionWithExtSvc`）、cwd 解析与排除目录 | 📄 见 [扩展服务规范](/guide/ext-services.md)；源码 |
| `directory-picker` | 共享目录选择器组件（`DirectoryPicker`） | 🧩 源码 |
| `ext-lazy` | 懒扩展动态加载视图（`LazyMount` / `lazyExtView`） | 📄 概念见 [懒加载契约](/guide/ext-lazy-loading.md)；API 源码 |
| `dialog-corner-group` | 弹窗右上角按钮簇（🤖 / 🔧 / ⛶ / ⇱ 统一挤在 ✕ 左侧） | 🧩 源码 |
| `git-ops-client/*` | 共享 git 菜单 / 分支面板 / 图视图 / 提交卡 | 📄 见 [session-manager](/extensions/session-manager.md)、[扩展服务规范](/guide/ext-services.md)；源码 |
| `path-crumbs` / `menu-row` / `clipboard` / `dedupe-fetch` / `overlay-back-client` / `popup-anchor` | 面包屑、菜单行、剪贴板、请求去重、小屏返回退栈、弹窗锚点 | 🧩 源码 |
| `search-history` / `search-history-sync` / `use-search-history` / `search-history-ui` / `search-history-categories` | 搜索框历史全家桶：本地即时副本 + 宿主 `/api/kv` 同步（`ifRev` 合并）、按项目/全局列表、↑/↓ 漫游、时钟/列表/整框组件、category 注册表 | 📄 [通用 KV](/ext-dev/kv.md)；API 源码 |

### 3.2 服务端 / 部署模块

| 模块（子路径） | 提供什么 | 文档 |
|---|---|---|
| `paths` | 目录解析（agentDir / webRoot / dataRoot / dev 后缀等，**唯一解析点**） | 📄 [数据与存储规范](/guide/ext-data.md) · [环境变量](/guide/env-vars.md)；API 源码 |
| `pty-bun` | Bun 下的 PTY（`Bun.Terminal`；node-pty 在 Bun 下读不到数据） | 🧩 源码 |
| `deploy-commit` / `deploy-target` / `dev-pack` | 部署提交、目标树解析（`--dev`/`--prod`）、dev-pack 物化 | 📄 [部署与热重载](/ext-dev/deploy.md)；模块 API 源码 |
| `reload-instances` / `reconcile-deps` | 双实例热重载、共享依赖 reconcile 通知 | 📄 [部署与热重载](/ext-dev/deploy.md)；API 源码 |
| `check-client` / `copy-client-bundle` | client 源码残留检查（`.ts` 混进 bundle 会运行时炸）、构建产物拷贝 | 📄 [部署与热重载](/ext-dev/deploy.md)；API 源码 |
| `sync-dir` / `sync-ext-icons` / `ext-protocol` / `ext-display-names` | 目录同步、图标同步、协议版本、显示名 | 📄 [ext 元数据规范](/extensions/spec.md)；API 源码 |
| `ext-model-state` / `cursor-cli-store` | 外部 agent 的临时模型状态 / Cursor CLI 会话存储（**复制进各扩展，不 import**） | 🧩 源码（cursor 见 [aiti-cursor-agent](/extensions/aiti-cursor-agent.md)） |
| `exec-async` / `esbuild-bin` / `backend-queue` / `task-list` / `soffice-locate` / `session-recycle` / `agent-*` / `permission-policy` / `ignore-semantics` | 子进程、esbuild、后端队列、任务表、LibreOffice 探测、会话回收、外部 agent 启动/权限/ignore 规则 | 🧩 源码 |

> 图例：✅ 有专门章节 · 📄 扩展页/指南里有说明（API 细节看源码）· 🧩 仅源码。

## 4. 文档覆盖情况（结论）

- **事件总线**：有完整扩展页（机制、主题订阅、生产方、加载优先级、STALE_CONN），消费/发布范式齐全。
- **宿主客户端服务**（`pi-web.ui` / `composer` / `session`）：`ext-services.md` 有服务表与消费范式。
- **共享模块**：只有 `ext-float-dock` 的属性契约、`paths` 的目录语义、部署脚本族有「指南级」说明；其余（`file-type-icons`、`file-name`、`ui-dialogs`、`open-viewer-window`、`dialog-corner-group`、`git-ops-client` 等）目前**只有源码**，本页给了用途索引。
- **通用 KV**：独立一页 → [通用 KV 状态（`/api/kv`）](/ext-dev/kv.md)。

发现某个模块值得单独成页（或这一页有遗漏），直接提 PR 补 `extensions/_shared/` 的条目即可。