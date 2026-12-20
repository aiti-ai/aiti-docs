---
title: aiti-quickstart
icon: 🚀
ext:
  id: aiti-quickstart
  name: 快速上手
  nameEn: "Quickstart"
  description: 空白态引导扩展——新建会话欢迎页 widget（上手步骤 / 快捷操作 / 任务运行时 / 示例提示词，走宿主 newSessionWidgets 插槽可 ⚙ 自定义）+ v2 工作区获取 Hub（Git 克隆 / 上传压缩包 / 本地目录 / 新建）+ 内置 demo 项目（第 6 项 / 无工作区首屏：查找或释放五子棋与扩展样板间到 ~/Documents/aiti-projects）
  descriptionEn: "Blank-state onboarding extension — new-session welcome page widgets (getting-started steps / quick actions / while-it-runs concepts / sample prompts, via the host newSessionWidgets slot, ⚙ customizable) + a v2 workspace-acquisition Hub (Git clone / upload archive / local directory / create new) + built-in demo projects (step 6 / no-workspace screen: find-or-release the gomoku and extension-showcase demos into ~/Documents/aiti-projects)"
  iconUrl: "/ext-icons/aiti-quickstart.svg"
  soulEn: "A blank slate is nothing to fear; your first sentence starts here."
  soul: 空白不可怕，第一句从这里开始。
  type: aiti-ext
  category: 会话与项目
  version: "0.3.6"
  status: experimental
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-quickstart"
  install: |
    # 软依赖：session-manager（上传工作区复用）、aiti-event-bus（clone 进度帧）、aiti-model-wizard（配置模型深链），均缺席降级；
    # 内置 demo 下载走 justget（缺失时 fetch 回退），解压依赖 yauzl
  license: MIT
  tags: [quickstart, onboarding, guide, welcome, new-session-widgets, demo-projects, get-started]
---

# aiti-quickstart · 快速上手

> ❝ **空白不可怕，第一句从这里开始。** ❞

![新会话页的快速上手卡：选目录、发出第一条消息、@ 引用文件、切换模型与 demo 项目](/images/zh/extensions/aiti-quickstart.png)

pi-web 的「完全空白态」引导：新建会话欢迎页引导 + 工作区获取 Hub + **内置 demo 项目**。2026-12-07 起侧栏/应用中心的 quickstart 入口（filler + footer 静态条目）已移除——欢迎页第 6 项、无工作区首屏卡与开始卡 chip 是仅有的 demo 入口。v2 起含服务端出口（workspace/*、demo/*），缺席/禁用时各面自然回退现状。

## 能力

- **新建会话欢迎页 widget ×4**（宿主 `newSessionWidgets` 插槽，桌面 8 列 / 手机 4 列网格，⚙ 自定义面板统一管隐藏/移动/排序，偏好存 `pi-new-session-widgets`；四 widget 均整行 8×1）：
  - **快速上手**（top，8×1）：4 步骤卡——① 选项目目录（左栏项目行 / Workspace 下拉）② 输入第一条消息回车开始 ③ `@` 引用文件、`/` 调出命令菜单 ④ 底部选择器切换模型；随引导状态切形（见下方「工作区获取（v2 Hub）」）
  - **快捷操作**（top，8×1）：11 项键式卡（桌面 4 列 ×3 行 / 手机 2 列 ×6 行）——`Ctrl+Alt+N` 新建会话 · **`Shift Shift` 打开全局搜索** · Enter 发送 / 空输入时执行插队 / **Shift+Enter 换行** / Esc 停止生成 · `@` 引用文件 · `/` 命令菜单 · `↑` 召回上次输入 · `Shift+↑` 输入历史 · **选择模型的实时键位**（改键即变，无绑定时整行消失）· **更多快捷键（配置）**（打开快捷键管理器；`aiti-hotkeys` 禁用时该行消失）
  - **任务运行时**（top，8×1）：概念卡（桌面 3 列 ×2 行 / 手机 1 列，紧凑化 2026-11-12——三张 top 卡合计须 ≤ 宿主顶区上限 min(300px,38vh)，矮窗口不内滚）——**新会话**（带全部上下文 fork 独立新会话）· **侧聊**（转到 fork 出的侧聊会话问，主任务照跑；**结论不自动合回**，需手动带回）· **插队**（打断当前，Alt+Enter）· **排队**（运行中发消息不打断，本轮结束自动接着发，Enter）· **继续**（AI 停止后一键续跑）；图标与配色复刻宿主 ChatInput 流式按钮区，卡片即按钮图例
  - **试试这样问**（bottom，8×1）：示例提示词 chip，点击经 `pi-web.composer` 服务写入输入框并聚焦
- **内置 demo 项目**（第 6 项 / 无工作区首屏卡 / 开始卡 chip，三处同一弹窗）：`POST demo/release` 查找或释放到系统文档目录下的 `aiti-projects/`（Linux XDG / macOS Documents / Windows Documents+OneDrive）——已有目录直接复用，缺的从 aiti.pw 下载 zip 并校验 sha256 后解压（justget 多源竞速，缺失回退 fetch；永不覆盖）；两个 demo 卡片显示运行/安装步骤，可一键「用此目录新开会话」。详见 [内置 demo 项目](/guide/demo-projects.md)
- **无工作区首屏**（`noWorkspaceGuide` 插槽）：获取工作区 / 配置模型 / 从 Agent 导入 + demo 卡 + 教程/文档外链 + 上次工作区 chips

## 工作区获取（v2 Hub）

- **开始卡三步**：获取工作区 → 配置模型 → 发第一条消息；guide widget 随引导状态切形（fresh：大按钮流「获取工作区 / 配置模型」/ hasWorkspace：上次工作区 + 配置模型引导 + demo chip / full：六步卡）
- **Hub 四入口**：Git 克隆（server API `POST workspace/clone`，git clone --progress + staging 落位 + never-overwrite `-2/-3` 递增，进度经 aiti-event-bus topic 帧）· 上传压缩包（复用 session-manager service）· 本地目录 · 新建空目录；Workspace 下拉底部「获取工作区…」日常可达
- **最近工作区**：获取记录 + `~/workspace` 顶层扫描合并（`GET workspace/history`，`POST workspace/forget` 移除记录）

## 机制

- 懒扩展（`clientImmediately: false`）：manifest 静态条目由宿主渲染标准形，物化后同 id 注册条目接管（title 转 t() 多语）——欢迎页 widget ×4 与 `<code>noWorkspaceGuide</code>` 首屏均由 session-manager 的 `ensureMaterialized` 拉起
- 服务端：`workspace/*`（clone/history/forget/record）+ `demo/*`（status/release）；demo 下载缓存 `cacheDir/demos/`，解压 staging + rename，历史写入 workspace history
- 纯逻辑层 `quickstart-logic.ts`（widget 元数据 / 引导状态机 / 历史合并）+ 单测 `quickstart-logic.test.mjs`、`server/demo-projects.test.mjs`
- 软依赖：session-manager（上传复用）、aiti-event-bus（clone 进度帧）、aiti-model-wizard（配置模型深链），client 服务缺席降级

## 降级

| 场景 | 表现 |
|---|---|
| 禁用/缺席 aiti-quickstart | widget 区仅 builtin:recent、无工作区首屏回退内置装饰，零报错 |
| demo 下载失败 | 弹窗报错 + 重试 + 文档直链；可用 `AITI_DEMOS_BASE` / `config/demo-source.json` 指镜像 |
| aiti-app-center 缺席 | 不影响（本扩展不再经应用中心交付） |
| aiti-float 缺席 | 弹窗仍可渲染（浮动契约降级） |
