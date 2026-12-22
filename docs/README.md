---
home: true
title: 自托管 AI 开发工作台 · pi-web 增强发行版
description: 基于开源 pi-web 打造的自托管 AI 开发工作台：pi / Claude Code / Codex / Qoder 多 agent 一个面板全看管，70+ 内置扩展开箱即用，AI 脱敏（随手贴，不泄密），模型多 key 轮转与聚合，终端/VNC/RDP 远程无忧，IM 里遥控 AI——一条命令安装，浏览器即用。
heroImage: /logo.svg
heroText: 自托管 AI 开发工作台
tagline: "aiti（发音 /aiti/）—— 基于 pi-web 增强：多 agent 同堂 · 70+ 内置扩展 · 一条命令安装、浏览器即用"
keywords: 自托管, AI 工作台, aiti-agent, pi-web, pi web ui, 多 agent, AI 脱敏, 密钥脱敏, API key 保护, 模型聚合, 多 key 轮转, IM 遥控, 终端, VNC, RDP, AI 调试, 页面注入, MCP 桥, Claude Code, AI agent
actions:
  - text: 快速安装
    link: /guide/install.md
    type: primary
  - text: 在线 Demo
    link: https://demo.aiti.pw/
    type: secondary
features:
  - title: aiti-agent · Web 工作台
    details: 自托管（基于 pi-web 构建），一条命令安装、浏览器即用；70+ 内置扩展开箱即用，兼容 pi CLI / IDE 扩展操作同一批会话
    link: /products/aiti-agent.md
  - title: 多 agent 同堂
    icon: 🤖🤖
    details: pi / Claude Code / Codex / Qoder / 任意 ACP agent 一个面板全看管——历史会话不是化石，点一下就复活
    link: /extensions/session-manager.md
  - title: 模型管理一条龙
    icon: 🧙
    details: 添加向导（目录搜索 / 贴地址反向匹配）+ 多 key 粘性轮转 + 模型聚合 + 可用性探测——告别模型管理焦虑
    link: /extensions/aiti-model-wizard.md
  - title: AI 脱敏开箱即用
    icon: 🛡️
    details: 贴进 prompt 的 token、密钥发送模型前自动变占位符，工具执行时自动还原真值——随手贴，不泄密（Paste-safe by default），默认预装
    link: /guide/install.md
  - title: 扩展注册表
    icon: 🧩
    details: 90+ 个扩展按分类浏览，aiti-agent 自动发现；每个功能都长着「AI 帮助点」——一句话生成配置、AI 回填表单、审核后落地
    link: /extensions/
  - title: 终端 · VNC · RDP
    icon: 🖥️
    details: 真 PTY 命令终端；无头服务器虚拟屏 + 浏览器 VNC；浏览器直连 RDP 远程桌面——没有显示器，也有舞台
    link: /extensions/aiti-cmd.md
  - title: IM 里遥控 AI
    icon: 💬
    details: 钉钉/飞书/微信接入工作台——人不在电脑前，群里发句话 AI 照样干活交差
    link: /extensions/aiti-channels.md
  - title: 页面调试 · aiti-devtools
    icon: 🛠️
    details: 把 AI 请到页面开发现场（Vite / webpack / Nuxt / Astro 插件 + MCP 桥 + 跨宿主适配 DSH / OpenClaw / OpenCode）
    link: /devtools/

copyright: false
footer: MIT Licensed | Copyright © 2026 aiti-ai | <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">京ICP备2025116360号-3</a> | <a href="https://beian.mps.gov.cn/#/query/webSearch?code=11011402058288" target="_blank" rel="noopener noreferrer">京公网安备11011402058288号</a>
---

