---
title: aiti-agent-badge（Agent 标识）
icon: 🪪
ext:
  id: aiti-agent-badge
  name: Agent 标识
  nameEn: "Agent Badge"
  description: 输入框左下角的会话身份徽标——当前 agent、运行状态与托管方式一瞥即知，点开还能在进程内 / 子进程 / 跨重启托管之间切换
  descriptionEn: "The session identity badge next to the composer — current agent, live state and hosting mode at a glance, with an inline switch between in-process, subprocess and survive-restart hosting"
  iconUrl: "/ext-icons/aiti-agent-badge.svg"
  soul: 谁在跑、跑在哪、活没活着——一个角标全说清。
  soulEn: "Who is running, where it lives, whether it is alive — one badge says it all."
  type: aiti-ext
  category: 聊天增强
  version: "0.1.14"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-agent-badge"
  license: MIT
  tags: [agent, badge, hosting, subprocess, composer, session]
---

# Agent 标识（aiti-agent-badge）

> ❝ **谁在跑、跑在哪、活没活着——一个角标全说清。** ❞


写在输入框左下角扩展点（小屏在 `＋` 面板底部动作区）的一枚身份徽标：显示当前会话用的是哪个 agent、此刻是否在跑、进程托管在哪里。点开即面板，能就地切换托管方式——不必去设置里翻。

## 状态点

| 状态点 | 含义 |
|---|---|
| 实心（强调色） | 一轮对话正在执行 |
| 实心（弱化色） | agent 进程存活、当前空闲 |
| 空心 | 冷会话（没有活进程） |
| 虚线环 | 会话为跨重启（detached）托管，或标记为下次以该方式启动 |

## 面板里能做什么

- **查看**：agent 说明、运行状态、托管方式、后端、runner、会话 id、工作目录。
- **切换托管（pi 会话）**：进程内 / 子进程（随 pi-web 结束）/ 子进程 · 跨重启（由 agent-starter 托管）。
- **切换托管（外部 agent 会话）**：后端支持可分离托管时，在子进程 ↔ 子进程 · 跨重启之间切换（外部后端没有进程内模式）；选择结果写入共享偏好标记，冷重开保持直连子进程。
- **拒绝与只读**：对话执行中切换会被拒（提示先停当前轮）；TUI 桥托管与不支持可分离的后端为只读。

## 数据与开关

- 宿主 API：`GET/POST /api/sessions/[id]/hosting`；运行态经 aiti-event-bus 的 `running` topic 推送，零轮询，刷新按钮兜底别处改动的模式。
- 开关：扩展管理器 → Agent 标识 → 「显示 Agent 标识」（`badge.show`），关闭即摘除该项。
- 本扩展纯客户端；托管路由随 pi-web 宿主发布，不注册服务端 hook。
