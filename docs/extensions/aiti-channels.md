---
title: IM 渠道（aiti-channels）
icon: 📮
ext:
  id: aiti-channels
  name: IM 渠道
  nameEn: "IM Channels"
  description: IM 渠道接入 + cc-connect 大前端外壳 —— 托管 cc-connect 进程、五大分区面板（总览/项目/对话/自动化/系统）、机器人向导（类型选择 + 平台前置 + Model/Backend 选择）、对话工作台实时流、显示设置热生效、移动端远程控制
  descriptionEn: "IM channel integration + a full frontend shell for cc-connect — hosts the cc-connect process, a six-tab management panel, a five-step bot wizard, live chat, and mobile remote control"
  iconUrl: "/ext-icons/aiti-channels.svg"
  soulEn: "AI shouldn't be locked inside a web page — DingTalk/Feishu/WeChat are all its windows."
  soul: AI 不该被锁在网页里——钉钉/飞书/微信都是它的窗口。
  type: aiti-ext
  category: IM 渠道
  version: "0.1.27"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-channels"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-channels/ 后 reload
  license: MIT
  tags: [im, dingtalk, feishu, wechat, cc-connect, channel]
---

# aiti-channels

> ❝ **AI 不该被锁在网页里——钉钉/飞书/微信都是它的窗口。** ❞

![IM 渠道 功能面板（真实界面）](/images/zh/extensions/aiti-channels.png)


IM 渠道接入扩展：托管 cc-connect 进程，给 cc-connect 一个大前端外壳。平台 schema 覆盖 14 类：dingtalk / feishu / wechat / telegram / discord / slack / line / qq / qqbot / wecom / matrix / webex / yuanbao / googlechat。

## 面板（五大分区）

顶栏一条状态横幅（运行态 / pid / mgmt·bridge 端点信息），实例操作收进**单一 ⋯ 菜单**（启动/停止/重启/安装/更新/Reload——二进制重命名带确认）；待重启行显示服务端运行时差异与徽标；「原版管理台」不再占导航位，保留深链（诊断菜单 ↗）。

- **总览**：一行状态横幅 + 4 统计卡（项目 / 已连平台 / 机器人会话 / 消息日志）+ Quick links（每个目的地只落一个入口）+ 状态驱动下一步（1/5 安装实例 → … → 全就绪）
- **项目**：机器人列表（= cc-connect 项目，1:1）+ 单一 **+ 新建**入口（类型选择：Bot（带平台向导）或纯项目；**平台选择提到向导最前**）+ **向导**（平台→凭据→生效→验证，全程不换 tab；生效动作按创建路径自动判定 reload 或 restart；平台已预选且工作区可用时直开凭据步）+ **Model/Backend 选择**（piweb: pi-web 模型清单 + 会话后端切换；CLI agents: 文本输入 agent options.model）+ 行按钮直达 Manage（行内项目设置：心跳/工作区/模型/显示设置）+ 生命周期操作后事件驱动刷新；仅配置/未加载项目可删除（直改 config 兜底，不再裸 404）
- **对话**：**工作台为主视图**（bridge WebSocket 实时流 + 出站发送/删除）；活跃会话 / 广播 / 消息日志收进第二个 tab（不再三层堆叠）；relay chip 在 SSE 通道打开后补查一次（挂载竞态不再误显「未连接」）
- **自动化**：定时任务（cron）/ Providers（37 预设 + 项目级激活）/ Skills（已装矩阵 + 预设市场，统一搜索）
- **系统**：**Instance / Config 两组**——Instance：安装/更新（justget 双源）、进程托管（systemd transient unit + 外部进程接管）、实例日志（journald 或文件尾）；Config：原始 config.toml 编辑器（读取 + 保存，服务端先备份）、配置批量生成（**并入当前配置**而非盲替换、覆盖需显式确认对话框、生成失败/拒绝覆盖不再串联启动）
- **深链**：手机接入（remote，从总览卡片进入）、原版管理台（original，cc-connect 原生管理台内嵌；URL 自动推导：页面 host 子域置换 `cc.` 前缀，或显式 adminOrigin 配置）

## 显示设置（IM 输出颗粒度 v2）

quiet / compact / full 三档 + 工具消息 / 思考消息开关——bootstrap 写默认、config 实时读取、display-save 保存；保存后经实例 management API `/api/v1/reload` **热生效（无需重启）**（实例未运行时默认自动拉起，容错可关）。Bot Channels 卡（service-tunnels）内嵌同款高级选项 + 全局 display-save。

## 接入

- **机器人向导**：唯一创建主线（单一 + 新建入口：Bot（带平台向导）或纯项目）。平台选择前置；扫码直建（微信/飞书/Lark，走 cc-connect 官方 device flow，凭证不代保存）或 token 表单（schema 动态渲染；仅微信是扫码，QQ 等平台按官方 config.example 走表单字段）；新建/生效/验证一气呵成
- **渠道健康**：平台连接状态、白名单 allow_from、心跳，经 management API 实时读取
- **手机卡联动（service-tunnels）**：手机访问卡右栏读取本扩展的 `/bots` + `/bot-meta`，列出已绑定机器人与全部平台 chip；点 chip 经 `aiti-channels.ui` 服务直接打开本面板的机器人 tab 并预选该平台（懒扩展会先物化再跳）。本扩展没装或实例未运行 → 该列整栏隐藏，卡片退回单列

## agent 后端（ACP）

- **pi-web 常驻 ACP server**，每实例独立端点：POSIX = Unix socket；**Windows = TCP（127.0.0.1，端口按实例派生 29000-29999）与命名管并存**——Windows 上 cc-connect piweb agent 以 `tcp://` 直拨，原生链零子进程
- cc-connect 侧连接器兜底（几 KB，stdio ⇄ 端点转发）保留；POSIX 原生链走 unix socket 直拨
- 反向人闸：session/request_permission → IM 弹批准卡
- 移动端远程：扫码深链携带当前会话（`?session=<id>`），手机登录后直接接管当前对话

## 托管与运维

- **进程托管**：Linux systemd transient unit（cgroup 树杀）；Windows CIM/taskkill；外部进程（手工 unit/nohup）可一键接管到面板托管
- **出站 API**：management API 通道（文本 `projects/{name}/send`），附件走 socket/TCP；`aiti-im-list` / `aiti-im-send` agent 工具同通道（默认关，extman `agentTools.enabled` 开）
- **配置生成**：表单批量生成 config.toml（**并入当前配置**而非整份盲替换——legacy 平铺键不再用空串冲掉已填字段；写前备份 + 覆盖需显式确认 + token 不轮换）；系统 tab 内置原始 config.toml 编辑器（保存前服务端备份）；日常加机器人走向导
- **多实例**：每实例独立 config/dataDir/端点；default 实例保护不可删
