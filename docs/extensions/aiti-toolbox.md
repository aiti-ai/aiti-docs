---
title: aiti-toolbox（工具箱）
icon: 🧰
ext:
  id: aiti-toolbox
  name: 工具箱
  nameEn: "Toolbox"
  description: 输入区一键浏览并调用全部能力——内置/扩展/MCP 工具、skills、AI 帮助点、skills 仓库与应用中心功能；全局搜索整棵能力树，按场景把提示词放进输入框（绝不自动发送）
  descriptionEn: "One composer button to browse and invoke every capability — built-in/extension/MCP tools, skills, AI help points, the skills registry and app-center actions; search the whole tree, prefill prompts per case (never auto-sent)"
  iconUrl: "/ext-icons/aiti-toolbox.svg"
  soul: 会话里能用的每一分能力，都该在一个抽屉里看得见、够得着。
  soulEn: "Every capability a session can use should be visible and within reach in one drawer."
  type: aiti-ext
  category: 聊天增强
  version: "0.2.5"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-toolbox"
  license: MIT
  tags: [toolbox, tools, mcp, skills, help-points, registry, app-center, composer]
---

# 工具箱（aiti-toolbox）

> ❝ **会话里能用的每一分能力，都该在一个抽屉里看得见、够得着。** ❞

![输入框工具箱：工具、MCP、skills、帮助点、仓库与功能](/images/zh/extensions/aiti-toolbox.png)


输入框工具条上的一枚 🧰 按钮（小屏在 `＋` 面板底部动作区），点开一个浮动面板：会话能用的所有能力——内置工具、扩展注入的工具、MCP 工具、skills、AI 帮助点、skills 仓库、应用中心功能——集中浏览与调用。

## 6 个页签

| 页签 | 内容 |
|---|---|
| **工具** | 内置工具（bash/read/edit…）+ 扩展注入的 `aiti_*` 工具；状态点区分启用 / 未启用 / 仅脚本可调 |
| **MCP** | 按 server 分组的 MCP 工具树；配置里有但会话还没连上的 server 也会列出（标 off） |
| **Skills** | pi skills（全局 / 项目 / npm 安装），含「已禁用模型调用」标记与安装来源 |
| **帮助点** | aiti-helper 聚合的各扩展声明式 skills（按归属扩展分组） |
| **仓库** | skills.sh 聚合索引搜索 + **直接安装任意源**（GitHub 仓库 / `owner/repo@skill` / npm 包 / URL） |
| **功能** | 内嵌应用中心原界面——分类 chips + 图标卡片网格 + 开关视图，与 app center 完全一致 |

详情区展示描述、参数 schema 表、SKILL.md 正文（按需加载）、安装来源等。

## 全局搜索

顶部搜索框**跨全部六个页签**同时检索：结果为一棵完整树（页签根 → 分组 → 条目），每一级显示「命中数/总数」徽章；命中枝自动展开，零命中枝置灰折叠但保留可见——一眼看清哪个分类有货。本地页签即时过滤；仓库与功能走服务端搜索（350ms 防抖，回车立即）。

## 调用动作（放进输入框，不替你发送）

每个条目的详情带按场景组装的动作按钮：

| 条目 | 动作 | 效果 |
|---|---|---|
| 工具（已启用） | 调用 | 输入框出现 `调用 bash：`，光标在尾部，补全后自行发送 |
| 工具（未启用） | 调用 | `请先启用 … 工具，然后调用它完成：` |
| skill（正常） | 调用 | `使用 skill <名称>：` |
| skill（已禁用模型调用） | 参照执行 | `请参照 <SKILL.md 路径> 完成任务：`（AI 读手册照做） |
| 帮助点 | 打开助手 | 直接唤起 AI Helper 弹窗并预选该帮助点 |
| 帮助点 | 参照执行 | `请参照 <skill 路径> 完成任务：` |
| 仓库条目（未装） | 不安装直接用 | `请用 npx -y skills use <包> 直接使用该 skill…`（上游免安装语义） |
| 仓库条目（未装） | 安装并使用 | `请安装 skills 包 <包> 并使用其 skills 完成：` |
| 仓库条目（未装） | 安装 | 直接安装（global / project scope 可选，复刻设置里的安装交互） |
| 仓库条目（已装） | 调用 | `使用 skill <名称>：` |

插入一律**追加**到现有草稿末尾（不清空、不发送），带 toast 提示；另有「复制名称」复制注册名供他处引用。

## 数据与开关

- 全部数据来自宿主现成 API（`get_tools`、`/api/mcp`、`/api/skills`、`/api/skills/search|install|check`）与跨扩展服务（`aiti-helper.invoke`、`aiti-app-center.api/commands`、`pi-web.composer`）；本扩展零服务端逻辑。
- 无活会话时工具/MCP 页签降级为已配置内置工具清单；无工作目录时 Skills 页签给出提示；aiti-helper / aiti-app-center 未安装时对应页签显示空态（软依赖）。
- 开关：扩展管理器 → 工具箱 → 「显示工具箱按钮」（`toolbox.show`），关闭即摘除入口。
- 纯客户端扩展；浮动面板走 aiti-float 契约（拖拽 / 缩放 / 位置持久化 / 小屏全屏），未装 aiti-float 时居中兜底。
