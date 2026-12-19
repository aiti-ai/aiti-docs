---
title: 内置 demo 项目
icon: 🎲
description: 快速上手第 6 项释放的两套 demo——五子棋（Vue + aiti-devtools）与扩展样板间（aiti-ai 扩展体系）
tags: [guide, demo, quickstart, aiti-devtools, extension, gomoku]
---

# 内置 demo 项目

「快速上手」第 6 项会把两套 demo **查找或释放**到系统文档目录（已有目录直接复用，缺的才下载；解压前校验 sha256，永不覆盖已有文件）：

| 系统 | 目录 |
|---|---|
| Linux / macOS | `~/Documents/aiti-projects/`（Linux 遵循 XDG 本地化文档目录） |
| Windows | `%USERPROFILE%\Documents\aiti-projects\`（OneDrive 重定向时用 `%OneDrive%\Documents`） |

释放后每个 demo 目录和根目录都带**中英两份说明**（`README.md` 英文 / `README.zh-CN.md` 中文）。

再次点第 6 项会检查更新：没改动过的 demo 目录自动替换为新版（旧版留在同级 `.prev-<name>`）；如果你改过那个目录，会显示「有更新 · 未替换」并给出**强制替换**按钮（覆盖改动，但仍保留 `.prev-<name>`）。

也可以直接下载 zip 手动解压：

| demo | 下载 | 演示什么 |
|---|---|---|
| 五子棋 | [gomoku-vue-demo.zip](/demos/gomoku-vue-demo.zip) | **aiti-devtools**：页面注入 launcher，AI 代表你和页面对弈 |
| 扩展样板间 | [aiti-extension-demo.zip](/demos/aiti-extension-demo.zip) | **aiti-ai 扩展体系**：全插槽自检 + 能力矩阵 + 按需加载 |

> 两个 zip 都是源码工程/扩展包，压缩包由文档站构建时生成，始终与当前版本一致。

## 1. 五子棋 · 和 AI 下一盘（aiti-devtools）

![五子棋 demo：对弈棋盘、给 AI 的下棋简报与三步上手说明](/images/zh/guide/demo-gomoku.png)

一个 Vue 3 + Vite 写的 15×15 五子棋：你执黑先手，页面电脑执白自动应手；页面里注入了 aiti-devtools，所以 AI 也能代表你下。

### 运行

```bash
cd ~/Documents/aiti-projects/gomoku-vue-demo
npm install
npm run dev
```

- 需要 Node.js 22+，并先启动 aiti-agent 工作台（默认 `http://127.0.0.1:30141`）。
- 打开终端里显示的地址（默认 `http://localhost:5173`）。页面角落会出现调试器按钮，说明注入成功。
- 工作台不在 30141 时：`AITI_AI_URL=http://127.0.0.1:20341 npm run dev`（换成你自己的地址与端口）。
- dev server 启动时会把本页的 MCP 端点注册给已安装的 agent（`~/.pi/agent/mcp.json` 等），因此**先起 dev server，再在工作台开新会话**。

### 让 AI 代表你下棋

页面右侧有一块「给 AI 的说明」，写着规则、布局、你执什么、谁先下，最后请它下到分出胜负：

1. 点页面角落调试器的**准星（Inspect）**；
2. 点这段说明文字，确认发送给 AI（元素载荷会带上 `text` 和 `pageId`）；
3. AI 就会自己读棋盘、在棋盘上落子，页面电脑自动应手，直到分出胜负。

你当然也可以直接点棋盘自己下；「我先手 / 我后手」决定黑棋归谁（AI 代表你，所以它跟着你的先后手走）。

### 页面里有什么

- 棋盘：15×15，行列坐标 0–14；最后一手有标记，连五高亮。
- 模式：我先手（黑）/ 我后手（白）；右上角悔棋 / 重开。
- 说明块：保持短小（Inspect 载荷的文字上限是 512 字符），只讲人能看懂的规则和分工。

## 2. 扩展样板间（aiti-ai 扩展体系）

一个包两个扩展（平台 `piWeb.extensions` 多条目能力）：

- **demo**：全插槽自检面板 + **能力矩阵**（逐项列出本 demo 覆盖/不覆盖的扩展点）+ feature 开关示例；
- **demo-lazy**：按需加载样板（首次点击才拉取 bundle）。

### 安装

```bash
# 生产实例
cp -r ~/Documents/aiti-projects/aiti-extension-demo ~/.pi/web/extensions/

# 开发实例（如果你跑的是 npm run local / dev 实例）
cp -r ~/Documents/aiti-projects/aiti-extension-demo ~/.pi/web-dev/extensions/
```

刷新工作台页面（或 `POST /api/extensions/reload`）。左侧「扩展」面板应出现 Demo / Lazy 两个条目；点 ⚛️ 打开自检面板。

- 目录名任意：扩展身份来自 `package.json` 的 `piWeb` manifest。
- 不要再从扩展管理器装同一个包，避免同 id 双副本。
- 能力矩阵的数据来自 `/api/extensions/demo/coverage`，插槽行按当前 manifest 实时解析。

## 常见问题

| 现象 | 处理 |
|---|---|
| 点第 6 项下载失败 | 检查网络能否访问 `aiti.pw`；或用上面的直链手动下载解压到 `aiti-projects/` |
| 页面没有调试器按钮 | dev server 没起来 / 页面不是通过它的地址打开；确认终端里出现 `aiti-vue-demo-vite 已启动` |
| AI 不动手 | 先起 demo dev server 再开新会话（MCP 注册在启动时写入）；确认 agent 里能看到 `aiti-vue-demo` 这个 MCP |
| 5173 被占用 | `npm run dev -- --port 5178`，然后访问新端口（`AITI_AI_URL` 不用改） |
| 扩展装完看不到 | 实例不同：生产是 `~/.pi/web/extensions/`，dev 是 `~/.pi/web-dev/extensions/`；装完要 reload |