<div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px">
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="npm version" src="https://img.shields.io/npm/v/@aiti-ai/pi-web?label=%40aiti-ai%2Fpi-web"></a>
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="npm downloads" src="https://img.shields.io/npm/dm/@aiti-ai/pi-web"></a>
  <a href="https://github.com/aiti-ai/aiti-ai"><img style="display:inline-block" alt="GitHub stars" src="https://img.shields.io/github/stars/aiti-ai/aiti-ai?style=flat&logo=github"></a>
  <a href="https://www.npmjs.com/package/@aiti-ai/pi-web"><img style="display:inline-block" alt="license" src="https://img.shields.io/npm/l/@aiti-ai/pi-web"></a>
</div>

![aiti-agent 工作台全貌：左侧会话与文件、中间对话、顶部扩展工具条](/images/zh/home/hero.png)

### 一条命令，浏览器即用

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest && pi-web
```

首启后在 **Models** 面板登录或填 API key 即可开聊——70+ 内置扩展已就位，无需逐个安装。不想全局安装？`npx @aiti-ai/pi-web@latest` 可免安装直跑；想先看看效果？在线 demo（mock 数据）：**[demo.aiti.pw](https://demo.aiti.pw/)**。

## 为什么选 aiti？

> [pi-web](https://github.com/agegr/pi-web) 是出色的 pi Web UI。aiti 在同源兼容的基础上（pi CLI / IDE 扩展操作同一批会话），把它扩展成一个开箱即用的完整工作台：

- **多 agent 同堂**：pi / Claude Code / Codex / Qoder / 任意 ACP agent 一个面板全看管，历史会话点一下就复活。
- **70+ 内置扩展**：终端、VNC、RDP、IM 接入、服务隧道、子代理、文档查看器……装一次全都有。
- **模型管理一条龙**：添加向导 + 多 key 粘性轮转 + 模型聚合 + 可用性探测（429 识别与恢复预测）。
- **AI 脱敏（随手贴，不泄密）**：贴进 prompt 的密钥发送模型前变占位符，工具执行时还原真值。
- **页面调试注入**：aiti-devtools 把 AI 请进 Vite / webpack / Nuxt / Astro 页面，页面就是可调试、可交互的对象。
- **配置安全网**：diff 查看、一键回滚、崩溃 watchdog 自恢复。

> 与 Web / IDE / CLI / 桌面各形态的完整对比 → [为什么选 Web 工作台](/guide/why-aiti-agent.md)；逐项能力拆解 → [特色功能全览](/guide/features.md)。

## 开箱即用（精选）

| 能力 | 一句话 | 扩展 |
| --- | --- | --- |
| 🤖🤖 **多 agent 同堂** | pi / Claude Code / Codex / Qoder / 任意 ACP agent 一个面板全看管，历史会话点一下就复活 | [session-manager](/extensions/session-manager.md) |
| 🧙 **模型管理** | 添加向导（目录搜索 / 贴地址反向匹配）+ 多 key 粘性轮转 + 聚合 + 429 探测 | [aiti-model-wizard](/extensions/aiti-model-wizard.md) |
| ⌨️ **输入框即操作中枢** | 打「模型」弹出选择、打「压缩」直接压缩上下文，执行完光标回输入框 | [aiti-ai-input](/extensions/aiti-ai-input.md) |
| 👥 **子代理舰队** | scout / worker / reviewer / oracle 并行或流水线，Fleet 面板盯进度 | [aiti-subagents](/extensions/aiti-subagents.md) |
| 🖥️ **终端 · VNC · RDP** | 真 PTY、无头虚拟屏 + 浏览器 VNC、浏览器直连 RDP | [aiti-cmd](/extensions/aiti-cmd.md) |
| 💬 **IM 遥控** | 钉钉/飞书/微信接入，群里发句话 AI 照样干活 | [aiti-channels](/extensions/aiti-channels.md) |
| 🌐 **服务隧道** | 端口自动发现，一键暴露带认证的 http/https/tcp 隧道（TOTP） | [service-tunnels](/extensions/service-tunnels.md) |
| 🛡️ **AI 脱敏** | 密钥发送模型前变占位符、工具执行时还原；中文关键词原生支持 | [安装指南](/guide/install.md) |
| 🎬 **视频工作室** | 写一次 `scene.json`，AI 出片：可回放演示 + TTS 旁白 + 字幕 | [aiti-video-studio](/extensions/aiti-video-studio.md) |
| 🧩 **还有更多** | 消息导航、用量看板、编辑器、草稿保护、prompt 收藏…… 90+ 扩展一次看全 | [扩展注册表](/extensions/) |

> 每一条能力背后都是开箱即用的扩展。devtools 工具链见 [/devtools/](/devtools/)。

## 什么是 aiti？

**aiti**（发音 `/aiti/`，谐音「阿嚏」——「AI 开发像打喷嚏一样简单自然」）是一个以 **pi** 为引擎的 **AI 开发工具生态**：

- **主产品 · Web 工作台**：`aiti-agent` 是自托管的个人 AI 开发工作台（npm 包 [`@aiti-ai/pi-web`](/guide/install.md)，基于开源项目 pi-web 构建，来历见[项目起源](/guide/origin.md)）——浏览器为主操作面，**70+ 内置扩展**开箱即用，与 pi 同源兼容，pi CLI 与 pi IDE 扩展可操作同一批会话；一条命令安装，Docker 一键启动。
- **页面调试工具链**：`aiti-devtools` 注入 Vite / Vue / Next / Svelte 等主流开发工具，`aiti-bridge` 作为 MCP 桥改造任意 AI agent——页面就是可调试、可交互、可回答 AI 问题的对象。详见 **[/devtools/](/devtools/)**。

| 层 | 产品 | 包名 / 形态 | 定位 |
|---|---|---|---|
| 入口层 | aiti-agent | `@aiti-ai/pi-web` · Web + Docker | 自托管 AI 开发工作台（基于 pi-web），70+ 内置扩展 |
| 注入层 | aiti-devtools 系列 | `@aiti-ai/aiti-devtools-*` · 插件/SDK | 嵌入主流开发工具，本地注入 |
| 桥接层 | aiti-bridge | `@aiti-ai/aiti-bridge` · 本地服务 | 配置 devtools、改造 AI agent |
| Agent 层 | 任意 AI agent | Claude Code / Cursor / IDE AI | 经 MCP 操作页面、直达 IDE 窗口 |

## 安装

:::: tabs#install

@tab npm

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest
pi-web          # 启动服务并打开浏览器（默认 http://127.0.0.1:30141）
```

