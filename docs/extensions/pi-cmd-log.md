---
title: pi-cmd-log（AI 命令全量日志）
icon: 📜
ext:
  id: pi-cmd-log
  name: pi-cmd-log 命令全量日志
  description: 给 pi 编码代理加命令全量日志——tee 捕获被过滤命令丢弃的输出（每条管道只拦第一个）、保留命令自己重定向到文件的输出（> log / 2>&1，含 cd 后的相对路径）、持久化 pi 截断的长输出 temp file、按会话索引、cmd_log_list 工具列出捕获文件；过滤命令白名单可配置；被 aiti-cmd-log 查看器消费；/cmd-log TUI 命令可浏览、跟随与打开日志
  descriptionEn: "Full command output logging for the pi coding agent — tee-captures the stream before the first filter of each pipeline, keeps the files a command redirects its own output into (> log, 2>&1; relative paths after a cd), persists pi's truncation temp files, indexes per session, and a cmd_log_list tool to locate captured outputs. Configurable filter whitelist. Consumed by the aiti-cmd-log viewer. A /cmd-log TUI command browses, follows and opens them. A pi package."
  soul: AI 看到的只是 tail 的尾巴；全量在这里。
  soulEn: "The model sees tail's tail; the full stream lives here."
  type: pi-plugin
  category: pi 插件
  version: 0.1.17
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/pi-cmd-log"
  install: |
    # 首选：安装 aiti-cmd-log pi-web 扩展，自动注册本插件
    # 手动安装（pi 包）：
    pi install npm:@aiti-ai/pi-cmd-log
    # 或源码直连：pi -e /path/to/pi-cmd-log/src/index.ts
  license: MIT
  tags: [pi, plugin, bash, log, tail, head, grep, tee, full-output, configurable, debugging]
  installable: false  # pi 插件——装进 ~/.pi/agent，不进 aiti-agent/pi-web 扩展体系
---

# pi-cmd-log（AI 命令全量日志）

> ❝ **AI 看到的只是 tail 的尾巴；全量在这里。** ❞

pi 插件，零侵入记录 bash 工具调用的**完整输出**。AI 看到的输出与不装时完全一致。

## 能力

- **tee 捕获（每条管道只拦第一个过滤命令）**：`docker logs app 2>&1 | grep x | head -10`
  只在 `grep` 前插 tee（`head` 的输入只是 grep 的输出，不再重复捕获）。
  内置过滤命令：`tail head grep egrep fgrep rg awk sed cut sort uniq jq wc`，可配置追加/禁用。
  tee 是有界写入：全量透传给下游，但每个日志文件最多保留
  `PI_CMD_LOG_MAX_TEE_BYTES`（默认 100 MiB）。
- **重定向捕获**：命令自己把输出写进文件时（`build > log 2>&1`、`2>> err.log`、
  `&> all.log`），目标路径记入 live 登记（运行中可跟随），结束时把文件内容转存进
  `outputs/`（原始 /tmp 文件被清理也不丢）。`2>&1` 这类 fd 复制、输入重定向、
  `/dev/null` 等设备目标忽略；含未解析变量（`$OUT/x`）的目标跳过。
  同一命令里的字面量 `cd` 会移动相对目标的基准（`cd build && make > out.log` →
  `build/out.log`），子 shell 与 `$(...)` 内的 cd 不外泄，`cd $DIR` 之后相对目标
  宁可跳过也不猜。
- **日志头注释 + 分隔线**：每个 tee 文件开头是命令说明注释，随后
  `---` 分隔线（上一行注明这是哪个上游命令的原始输出），之后是原始字节流；
  二进制按分隔线截取即可恢复。
  AI 仍只看到收窄后的输出（省上下文），完整流保存在磁盘，随时可查、无需重跑命令。
- **截断持久化**：pi 自身把超长输出截断到 /tmp temp file 时，插件异步转存进持久目录。
- **会话索引**：每条 bash 调用一行 JSONL（原始命令 / 实际执行 / exitCode / 时长 /
  tee 路径 / 截断标记 / 预览），坏行容忍。
- **live 登记**：运行中命令的 tee 路径可被外部发现（aiti-cmd 跟随窗口的数据源）。
- **`cmd_log_list` 工具**：列出本会话已捕获的 bash 输出（完成 + 运行中）及磁盘路径；
  AI 用自己的文件读取工具打开。日志头的分隔线已说明如何解析，无需额外 read 工具。

