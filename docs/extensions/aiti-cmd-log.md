---
title: aiti-cmd-log（命令日志查看器）
icon: 📜
ext:
  id: aiti-cmd-log
  name: 命令日志查看器
  nameEn: "Command Log"
  description: 浏览 bash 命令的完整输出——被过滤命令消费丢弃的部分、pi 截断的长输出；侧栏面板按会话浏览（多文件分段 tab）+ 独立浮窗 tail -f 跟随运行中命令 + 下载 + 捕获命令设置卡片；聊天 bash 卡片的 Log/下载/预估时长（长命令历史、成功/失败分组、预计结束）；安装时自动注册 pi-cmd-log 插件
  descriptionEn: "Browse the full output of bash commands — the part the filters discarded and pi's truncated long output; a sidebar panel per session with per-file tabs, an independent tail -f follow window for running commands with download, and a capture-filter settings card; chat-card Log / download / duration estimate (long-command history, success/failure split, expected finish). Installing it auto-provisions the pi-cmd-log plugin."
  soul: 被 tail 吃掉的那段，还在这里。
  iconUrl: "/ext-icons/aiti-cmd-log.svg"
  soulEn: "The part tail ate is still here."
  type: aiti-ext
  category: 系统工具
  version: "0.1.3"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-cmd-log"
  license: MIT
  tags: [command-log, bash, tail, head, full-output, tail-f, debugging, aiti-cmd]
  installable: true
  defaultBundled: false
---

# aiti-cmd-log（命令日志查看器）

> ❝ **被 tail 吃掉的那段，还在这里。** ❞

`aiti-cmd-log` 是 [pi-cmd-log](pi-cmd-log.md) pi 插件落盘数据的 **pi-web 查看器**，只读。
AI 排错时大量使用 `cmd | tail -10`，被管道丢弃的输出无处可寻——本扩展把它们找回来。完整细节随时可查，不用重跑命令。

## 界面

- **侧栏面板（命令日志 dock）**：选会话 → 命令列表（exit 码 / 耗时 / tee 或
  redirect 大小 / 截断徽标）→ 点开单条全量输出；窗口化分段读，GB 级日志不进内存。
  多个捕获文件时输出区按文件 **tab 切换**（`#0 <文件名>`、`#1 …`），单文件不分段；
  当前 tab 显示完整路径与大小（重定向副本显示命令真正写入的原始路径）。
- **捕获设置卡片**：dock 工具条的 ⚙ → 勾选/取消内置过滤命令、增删自定义命令，
  保存到 `<agentDir>/pi-cmd-log.json`（新 pi 会话生效，运行中会话不重读）。
- **跟随窗口（tail -f）**：aiti-cmd 的运行中命令行上「日志/tail」按钮（或聊天 bash 卡片的
  `Log`）打开的独立浮窗，跟随运行中命令的磁盘全量输出，支持下载（运行中下载到的是已写入的
  部分）；命令结束跟随自动停止；**纯手动点开，绝不自动弹**。
  同样按文件 tab 切换（存档/实时两种模式），内容上方一行是当前日志文件的全路径。
  跟随泵跑在本扩展的服务端（对共享日志文件 fs.watch，事件驱动），因此**不依赖会话由谁承载**：
  detached agent 会话、以及从另一个 pi-web 实例打开本页（只要能读到同一 `cmd-logs` 目录）都能跟随。
- **聊天 bash 卡片动作**：`Log`、下载、`预估` 都由本扩展的客户端通过宿主的通用槽位
  `toolCallActions` 渲染（宿主只传命令/会话/cwd/运行状态等数据，不调用扩展服务）；
  `预估` 只在命令运行中且超过长命令阈值后出现。

## 长命令耗时与预估

- **数据来源**：pi-cmd-log 的会话索引（已有 cwd、完整命令、durationMs、exitCode），
  不新增记录格式、不改插件。
- **只统计长命令**：默认 ≥ 20s，阈值可调。
- **成功/失败分开**：失败次数、最短、最长、总时长单独聚合；**平均时长只算成功**，
  失败时长绝不进入平均。
- **预估公式**：`min(成功平均 × 1.2, 最长成功运行)`，取二者较小值；无成功样本时不给预估。
- **预估窗口**：执行次数、最短、最长、平均、总时长，失败单独一行，预计结束时间与剩余时间；
  命令结束时（复用 full log 的 `fulllog-end` 事件）立即停表并重读统计。
- **最近记录**：默认 10 条，可调（0–100），超出先进先出（只截断展示列表，聚合仍用全部记录）。
- **配置**：命令日志设置卡的「长命令耗时」输入框；或 `<configDir>/timing.json` 的
  `longMs` / `recentLimit`；环境变量 `AITI_CMD_LOG_LONG_MS` / `AITI_CMD_LOG_RECENT_LIMIT`
  优先生效。
- **API**：`POST /api/extensions/aiti-cmd-log/timing`（`{cmd,cwd,toolCallId}`）、
  `GET/POST /api/extensions/aiti-cmd-log/timing/config`。

## 自动注册 pi-cmd-log

安装本扩展时，启动过程把内置的 pi-cmd-log 插件副本物化到
`<agentDir>/extensions/pi-cmd-log`，此后所有 pi 会话（TUI 与 pi-web）自动开始记录。
opt-out：`<configDir>/plugin-provision.json` → `{"disabled": true}` 或
`AITI_CMD_LOG_NO_PLUGIN=1`。**未安装本扩展时两者都不安装**——pi 插件清单里它是
`auto:false`，pi-web npm 包也不含本扩展（暂不进默认 bundled）。

## 集成关系

- **pi-cmd-log**：数据之源（tee 捕获 / 重定向捕获 / 截断转存 / 会话索引 / cmd_log_list 工具）；
- **aiti-cmd**：running 行按钮经 `aiti-cmd-log.openFullLog` 客户端服务打开跟随窗；
  运行中命令的 full-log API 与实时帧由 aiti-cmd 承载（分段数据含 `segments`）；
- **捕获配置**：`GET/POST /api/extensions/aiti-cmd-log/capture-commands` 读写
  pi-cmd-log 的过滤命令配置（原子写、0600）；
- **宿主聊天卡片**：通过通用槽位 `toolCallActions` 提供 Log/下载/预估动作
  （宿主只传数据，按钮与窗口都在本扩展）；
- **独立可用**：两者都不在时，侧栏面板仍可浏览既有 `cmd-logs` 存储。

## 数据与隐私

只读 `<pi agent dir>/cmd-logs`（`PI_CMD_LOG_DIR` 可覆盖）；0700/0600 仅本机用户
可读；整目录可随时删除，可再生。命令输出可能含密钥/内网信息，落盘前请知悉
（pi-cmd-log 方案文档有完整风险评估）。