@tab npx

```bash
# 不落盘，每次拉最新
npx @aiti-ai/pi-web@latest
```

@tab Docker

```bash
docker run -d --name aiti --init -p 30144:30141 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/my-project:/workspace aitiai/pi-web:core
# 浏览器开 http://localhost:30144（工作目录 /workspace；GUI/语音全家桶 → :full）
```

@tab 源码运行

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# 或：git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee 镜像)
cd aiti-ai
npm run local            # 开发模式（http://127.0.0.1:30141）
npm run local -- --prod  # 编译运行（next build + next start）
```

::::

> 一键脚本（macOS / Linux / Windows PowerShell）等其余方式见 **[安装指南](/guide/install.md)**；本地开发细节见 [本地开发与一键启动](/guide/local-dev.md)。

## 从这里开始

- [安装指南](/guide/install.md) · [快速开始](/guide/quick-start.md)
- [扩展注册表](/extensions/) · [特色功能全览](/guide/features.md)
- [aiti-devtools 页面调试](/devtools/) · [产品矩阵](/products/)
- [整体规划与路线图](/roadmaps/master-plan.md) · [更新日志](/changelogs/)

### 致谢

构建于 [pi](https://pi.dev)、[pi-web](https://github.com/agegr/pi-web)、[pi-subagents](https://github.com/nicobailon/pi-subagents) 与 [cc-connect](https://github.com/chenhg5/cc-connect) 之上。
