---
title: aiti-devtools
icon: 🛠️
ext:
  id: aiti-devtools
  name: aiti devtools
  nameEn: "Page DevTools"
  description: pi-web 扩展 —— 注入器 / 桥 / MCP server 端 + agent 工具进程内注入
  descriptionEn: "pi-web extension — in-page AI debugging workbench: launcher + client injection, CDP-like commands, and a bridge that hands page capabilities to any AI agent as MCP tools"
  soul: AI 不该对着屏幕瞎猜，它该真正看见页面。
  iconUrl: "/ext-icons/aiti-devtools.svg"
  soulEn: "AI shouldn't squint blindly at a screen; it should truly see the page."
  type: aiti-ext
  category: 页面调试注入
  version: 0.2.2
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  license: MIT
  tags: [inject, inspector, mcp, bridge, aiti-devtools]
---

# aiti-devtools（pi-web 扩展）

> ❝ **AI 不该对着屏幕瞎猜，它该真正看见页面。** ❞

> ⚠️ **同名不同物**：本页说的是部署在 `~/.pi/web/extensions/aiti-devtools/` 的 **pi-web 扩展**；npm 发布的注入 SDK 本体与各框架插件（vite/webpack/nuxt…）**不是扩展**，归在独立大主题 → **[aiti-devtools 集成](/devtools/)**（SDK 本体见 [core](/devtools/core.html)，框架集成见 [integrations](/devtools/integrations/vite.html)，示例见 [examples](/devtools/examples.html)）。

![页面调试：把 AI 请到页面现场](/images/zh/extensions/aiti-devtools.png)


## 这个扩展做什么

pi-web 场景下 aiti-devtools 的服务端与接线层：

- **注入器**：向经 pi-web 访问的页面注入 launcher（fab/HUD/工具条/AI 窗）+ client（选区、事件冻结、类 CDP 命令集）
- **桥**：页面 ⇄ agent 的消息/会话核心（claim/SSE/result 协议，浏览器端在 `bridge-client.js`）
- **MCP server 端**：`aiti_*` 工具族经 `server.agent` 扩展点进程内注入每个 agent 会话，零 MCP 配置文件；外部标准 MCP 宿主走 aiti stdio shim（core `mcp-config.ts` 注册，`AITI_BRIDGE_URL` 接入）

## AI 自管理能力

> AI 能为你：**调试任意页面，也调试自己的窗口——AI 管自己。**

```yaml
ai:
  manage: true
  skills:
    - 多面调试目标：aiti_page_exec/snapshot/logs/network/bridge_status（class-CDP 到任意页面）
    - AI 管自己：**AI 主窗口（非 iframe）** 多注册自己 pageId `xxx/ai` 进桥 → CDP 自己的窗口（读 dialog/填扩展弹窗表单/截屏审核）；**没有 host 宿主时主窗口自己也在被管理之列（`xxx/ai` 在，通道就在）**
    - 用户交互：点选元素/确认/选项/输入/在场探测/通知
  storage_dir: <dataDir>
  page: 工具栏 🧰 AITI
```

接入 ai-helper 后：结果回填走「API 直写」或「CDP 回填扩展弹窗表单」两条通道，后者即经本扩展的 AI 窗自桥接（见 [aiti-helper](/extensions/aiti-helper.html)）。

## 桥 MCP 工具面（扩展贡献与治理）

桥 MCP（`/api/extensions/aiti-devtools/mcp/mcp`）的工具面分两层，统一治理：

- **桥本体工具**：页面调试/用户交互/pair 设备等 `aiti_*` 工具族（本页上方所列）
- **扩展贡献工具**：其它扩展经跨扩展服务（`services.provide("<extId>.<name>", { tools(), call(name,args) })`）向桥面贡献工具，每次 tools/list / tools/call 现取——贡献扩展可晚启动/reload，缺席即工具缺席（优雅降级）。现状：**aiti-video-studio** 贡献 `aiti_video_transcribe`（音视频转写，写类）与 `aiti_transcribe_status`（只读）——任何连接桥的 agent（pi 子进程 / ACP / CLI / 外部 Claude·Cursor）可调

**G1 分级与白名单**（每个工具带 `risk: readonly | write` 标签）：

- **缺省全量注入**（2026-12-01 起策略放开）：omp 子进程注入 / attach 转发缺省含全部桥工具，含 `page_exec` / `form_fill` 等写类——连接桥的 agent 环境自行把握暴露面
- **收紧**：`<消费方>.hostToolsAllow`（omp / attach 各自覆盖）→ 未设读 **`aiti-devtools.hostToolsAllow`（桥级统一）**——一处配置全消费方生效。取值：`readonly` = 只读子集（页面读/消息/用户交互类 ∪ 声明 readonly 的贡献工具，write 类剔除）；逗号分隔名单 = 精确集合
- **`bridge.extras`**（bool 默认开）：扩展贡献面总开关，关掉后贡献工具从桥面消失（桥本体工具不受影响）

语义注解：`risk` 标签保留（`readonly` 收紧档用它圈定只读集：旧名单 ∪ 声明 readonly 的贡献工具）；每个工具的 risk 也随 tools/list 输出，供 agent 侧自行判断。

## 大主题导航

| 想了解 | 去哪 |
|---|---|
| SDK 本体（`@aiti-ai/aiti-devtools`） | [/devtools/core](/devtools/core.html) |
| Vite/webpack/Nuxt/Astro 插件 | [/devtools/integrations/*](/devtools/integrations/vite.html) |
| 各载体可运行示例 | [/devtools/examples](/devtools/examples.html) |
| 注入原理 / CDP 命令集 | [/devtools/inject](/devtools/inject.html) · [/devtools/cdp-commands](/devtools/cdp-commands.html) |
