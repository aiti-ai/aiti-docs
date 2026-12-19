---
title: 架构
icon: 🏗️
description: aiti 分层架构、注入链路、桥链路、端到端数据流
tags: [guide, architecture]
---

# 架构

![会话托管：服务重启后任务继续运行](/images/zh/guide/architecture.png)

## 1. 分层架构

```
┌─────────────────────────────────────────────────────────────┐
│ L4 入口层    aiti-agent (Web) · IDE 插件 · Chrome 扩展           │
├─────────────────────────────────────────────────────────────┤
│ L3 Agent 层 任意 AI agent（MCP client）                        │
├─────────────────────────────────────────────────────────────┤
│ L2 桥接层    aiti-bridge（MCP 端点内置）         │
├─────────────────────────────────────────────────────────────┤
│ L1 注入层    aiti-devtools + vite/webpack/nuxt 插件             │
└─────────────────────────────────────────────────────────────┘
```

> npm 插件包仅三个：`@aiti-ai/aiti-devtools-vite`（含 `/astro` 子导出）/ `@aiti-ai/aiti-devtools-webpack` / `@aiti-ai/aiti-devtools-nuxt`；Vue/SvelteKit 工程复用 Vite 插件，Next/Express 走 core 手动接线。

| 层 | 关键组件 | 职责 |
|---|---|---|
| L1 注入层 | `inject.js` / `aiti-devtools` client / Inspector UI / CDP 命令集 | 在页面内提供可执行、可采集、可交互的调试能力 |
| L2 桥接层 | bridge 服务 / MCP server / SSE / pageId 会话 | 把页面能力封装成 AI 可调用的 MCP 工具，并做会话路由 |
| L3 Agent 层 | 任意 MCP 客户端 | 消费 `page_*` / `user_*` 工具，完成 AI 推理 |
| L4 入口层 | aiti-agent / IDE 插件 | 用户操作面与注入编排 |

## 2. 注入链路（本地 inject）

```
工程插件（vite/webpack/nuxt/...） 或 IDE 插件代理 或 Chrome 扩展
        │ 注入（prepend / transformResponse 同语义）
        ▼
createDbgLauncher → window.__dbg 暴露
        │
        ├── 宿主自身注入（__DBG_POST__ 回调，source='self'）
        ├── 同源 iframe 注入（injectAllIframes + MutationObserver 兜底）
        └── 跨域 iframe 跳过（可枚举、不可定向执行）
        │
        ▼
消息信封：{ __dbg:1, type:'dbg_*', payload, requestId, _f:frameId }
```

- 宿主 → iframe：`postMessage({__dbg:1, _f:frameId, ...}, '*')`
- iframe → 宿主：`parent.postMessage`，宿主按 `e.source` 识别来源
- 异步命令：`execInPage(cmd, args, frameId)` → `requestId` 入 pending → 结果回 `dbg_exec_result{requestId,...}` resolve

## 3. 桥链路（MCP ⇄ 页面）

```
AI (MCP client)
  │ JSON-RPC (stdio / HTTP stateless / Streamable HTTP)
  ▼
bridge: /mcp（旧 /mcp/mcp 形态仍兼容）── tools/list · tools/call(page_exec/page_snapshot/user_*/aiti_inbox)
  │ SSE 下发 exec，页面 client（window.BridgeClient.connect 接入，EventSource 长连）接收
  ▼
exec 帧转发进页面：postMessage({__dbg:1, type:'dbg_exec', _f:frameId})
  ▼
宿主 handleAiCommand → 危险命令确认 → execInPage 路由到 frameId
  │ dbg_exec_result → POST /bridge/result {pageId, requestId, ok, result}
  ▼
bridge 全局 pendingRequests resolve → MCP 响应回 AI
```

- **Streamable HTTP**（2026-08）：`GET /mcp` 持久流 + `Mcp-Session-Id`（`/mcp/mcp` 旧形态仍兼容）——服务端可主动写消息（sampling 请求/进度）；pi 等现代 client 自动优先探测（详情见 [MCP Server](/guide/mcp/server.md)）。
- **消息主通道 `aiti_inbox`**（2026-08）：人发消息/异步作答/页面事件进 outbox 队列，agent 调工具取走（任何 agent 100% 可用；sampling 推仅 pi 等少数支持，见 [接入 AI agent](/guide/mcp/ai-agents.md)）。
- **人侧界面 cockpit**（2026-08）：引导接入 + 地址配置中枢 + 操作台；无 aiUrl 时 AI 窗默认打开（见 [cockpit](/guide/mcp/cockpit.md)）。

事件方向：页面事件（`open_file`、`aiti_element_selected`、`user_*` 作答）→ bridge 广播 → AI 窗口（cockpit / IDE AI 窗口）展示与作答。

## 4. 会话模型（pageId）

```
pageId = instanceId/frameId
  instanceId：连接身份（带端口页面优先用端口号如 6513；否则随机 2字母+3数字 如 qx482）
  frameId：  目标 frame（'host' / 'f0' / 'f1'…）
```

