---
title: aiti-updater（升级面板）
icon: ⚙️
ext:
  id: aiti-updater
  name: 升级面板
  nameEn: "Updater"
  description: pi-web 宿主升级面板——版本状态、两段式升级（先下载/构建，再短停机切换）与服务管理；停机窗口由独立升级助手页面承载，面板只留三件事
  descriptionEn: "The pi-web host upgrade panel — version state, two-phase upgrades (prefetch/build while serving, then a short stop window) and service management; the stop window belongs to the standalone assistant"
  iconUrl: "/ext-icons/aiti-updater.svg"
  soul: 升级该像换轮胎，车一直开着。
  soulEn: "An upgrade should be a tire change, not a pit stop."
  type: aiti-ext
  category: 系统与管理
  version: "0.1.13"
  status: beta
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-updater"
  license: MIT
  tags: [upgrade, updater, version, service, systemd, prefetch]
---

# 升级面板（aiti-updater）

> ❝ **升级该像换轮胎，车一直开着。** ❞

![升级助手 功能面板（真实界面）](/images/zh/extensions/aiti-updater.png)


pi-web 的宿主升级面板，经 service-tunnels（`st` CLI / daemon）执行——版本状态、两段式升级、服务管理。刻意只做三件事：看版本、再检查、一个升级动作；进度与观察留在助手窗口自己的状态页，面板里绝不画假的步骤条。

## 两段式升级

| 阶段 | 做什么 | 停机 |
|---|---|---|
| A · 预取 | `POST /prefetch`：下载 / 构建新产物到暂存目录，进度写 `~/.svc-assistant/prefetch.json`，面板经 `/prefetch/events`（SSE，事件驱动）跟随，可按精确 pid 取消 | 无 |
| B · 安装 | 启动助手窗口 → 在 ARMED 页确认 → 编排器停服、提交暂存产物、验证端口并重启 | 亚秒级 |

暂存就绪后按钮变为「② 安装并重启（vX）」。启动幂等：已有语义相同的助手在跑时直接复用。启动管线优先系统级临时单元（`sudo -n systemd-run`，远程会话安全），降级用户管理器，最后兜底普通分离进程；候选地址由浏览器侧二次探测，只给出「已验证可达」的可点击列表。

## 服务管理

- **运行形态**：以进程 cgroup 为唯一事实——持久单元 = 服务；临时/会话单元或无单元 = 手动。
- **注册服务**：从当前进程生成一次性 register-service 配置（launch / env 白名单采样），走同一管线启动。
- **注册预检**：端口占用四方检测（free / self-managed / conflict / bare）。
- **服务动词**：install / uninstall / start / stop / restart / status / logs / enable / disable；env 编辑走 `service.action updateenv`。

## 配置

`<configDir>/updater-settings.json`（设置文件 > env > 探测默认值）：

| 字段 | 含义 |
|---|---|
| `stCli` | service-tunnels CLI 入口（默认 `~/workspace/service-tunnels/dist/cli.js`） |
| `upgradeConfig` | launch.json 形态的升级/服务配置 |
| `npmCheck` | npm 版本比较的 `{ pkgDir, pkgName, registry? }` |
| `upgradeGitDir` | git 形态版本比较的仓库目录 |
| `piWebPort` | 面板展示的端口 |
| `pkgDir` | 两段式更新作用的运行安装 |

dev 实例（`PI_WEB_DEV_DIST=1`）读 `updater-settings.dev.json`——dev 与 prod 共享数据根时，单文件会让两个实例作用到对方的服务上。

## 面板之外

- 接管内建 **Update** 按钮（沙箱/旧宿主走 DOM 层；原生分支消费 `aiti-updater.launch` 客户端服务）。
- 助手完成升级后转发宿主 toast，提示刷新。
- 备份通道：pi-web 自升级停机窗口期间，独立的 `st` 升级页（tunnel + `?tk=`）接管观察与恢复。
