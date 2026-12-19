---
title: aiti-containers（容器管理）
icon: 📦
ext:
  id: aiti-containers
  name: 容器管理
  nameEn: "Containers"
  description: 把 VS Code Container Tools 的核心体验搬进 AI 窗——容器 / 镜像 / 卷 / 网络 / compose 项目一个面板管完，同一套动作也以 agent 工具交给 AI，危险操作有统一确认协议
  descriptionEn: "The core of VS Code Container Tools inside the AI window — containers, images, volumes, networks and compose projects in one panel, the same actions exposed to the agent, and one danger-confirmation protocol"
  iconUrl: "/ext-icons/aiti-containers.svg"
  soul: 容器在哪，面板就在哪。
  soulEn: "Wherever the containers are, the panel is there."
  type: aiti-ext
  category: 系统与管理
  version: "0.2.3"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-containers"
  license: MIT
  tags: [docker, podman, nerdctl, compose, containers, images, volumes]
---

# 容器管理（aiti-containers）

> ❝ **容器在哪，面板就在哪。** ❞

![容器管理 功能面板（真实界面）](/images/zh/extensions/aiti-containers.png)


对标 `microsoft/vscode-containers`：运行时探测、资源聚合、白名单动作，再把同一套能力以 agent 工具暴露给 AI——人点面板，AI 走工具，动作与安全口径一致。

## 

**skills.sh 单装**：本扩展的 agent skill（`containers-ops`，定位容器、读日志、进容器验证，给出可执行修复动作）可独立安装到任意编码 agent：

```sh
npx skills add aiti-ai/aiti-ai --skill containers-ops -a claude-code
```

免安装直接用：`npx skills use aiti-ai/aiti-ai@containers-ops`。
能力

- **运行时自动探测**：docker / podman / nerdctl（含 compose 子命令）；feature `cli` 可指定可执行文件。探测失败给出可操作提示（无权限 / daemon 未启动 / 未安装）。
- **容器**：运行态、端口、compose 归属一目了然；start / stop / restart / remove、日志查看。
- **compose 项目**：按 `com.docker.compose.project` 分组，整组 up / restart / down / logs。
- **镜像**：列表（dangling 标记）、pull / remove / prune。
- **卷 / 网络**：列表、create / remove / prune。
- **系统**：`system df` 占用概览 + `system prune`。
- **窄屏（≤640px）**：行内动作收进 `⋯`，展开后在行内第二行铺开（标题不再被按钮挤成省略号）；筛选框占满整行，副标题隐藏。
- **容器内执行**：面板或工具均可发起。
- **AI 工具**：`aiti_containers_state` / `aiti_containers_logs` / `aiti_containers_action` / `aiti_containers_exec`，配套 `containers-ops` 排障手册——AI 排查"容器起不来"有据可依。

## 危险操作确认协议

| 入口 | 行为 |
|---|---|
| 面板 | 第一次点击进入「再点确认」（5 秒内有效） |
| API | 未带 `confirm: true` → HTTP 428 + `{ needConfirm: true, danger }` |
| AI | 工具返回同上；要求先把动作原文展示给用户、获得明确同意后再 `confirm: true` 重调 |

## API

`/api/extensions/aiti-containers/`

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `state[?kind=&refresh=1]` | 聚合态（容器 / 镜像 / 卷 / 网络 / 占用 / compose 项目） |
| GET | `runtime[?refresh=1]` | 运行时探测结果 |
| GET | `logs?kind=&id=` 或 `project=&dir=&tail=` | 日志 |
| GET | `inspect?kind=&id=` | 原始 inspect JSON（截断） |
| POST | `action` | `{ kind, action, id?, …, confirm? }` |

## 选项

| id | 默认 | 说明 |
|---|---|---|
| `cli` | `auto` | auto / docker / podman / nerdctl / 可执行路径 |
| `showStopped` | on | 是否显示已停止容器 |
| `logTail` | `200` | 默认日志行数（上限 2000） |
| `confirmDanger` | on | 危险操作二次确认总开关（不推荐关） |

## 边界

保留资源浏览、动作、日志、compose 分组与危险确认；不做 Dockerfile / compose 语言服务、脚手架、容器内调试、注册表 / ACR、Azure 等编辑器专属能力。服务端只用 node 内置模块，客户端零运行时依赖。