- 页面连桥：申请 `instanceId` → 登记各 `frameId` → 拼装 `pageId`，**AI 只用一个词 `pageId`**
- 页面把 `instanceId` + `secret` 持久化到 localStorage → **reload 复用旧 id，不断线**
- 桥侧 TTL（默认 10 分钟）保留注册表；secret 不匹配或冲突才生成新 id
- AI 经 `GET /bridge/sessions` 发现全部可操作 pageId

## 5. 端到端数据流（IDE 修 bug 场景）

```mermaid
sequenceDiagram
    participant U as 开发者(IDE)
    participant IDE as IDE AI 窗口
    participant B as aiti-bridge
    participant P as 页面(aiti-devtools)

    U->>IDE: 「首页按钮没反应，帮我查」
    IDE->>B: MCP page_exec(click button)
    B->>P: SSE exec → aiti-devtools 点击按钮
    P-->>B: 采集 console 报错 → /bridge/result
    B-->>IDE: 报错信息 + 源码定位(file:line)
    IDE->>B: MCP user_confirm(是否修复)
    B-->>P: 推送到 AI 窗口作答卡
    P-->>U: 确认卡 → 批准
    U-->>B: {approved:true}
    B-->>IDE: 批准 → AI 改代码
    IDE->>B: MCP open_file(file,line)
    B-->>IDE: IDE API 打开源码
```

## 6. aiti-agent 侧架构

```
浏览器（主操作面；pi CLI / IDE 扩展经同一 agent 目录共享会话）
  │
  ▼
aiti-agent (Next.js, 基于 pi-web)
  ├── 会话管理（共享 pi JSONL + queue 持久化）
  ├── 扩展运行时（registry + 29+ 插槽（持续新增 dock 类）+ features 功能管理 + 懒加载两段式）
  │     ├── ctx.services 定位器（跨扩展服务）· ctx.features（开关收口）· 数据分层（config/state/cache）
  │     ├── 依赖与能力模型（dependsOn/provides/takeover + extman 三视图裁决）
  │     └── aiti-event-bus（页面事件总线归口，全帧 SSE）
  ├── service-tunnels（HTTP vhost + TCP 隧道 + TOTP）
  ├── Agent 托管（进程内 · 子进程 · 子进程分离 · 外部 ACP/CLI/attach，见 §7）
  ├── 调试可视化（M2: CDP / M3: noVNC / M1: ttyd）
  └── 工具市场（just get: mise → apt → npx/pipx）
```

扩展框架的完整契约（entry 字段/插槽/features/样式/部署 + 高频错误清单）见 [扩展开发规范](/extensions/spec.md)、[扩展数据与存储规范](/guide/ext-data.md) 与 [懒加载契约](/guide/ext-lazy-loading.md)（跨扩展服务调用另见 [扩展服务与跨扩展调用规范](/guide/ext-services.md)）。

## 7. 会话托管形态

上游 pi-web 的 agent 会话跑在服务进程内（SDK 进程内执行）。本发行版在这套机制上并列支持独立子进程、脱离服务进程的 wrapper 进程与外部 agent（ACP / CLI 驱动 / 终端 attach）：同一套界面、同一个 `~/.pi/agent`。pi 会话的托管模式在输入框的 agent 徽标里切换；外部 agent 在新建会话时选后端。

```mermaid
flowchart TB
  B["浏览器 · Pi Web 界面"] -- "HTTP + SSE" --> S["Pi Web 宿主<br/>(Next.js)"]
  S -- "进程内" --> A1["pi 会话 · 进程内"]
  S -- "子进程" --> A2["pi 会话 · 子进程<br/>pi --mode rpc"]
  S -- "子进程分离" --> A3["pi 会话 · 子进程分离<br/>wrapper 托管<br/>systemd-run / Win32"]
  S -- "ACP · CLI · attach" --> A4["外部 agent<br/>Claude Code · Codex · Cursor …<br/>终端里已在跑的 pi"]
  A1 & A2 & A3 & A4 --> UI["All Sessions 侧栏<br/>同一聊天面板 · 队列"]
  S -. "与命令行共用" .- D[("~/.pi/agent")]
```

| 形态 | 进程归属 | 宿主服务重启后 | 说明 |
|---|---|---|---|
| **进程内** | pi-web 服务进程 | 本轮运行中断（会话文件保留） | 上游行为；同一 SDK、同一会话文件 |
| **子进程** | 独立 `pi --mode rpc` 子进程 | 子进程随之退出 | 网页端跑 pi 的主路径，多开互不干扰 |
| **子进程分离** | wrapper 进程（systemd-run / Win32 管道端点） | 重连回原会话，agent 不停 | 空闲超时由 wrapper 回收 |
| **外部 agent** | 各后端自己的 CLI / ACP 进程 | 由该后端声明的能力决定 | ACP 25 家 · 专业 CLI 驱动 · attach 终端 pi |

宿主侧实现：`lib/agent-starter/`（direct / wrapper / registry / runner）。能力与使用面说明见[特色功能全览 · 招牌一 / 招牌四](/guide/features.md)。

> 相关：[产品矩阵](/products/README.md) · [MCP 桥 · 会话](/guide/mcp/session.md) · [开发者工具 · 注入原理](/devtools/inject.md)