改写用 unbash 真解析，保守策略：进程替换 / `|&` / 管道头即过滤命令 /
带赋值或重定向前缀的段 / 残缺命令一律不改写（仅索引记录，`wrapped === command` 可识别）；
**命令替换与反引号已支持**（unbash 给出绝对位置）。**heredoc 也已支持**：
tee 只在插入点位于 heredoc 流之外时插入（第一个 body 之前或最后一个定界符之后），
会落进 heredoc 内容的插入仍然放弃。

## `/cmd-log`（TUI 命令）

AI 有 `cmd_log_list` 工具，终端里的人有 `/cmd-log`：

- `/cmd-log`：先选条目，再选动作（跟随 / 编辑器打开 / 显示路径）
- `/cmd-log list [n]`：最近 n 条纯文本（默认 20）
- `/cmd-log tail [n]`：全屏跟随视图，由 fs.watch 文件变化事件驱动（无轮询），上下键回看，`r` 刷新，`q`/Esc 关闭
- `/cmd-log open [n]`：在 `$EDITOR` 打开（超过 2 MiB 只读最后 2 MiB，并注明）
- `/cmd-log path [n]`：显示该条的磁盘路径
- `<n>` = 列表中的 `#index`，省略 = 最新一条
- 参数自动补全：输入 `/cmd-log ` 即列出子命令及说明

pi-web 会话里同一份数据由 [aiti-cmd-log](aiti-cmd-log.md) 查看器消费；`/cmd-log` 在任何 pi 运行的地方都可用（包括纯 SSH 终端）。

## 安装

- **自动**：安装 [aiti-cmd-log](aiti-cmd-log.md) pi-web 扩展即自动注册（推荐）；
- **手动**：`pi install npm:@aiti-ai/pi-cmd-log`（清单 `auto:false`，pi-web 不会自动装）。

新 pi 会话下次启动生效；已运行会话保持现状。

若配置了多份插件（`settings.json` 的 npm pin + 本地检出，或同一个包列了两次），只有第一个匹配的 `settings.json` `packages` 条目所指的副本会注册；没有这样的条目时先加载的副本胜出。被跳过的副本只打一行日志、不注册 hook 与工具，`cmd_log_list` 永不冲突。`AITI_PLUGIN_DUP_FORCE=1` 可加载所有副本（调试用）。

## 数据

`<agentDir>/cmd-logs/`（`PI_CMD_LOG_DIR` 可覆盖），目录 0700 / 文件 0600：
`index/<sessionId>.jsonl` + `outputs/*.log`（tee 捕获、截断转存、重定向副本
`redirect-*.log`）+ `live/*.json`（tee 路径 + 重定向路径）+
`bin/tee-capped.<hash>.mjs`（生成的受限 tee 助手）。保留策略：索引 7 天、
输出总量 500MB（保最近 50 个）、live 24h；惰性清理（写索引触发，24h 一次），无轮询。
整目录可随时删除。

## 配置

`<agentDir>/pi-cmd-log.json`（`PI_CMD_LOG_CONFIG` 可覆盖）：

```json
{ "extraCommands": ["my-filter"], "disabledCommands": ["awk", "sed"] }
```

生效集合 =（内置 ∪ extra）− disabled。进程内首次 bash 调用时读取一次，**不 watch**：
运行中的会话保持原集合，新会话生效。文件缺失/损坏时回退内置默认。
aiti-cmd-log 的 dock 工具条 ⚙ 提供图形管理。

## 日志格式

```
# pi-cmd-log · tee #0 · <ISO 时间> · session <id>
# command: seq 100|grep 1|tail -5
# content after --- is the raw output of: seq 100|
---
<原始流>
```

从第一条 `---` 分隔线的换行之后截取即原始数据；注释中的命令文本逐行带 `#` 前缀，不会伪造分隔线。

## 查看器

[aiti-cmd-log](aiti-cmd-log.md)（侧栏浏览 + 跟随窗，均按文件分段 tab 切换；跟随窗标题下显示命令真正写入的日志文件全路径）与
aiti-cmd 的运行中列表（`日志/tail` 按钮）。
