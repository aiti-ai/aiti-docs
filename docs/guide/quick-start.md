---
title: 快速开始（aiti-agent 工作台）
icon: 🚀
description: 安装 aiti-agent → 启动 → 首启配置 → 日常入口，5 分钟上手 Web 工作台
tags: [guide, quick-start, pi-web, workbench]
---

# 快速开始（aiti-agent 工作台）

5 分钟装好 **aiti-agent**（自托管 Web 工作台，npm 包 `@aiti-ai/pi-web`）并开聊。

> 想要的是「AI 操作网页」的**调试工具链**（aiti-devtools：注入 → 起桥 → 接 AI）？那是另一条主线：[devtools 快速开始](/devtools/quick-start.md)。安装方式的完整说明（npm / npx / 脚本 / Docker / 源码 / 系统要求 / 常用命令 / 一键脚本）见 [安装](/guide/install.md)。

## 1. 安装（选一种）

:::: tabs#install

@tab npm

```bash
# Node.js ≥ 22.19
npm install -g @aiti-ai/pi-web@latest
```

@tab npx

```bash
# 不落盘，每次拉最新
npx @aiti-ai/pi-web@latest
```

@tab Bun

```bash
# Bun ≥ 1.4；--bun 才是真的跑在 Bun 上（启动器 shebang 是 node）
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web
bun pm -g trust --all
bun --bun "$(command -v pi-web)"
```

对比与限制见[运行时支持](/guide/runtime.md)（开发服务器仍建议 Node）。

@tab macOS / Linux

```bash
# 无需 npm：GitHub Releases 预构建产物 + sha256 校验，装到用户目录
curl -fsSL https://aiti.pw/install.sh | sh
```

@tab Windows

```powershell
# PowerShell 5.1+（Windows 10/11 自带）
irm https://aiti.pw/install.ps1 | iex
```

@tab Docker

```bash
docker run -d --name aiti --init -p 30142:30142 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/workspace:/workspace \
  aitiai/pi-web:core        # GUI/语音/隧道全家桶 → :full
```

国内拉取慢？镜像名换 `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:core`（阿里云 ACR，tag 与 Docker Hub 一致）。完整 docker run 指南（端口/环境变量/反向代理/升级运维）见 [Docker 部署](./docker.md)。

@tab 源码运行

适合开发者：克隆仓库后一条命令跑起来，扩展原位加载、改完即生效（不需要部署）。

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# 或：git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee 镜像)
cd aiti-ai
npm run local            # 开发模式（http://127.0.0.1:30141）
npm run local -- --prod  # 编译运行（next build + next start）
```

详见 [本地开发与一键启动](/guide/local-dev.md)。

::::

## 2. 启动

```bash
pi-web
```

CLI 在服务就绪后自动打开浏览器（默认 [http://127.0.0.1:30141](http://127.0.0.1:30141)；Docker 为 30142）。未打开则手动访问。

![新建会话主界面：快速上手卡、输入框与模型/推理选择](/images/zh/guide/quick-start-main.png)

## 3. 首启配置

- **模型**：左侧 **Models** 面板登录订阅或填 API key；也可以在 🧙 向导里用「从其他 agent 导入」（自动扫描 codex / zcode / opencode 的现有配置）
- **会话引擎**：默认本地引擎随包内置（SDK 进程内运行），开箱即用；终端 TUI 用 `pi-web pi`（随包内置、与 Web 同版本，见[安装：本地 TUI](./install.md#本地-tui-pi-web-pi)）。attach / spawn 后端也用这份内置 pi，无需另装；只有想给别的脚本一个独立 `pi` 命令时才装全局 [pi coding agent](https://github.com/earendil-works/pi) CLI（`npm install -g @earendil-works/pi-coding-agent`）

![模型选择器：按服务商分组的模型列表](/images/zh/guide/quick-start-model-picker.png)

## 4. 开箱即用（70+ 内置扩展）

无需逐个安装，常用的入口一眼可见：

| 入口 | 干什么 |
|---|---|
| 🧩 扩展 | 扩展管理器：启停 / 在线安装 / 功能开关 |
| 📋 会话面板 | 多 agent 会话统一看管（All Sessions） |
| ⚡ 命令 | 真 PTY 终端 + 常用命令收藏 |
| 🧙 模型 | 模型向导 / 可用性检查 / 余额面板 |
| 🔀 服务隧道 | 端口暴露给外网（TOTP） |
| 📡 模型检查 | 可用性探测 / 限流提醒 |

![首轮对话：消息、工具卡与命令日志](/images/zh/guide/quick-start-first-chat.png)

全部清单与文档见 [扩展注册表](/extensions/)。

## 5. 接入更多 agent（可选）

装了对应 CLI 的 agent（Claude Code / Codex / Cursor / ZCode / Qoder / 任意 ACP…）会**自动出现**在新建会话的后端列表里；受控登录统一在 [Agent 管理](/extensions/aiti-agent-manager.md) 面板发起。IM（钉钉/飞书/微信）经 [aiti-channels](/extensions/aiti-channels.md) 接入后群里也能派活。

## 6. 试试内置 demo 项目

「快速上手」第 6 项会把两套 demo 释放到 `~/Documents/aiti-projects/`：**五子棋**（Vue + aiti-devtools，可让 AI 代表你和页面对弈）与**扩展样板间**（aiti-ai 扩展体系）。已有目录直接复用，缺的才下载，永不覆盖。

完整说明、运行与安装步骤见 [内置 demo 项目](/guide/demo-projects.md)。

## 下一步

- [aiti-agent · 产品总览](/products/aiti-agent.md) —— 能力全景与定位
- [扩展注册表](/extensions/) —— 76 个扩展按分类浏览
- [开发血缘](/guide/lineage.md) —— AI 改动的全链路溯源
- [devtools 快速开始](/devtools/quick-start.md) —— 「AI 操作网页」调试工具链（另一条主线）
