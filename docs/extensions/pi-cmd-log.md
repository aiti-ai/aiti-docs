---
title: pi-cmd-log（AI 命令全量日志）
icon: 📜
ext:
  id: pi-cmd-log
  name: pi-cmd-log 命令全量日志
  description: 给 pi 编码代理加命令全量日志——tee 捕获被 | tail / | head 丢弃的输出、持久化 pi 截断的长输出 temp file、按会话索引、cmd_log_read 工具自助回读；被 aiti-cmd-log 查看器消费
  descriptionEn: "Full command output logging for the pi coding agent — tee-captures the stream behind | tail / | head, persists pi's truncation temp files, indexes per session, and a cmd_log_read tool for self-service readback. Consumed by the aiti-cmd-log viewer. A pi package."
  soul: AI 看到的只是 tail 的尾巴；全量在这里。
  soulEn: "The model sees tail's tail; the full stream lives here."
  type: pi-plugin
  category: pi 插件
  version: 0.1.0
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
  tags: [pi, plugin, bash, log, tail, head, tee, full-output, debugging]
  installable: false  # pi 插件——装进 ~/.pi/agent，不进 aiti-agent/pi-web 扩展体系
---

# pi-cmd-log（AI 命令全量日志）

> ❝ **AI 看到的只是 tail 的尾巴；全量在这里。** ❞

pi 插件，零侵入记录 bash 工具调用的**完整输出**。AI 看到的输出与不装时完全一致。

## 能力

- **tee 捕获**：`cat x | tail -10` 执行前被改写为
  `cat x | tee <log> | tail -10`——模型仍只看到 tail 的 10 行，被丢弃的前 90 行落盘。
  改写用 unbash 真解析，保守策略：heredoc / 命令替换 / 进程替换 / `|&` / 带前缀段 /
  残缺命令一律不改写（仅索引记录，`wrapped === command` 可识别）。
- **截断持久化**：pi 自身把超长输出截断到 /tmp temp file 时，插件异步转存进持久目录。
- **会话索引**：每条 bash 调用一行 JSONL（原始命令 / 实际执行 / exitCode / 时长 /
  tee 路径 / 截断标记 / 预览），坏行容忍。
- **live 登记**：运行中命令的 tee 路径可被外部发现（aiti-cmd 跟随窗口的数据源）。
- **`cmd_log_read` 工具**：AI 自助回读任意历史命令的全量输出；id 接受 toolCallId
  （或前缀）/ `latest` / `latest-N` / 序号；回读顺序 tee → 转存 → pi temp → 预览。

## 安装

- **自动**：安装 [aiti-cmd-log](aiti-cmd-log.md) pi-web 扩展即自动注册（推荐）；
- **手动**：`pi install npm:@aiti-ai/pi-cmd-log`（清单 `auto:false`，pi-web 不会自动装）。

新 pi 会话下次启动生效；已运行会话保持现状。

## 数据

`<agentDir>/cmd-logs/`（`PI_CMD_LOG_DIR` 可覆盖），目录 0700 / 文件 0600：
`index/<sessionId>.jsonl` + `outputs/*.log` + `live/*.json`。保留策略：索引 7 天、
输出总量 500MB（保最近 50 个）、live 24h；惰性清理（写索引触发，24h 一次），无轮询。
整目录可随时删除。

## 查看器

[aiti-cmd-log](aiti-cmd-log.md)（侧栏浏览 + 跟随窗）与 aiti-cmd 的运行中列表
（`日志/tail` 按钮）。
