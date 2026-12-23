---
title: 安装
icon: download
description: 安装 aiti Web（@aiti-ai/pi-web）——npm、一键脚本（macOS/Linux）、PowerShell（Windows）、Docker，以及源码运行（开发者）
tags: [guide, install]
---

# 安装

aiti Web（npm 包名 **`@aiti-ai/pi-web`**）是自托管的 AI 开发工作台：一条命令启动，浏览器即用，自带 63+ 内置扩展，无需逐个安装。

## 版本通道（stable / next）

发布分两步走：新版本发布后先进入 **next** 通道接受实测，验证通过才晋升（promote）为 **stable**——`@latest` / 官网下载始终指向已验证的 stable 版，不会把未实测的构建推给你。

| 通道 | 含义 | 安装 |
|---|---|---|
| **stable**（默认） | 已实测验证的发布版 | `npm install -g @aiti-ai/pi-web@latest`（默认行为，无需任何参数） |
| **next** | 已发布、待实测的尝鲜版 | `npm install -g @aiti-ai/pi-web@next` |

一键安装脚本同理：默认装 stable；`--channel next` 或 `AITI_CHANNEL=next` 装尝鲜版；`--ref vX.Y.Z` 锁定指定版本不变。当前各通道指向哪个版本见 [aiti.pw/releases.json](https://aiti.pw/releases.json)（`channels.stable` / `channels.next`）。

## 安装（选一种）

:::: tabs#install

@tab npm

需要 Node.js ≥ 22.19（`node --version` 检查）：

```bash
npm install -g @aiti-ai/pi-web@latest
```

默认使用本机 npm 配置的源（`npm config get registry` 查看）。需要临时换源时，在命令末尾追加 `--registry <源地址>`：

```bash
# npm 官方源——源配置异常时显式指定，排查问题最稳
npm install -g @aiti-ai/pi-web@latest --registry https://registry.npmjs.org

# 国内镜像站（按自测速度选一个，以下均为完整 npm 镜像）
npm install -g @aiti-ai/pi-web@latest --registry https://registry.npmmirror.com
npm install -g @aiti-ai/pi-web@latest --registry https://mirrors.huaweicloud.com/repository/npm/
npm install -g @aiti-ai/pi-web@latest --registry https://mirrors.cloud.tencent.com/npm/
```

`--registry` 只对本次命令生效，不改动全局 `.npmrc`；要长期生效用 `npm config set registry <地址>`。镜像站同步官方发布通常有几分钟到数十分钟延迟，刚发布的版本可能还没同步，取不到时请改用官方源。

安装后启动：

```bash
pi-web          # 启动服务并打开浏览器（默认 http://127.0.0.1:30141）
```

不想全局安装？`npx @aiti-ai/pi-web@latest` 直接跑（不落盘、每次拉最新，`--registry` 同理可加）。

@tab Bun

[Bun](https://bun.sh/) ≥ 1.4 可以当运行时（同一份代码，启动更快、内存更省、API 吞吐约 2 倍）：

```bash
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web
bun pm -g trust --all                              # Bun 默认拦截依赖的安装脚本，必须放行
bun --bun "$(command -v pi-web)"                   # 启动（--bun 才是真的跑在 Bun 上）
```

`--bun` 不能省：`pi-web` 启动器首行是 node shebang，直接执行会跑回 Node。功能差异（终端走 Bun 原生 PTY、旧版 Bun 会明确报错等）与"开发建议仍用 Node"的原因见 [运行时支持](/guide/runtime.md)。

@tab macOS / Linux

```bash
curl -fsSL https://aiti.pw/install.sh | sh
```

**不需要 npm**：脚本从 [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) 下载预构建产物（含全部依赖）→ 安装到 `~/.aiti/aiti-web-<版本>` → 在 `~/.local/bin` 创建 `pi-web` 启动器。默认优先下载体积更小的 `.tar.xz`（约 58MB，解压后约 430MB；老版本自动回退 `.tar.gz`），下载经 sha256 校验；安装到用户目录，不 sudo、不碰系统文件，[脚本源码](https://aiti.pw/install.sh)可先审再跑。

固定版本：

```bash
curl -fsSL https://aiti.pw/install.sh | sh -s -- --ref v0.24.1-aiti.1
```

环境变量覆盖：`AITI_RELEASE_REPO`（镜像仓）、`AITI_INSTALL_DIR`、`AITI_BIN_DIR`：

```bash
curl -fsSL https://aiti.pw/install.sh | AITI_INSTALL_DIR=~/apps/aiti sh
```

@tab Docker

镜像发布在 Docker Hub（随 GitHub Releases 同版本发布），并逐 tag 同步一份到阿里云 ACR（国内加速，已公开）；另有 GHCR 源 [`ghcr.io/aiti-ai/aiti-ai`](https://github.com/aiti-ai/aiti-ai/pkgs/container/aiti-ai)（与 Docker Hub 同版本同内容，core/full 双变体，tag 完全一致）：

```bash
docker run -d --name aiti --init -p 30142:30142 \
  -v aiti_data:/opt/aiti/data -v aiti_agent:/opt/aiti/agent \
  -v ~/workspace:/workspace \
  aitiai/pi-web:core
# 浏览器开 http://localhost:30142（工作目录 /workspace，数据独立于 ~/.pi）
```

- `core`（约 2.1GB）：fork pi-web + 全部扩展 + node/git + justget 工具市场；
- `full`（约 7.8GB）：加 GUI/语音（funasr）/Chrome/隧道等全功能（需 ≥8GB 内存）；
- 版本 tag：`aitiai/pi-web:v<版本>-{core,full}`，滚动 `core`/`full`/`latest`；
- GHCR 源：`ghcr.io/aiti-ai/aiti-ai`——与 Docker Hub 同版本同内容（core/full 双变体），tag 完全一致（如 `v0.24.1-aiti.1-core` / `core` / `latest`）；
- ⚠ 卷只挂 `/opt/aiti` 子路径，勿挂整个 `/opt/aiti` 根（挂根会让镜像升级后扩展永不更新）；
- 三个镜像渠道（Docker Hub / ACR / GHCR）当前均为 linux/amd64 单架构；ARM 主机加 `--platform linux/amd64` 模拟运行（性能有折损）；
- 国内拉取慢？镜像名换 `registry.cn-hangzhou.aliyuncs.com/aiti-ai/pi-web:core`（阿里云 ACR，tag 与 Docker Hub 一致）；
- 完整指南（端口/环境变量/反向代理/升级运维/compose）见 [Docker 部署](./docker.md)；compose 一键与手册见仓库 [`docker/`](https://github.com/aiti-ai/aiti-ai/tree/main/docker)。

@tab Windows

```powershell
irm https://aiti.pw/install.ps1 | iex
```

需要 PowerShell 5.1+（Windows 10/11 自带）。等价写法 `iwr -useb https://aiti.pw/install.ps1 | iex`。**不需要 npm**：脚本从 [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) 下载预构建 `.tar.xz`（约 58MB；Windows 10 1803+ 自带 `tar`，无需 7-Zip）→ 安装到 `%LOCALAPPDATA%\aiti\aiti-web-<版本>` → 写入 `pi-web.cmd` 启动器，下载经 sha256 校验（无 `tar` 的旧系统自动回退 `.zip`），[脚本源码](https://aiti.pw/install.ps1)。

固定版本与环境变量覆盖：

```powershell
$env:AITI_RELEASE_TAG = "v0.24.1-aiti.1"; irm https://aiti.pw/install.ps1 | iex
```

`AITI_RELEASE_REPO`（镜像仓）、`AITI_INSTALL_DIR` 同理可覆盖。

国内网络加速：脚本默认先走 GitHub Releases，失败自动回退 Gitee 镜像仓（[aiti-ai/aiti-ai](https://gitee.com/aiti-ai/aiti-ai/releases)，资产与校验和一致；超出 Gitee 单文件 100 MB 上限的归档以 `.part-N` 分片 + `.split` 清单发布，脚本自动拼接）。可用 `AITI_MIRROR=gitee`（或 `github`）强制指定源、`AITI_GITEE_REPO` 覆盖镜像仓。

@tab 源码运行

适合开发者：克隆仓库后一条命令跑起来，扩展原位加载、改完即生效（不需要部署）。

```bash
git clone https://github.com/aiti-ai/aiti-ai.git
# 或：git clone https://gitee.com/aiti-ai/aiti-ai.git  (Gitee 镜像)
cd aiti-ai
npm run local            # 开发模式（http://127.0.0.1:30141）
npm run local -- --prod  # 编译运行（next build + next start）
```

编译/运行也可以交给 Bun（产物与运行时无关，实测直接用现有 `.next` 起 Bun 也正常）：

```bash
bun --bun node_modules/next/dist/bin/next build --webpack   # 比 Node 构建快约 20%
bun --bun node_modules/next/dist/bin/next start
```

开发服务器建议仍用 Node：Bun 下 `next dev` 只有 `--webpack` 可用，按需编译明显更慢（详见[运行时支持](/guide/runtime.md)）。

详见 [本地开发与一键启动](/guide/local-dev.md)。

::::

## 系统要求

| 项 | 要求 |
|---|---|
| 操作系统 | macOS / Linux / Windows |
| Node.js（默认运行时） | ≥ 22.19.0（`node --version`） |
| Bun（可选运行时） | ≥ 1.4（`bun --version`）；安装与启动见上方 Bun 标签，对比见[运行时支持](/guide/runtime.md) |
| 会话引擎 | 随包内置，开箱即用（默认本地引擎经 SDK 进程内运行，无需单独安装）。终端 TUI 用 `pi-web pi`（跑的就是随包这份 pi，与 Web 同一版本，见[本地 TUI](#本地-tui-pi-web-pi)）；Web 的 attach / spawn 后端也都用这份内置 pi，**不需要**另装全局 pi。[pi coding agent](https://github.com/earendil-works/pi) CLI 只在你想给别的脚本/工具一个独立的 `pi` 命令时才装（`npm install -g @earendil-works/pi-coding-agent`） |
| 模型 | 首启后在 **Models** 面板登录或填 API key |

### 安装运行时（Node.js / Bun）

还没有 Node.js 或 Bun 时按平台装一个（装好即满足上方要求，无需重启电脑）：

| 平台 | Node.js（默认推荐） | Bun（可选，更快） |
|---|---|---|
| macOS | `brew install node` | `brew install bun` |
| Linux (Debian/Ubuntu) | `sudo apt install nodejs npm` | `curl -fsSL https://bun.sh/install \| bash` |
| Windows | `winget install OpenJS.NodeJS.LTS` | `winget install Oven-sh.Bun` |

官网与其它安装方式：[nodejs.org](https://nodejs.org) · [bun.sh](https://bun.sh)。桌面版（pi-web-desktop）在缺少运行时时也会弹出同样的安装指引。

## 启动

```bash
pi-web
```

CLI 在服务就绪后自动打开浏览器；未打开则访问 [http://127.0.0.1:30141](http://127.0.0.1:30141)。默认只监听 `127.0.0.1`，监听其它地址请用 `pi-web start -H <host>` 并自行保证传输安全（HTTPS / 可信内网）。

![首启配置：添加模型的提供商搜索](/images/zh/guide/install-first-run.png)

## 内置 pi 插件（自动预配）

aiti Web 启动时自动把**第一方 pi 插件**预配进你的 pi 设置（经官方包管理器安装，TUI / Web / CLI 会话共用）：

| 插件 | 作用 |
|---|---|
| `@aiti-ai/pi-models-combo` | 模型列表治理 + 多 key 轮转防 429 + 模型聚合 |
| `@aiti-ai/pi-secret-mask` | **AI 脱敏**——贴进 prompt 的 token / 密钥发送模型前自动替换占位符，工具执行时自动还原（**随手贴，不泄密** · *Paste-safe by default.*） |
| `@aiti-ai/pi-git-trace` | AI 变更带外追踪与回滚 |
| `@aiti-ai/pi-web-bridge` | pi-web 桥接 |

细节：声明先行（安装失败时声明保留，pi 自身启动对账自动重试，离线自愈）；维护者机器手工管理本地副本、不经此流程；`AITI_SKIP_PI_PLUGINS=1` 可整体跳过。

<a id="pi-runtime"></a>

## Pi 运行时（随包内置）

Web、TUI（`pi-web pi`）与 attach / spawn 后端跑的都是随 aiti Web 打包的同一份 pi 运行时，**不单独安装，也不能单独升级**：版本由 aiti Web 的构建决定。

- 想升级 pi 运行时 → **升级 aiti Web**（见[更新](./update.md)），新版本会带上它支持的 pi。
- 更新中心「Pi runtime」一行标 `bundled`、并提示上游版本更新时，含义是「上游 pi 比你当前构建支持的更新」——升级 aiti Web 即可，不要在机器上另装一个全局 pi。
- 若同一行显示的是系统 / 镜像安装（`path`）或你通过 `PI_WEB_PI_CLI` 指定的 pi（`env`），那份 pi 不由 aiti Web 管理，就地升级对应安装即可。
- 只有想给别的脚本 / 工具一个独立的 `pi` 命令时，才需要全局安装 pi CLI（`npm install -g @earendil-works/pi-coding-agent`）。

## 本地 TUI（`pi-web pi`）

想在终端里跑 pi TUI 时，用随包内置的这份，而不是系统里另装的那份：

```bash
pi-web pi                    # 在当前目录打开 TUI
pi-web pi -c                 # 接续上次会话（参数原样传给 pi）
pi-web pi --model opus "解释一下这个仓库"
```

- **版本一致**：跑的是 pi-web 依赖里那个 pi（与 Web 进程内会话同一个 SDK 版本），机器上装过旧 `pi` 也不会行为分叉——引擎、pi 插件、会话格式都与 Web 端对齐。
- **参数透传**：`pi-web pi` 之后的所有参数（包括 `--help`、`pi install …` 这类子命令）都原样交给 pi。
- **自动上桥（`/web`）**：启动时注入 `PI_WEB_BRIDGE_AUTO=1`（等价于在 TUI 里执行 `/web --attach --no-spawn --no-open`），并自动把**正在运行的 pi-web** 作为 `PI_WEB_BRIDGE_BASE` 交给桥接插件（运行记录里版本与本安装相同的那一个；只有一个实例时直接用它）——会话会登记进桥接表，Web 侧文件列表点开即接管，终端与浏览器同时可用。`PI_WEB_BRIDGE_AUTO=0` 关闭自动上桥；`PI_WEB_BRIDGE_BASE` / `PI_WEB_BRIDGE_PORT` 指定实例；**只要预置了其中任一变量就完全不覆盖**。`@aiti-ai/pi-web-bridge` 不在 pi 设置里时这条静默跳过（照常是普通 TUI）。
- **覆盖**：`PI_WEB_PI_CLI=/path/to/pi` 指定其它 pi 可执行文件；安装里没有内置 pi 时退回 PATH 上的 `pi` 并打印提示。
- **环境隔离**：启动时剥掉 `PI_WEB_*` 宿主标记变量（`PI_WEB_BRIDGE_*` 属于用户命名空间，保留），TUI 不会被误判成「Web 进程内 agent」。

## 常用命令

| 命令 | 作用 |
|---|---|
| `pi-web` | 启动服务（`--help` 看全部选项） |
| `pi-web pi [args…]` | 用随包内置的 pi 打开终端 TUI（参数原样传给 pi） |
| `pi-web ext …` | 管理扩展：list/install/update/启停/reload（见 [aiti-extman](/extensions/aiti-extman.html)，`pi-web ext --help`） |
| `pi-web <namespace> …` | 运行已安装扩展声明的命令（`pi-web --help` 列出当前可用的命名空间） |
| `pi-web status` | 列出运行中的服务 |
| `pi-web stop [--port N]` | 停止服务 |
| `pi-web open [--port N]` | 在浏览器打开运行中的服务 |
| `pi-web update [--check]` | 更新全局安装 |

更新步骤详见[更新](./update.md)。卸载：`npm uninstall -g @aiti-ai/pi-web`。

## 隔离环境运行（试跑 / 多实例并存）

不想让试跑的实例动到日常数据时，换个数据目录（推荐）或 home 再启动即可。完整变量清单与「漏设会漏到哪」对照见[环境变量：目录与路径](./env-vars.md)。默认落盘位置：

| 位置 | 内容 |
| --- | --- |
| `~/.pi/web` | 部署扩展层与宿主/扩展数据（`extensions/`、`data/`） |
| `~/.pi/agent` | pi agent 数据：会话历史、凭据、settings |
| `%LOCALAPPDATA%\aiti` | Windows 一键脚本安装的版本目录 |

**只隔离 pi 数据目录（推荐）**：只影响这一条命令启动的 pi-web——npm、git 和你同时使用的其它命令行 agent 都照常用真实 home。

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
$env:PI_WEB_DATA_DIR="D:\tmp\pi-web-data"
npx -y @aiti-ai/pi-web --port 12345
```

```bat
set "PI_CODING_AGENT_DIR=D:\tmp\pi-agent"
set "PI_WEB_DATA_DIR=D:\tmp\pi-web-data"
npx -y @aiti-ai/pi-web --port 12345
```

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent PI_WEB_DATA_DIR=/tmp/pi-web-data \
  npx -y @aiti-ai/pi-web --port 12345
```

::: warning ⚠️ 仅限临时测试，不建议长期使用
**全 home 隔离改的是当前终端会话的环境变量**：此后在这个终端里启动的其它命令行 agent（pi、claude、codex、opencode …）也会以新 home 运行，读不到原 home 的 settings、凭据与会话历史——看起来像「配置全丢了」。数据仍在原 home，但隔离期间产生的登录与改动也不会写回原 home。

Windows 的 `set` / `$env:` 是会话级，用完关掉该终端即恢复，别写进启动脚本或快捷方式长期生效；Linux / macOS 的 `HOME=... <cmd>` 前缀形式只影响这一条命令，无此问题。要连宿主/扩展数据一起隔离，优先加 `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR`，而不是换 home。
:::

**全 home 隔离（最后手段）**：路径解析都走 `os.homedir()`，而 **Windows 上 Node 的 `os.homedir()` 优先读 `USERPROFILE`（不是 `HOME`）**——只设 `HOME` 往往不生效，两个都设最稳妥。目录需先创建：

```bat
mkdir D:\tmp\pi-home
set "HOME=D:\tmp\pi-home"
set "USERPROFILE=D:\tmp\pi-home"
npx -y @aiti-ai/pi-web --port 12345
```

```powershell
New-Item -ItemType Directory -Force D:\tmp\pi-home | Out-Null
$env:HOME="D:\tmp\pi-home"; $env:USERPROFILE="D:\tmp\pi-home"
npx -y @aiti-ai/pi-web --port 12345
```

```bash
mkdir -p /tmp/pi-home
HOME=/tmp/pi-home npx -y @aiti-ai/pi-web --port 12345
```

`PI_CODING_AGENT_DIR` 隔离 pi agent 目录（会话/凭据/settings，默认 `~/.pi/agent`）；`PI_WEB_DATA_DIR` 隔离宿主与扩展数据（默认 `~/.pi/web/data`）；`PI_WEB_EXTENSIONS_DIR` 可再隔离部署扩展层（默认 `~/.pi/web/extensions`）。

`npx -y @aiti-ai/pi-web --port 12345` 免全局安装直接跑（首次会下载包，也可写 `@next` 试新版本）；已装过全局则直接 `pi-web --port 12345`。示例用 `12345` 是为了与常驻实例（默认 30141）并存——同一份数据目录仍建议只跑一个实例。

注意：`USERPROFILE` 被改后，npm、git 与其它命令行工具都会去 `D:\tmp\pi-home` 读用户配置——这正是全 home 隔离会连带影响其它 agent 的原因。

## 一键安装脚本

| 脚本 | 直链 |
|---|---|
| install.sh | https://aiti.pw/install.sh |
| install.ps1 | https://aiti.pw/install.ps1 |

产物由 [release 工作流](https://github.com/aiti-ai/aiti-ai/blob/main/.github/workflows/release.yml)在推 `v*` tag 时自动构建：4 平台（linux-x64 / darwin-x64 / darwin-arm64 / win-x64）各自打包「npm 包内容 + 生产依赖闭包」，每平台产 sha256，install 脚本按系统/架构自动选择并校验。

升级：见[更新](./update.md)（一键脚本渠道可重跑安装器，先 `pi-web stop`）。

## 下一步

- [桌面版](/guide/desktop.md) —— 原生窗口 + 本机服务，三层结构与各平台安装、更新、卸载
- [更新](/guide/update.md) —— 版本号方案与各安装形态的更新步骤
- [aiti-agent · 产品总览](/products/aiti-agent.md) —— 能力全景与定位
- [项目起源](/guide/origin.md) —— pi-web → aiti 的来龙去脉
- [快速开始（aiti-agent 工作台）](/guide/quick-start.md) —— 装好后的第一步上手
- [devtools 快速开始](/devtools/quick-start.md) —— 如果你想要的是「AI 操作页面」调试工具链
