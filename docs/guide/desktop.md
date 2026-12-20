---
title: 桌面版
icon: 🖥️
description: pi-web 桌面版：Tauri 薄壳 + Node 启动器 + 本机 pi-web 服务，三层结构、各平台安装、更新与卸载
tags: [guide, desktop]
---

# 桌面版

pi-web 桌面版把工作台放进一个原生窗口：双击图标即可打开，不需要先记端口、再开浏览器。

## 三层结构

```text
┌─ L1 窗口壳  aiti-desktop-widget（Tauri 2 / Rust）────────────┐
│  窗口、托盘、几何记忆、原生对话框、系统信息                    │
├─ L2 管理 JS  pi-web-desktop（Node）───────────────────────────┤
│  发现/起停本机服务、首次安装引导、单实例、更新暂存              │
├─ L3 后端  pi-web 服务（Next + 扩展）+ pi agent ───────────────┤
│  工作台本体，只监听 127.0.0.1，窗口和浏览器都是它的前端          │
└──────────────────────────────────────────────────────────────┘
```

| 层 | 组件 | 职责 |
|---|---|---|
| L1 窗口壳 | aiti-desktop-widget | 只做窗口：托盘、缩放、位置记忆、原生对话框 |
| L2 管理 JS | pi-web-desktop | 只做生命周期：发现实例、起停服务、安装、更新、单实例 |
| L3 后端 | pi-web + pi | 工作台与 Agent，独立更新 |

安装包只包含 L1 + L2；L3 来自本机已有的 pi-web 安装，或在首次启动时引导安装。

## 系统要求

| 平台 | 最低版本 | 说明 |
|---|---|---|
| Linux | Ubuntu 22.04 / 同等发行版 | 需要 `webkit2gtk-4.1`、`gtk3`、`libayatana-appindicator3` |
| macOS | 10.15（x64）/ 11.0（arm64） | 使用系统 WKWebView |
| Windows | Windows 10 | 使用 WebView2；Windows 7 不在 Tauri 2 的支持范围 |
| 运行时 | Node.js ≥ 18 | 启动器需要；窗口壳本身不需要 |

## 安装

::: tip 前置条件
只需要 Node.js ≥ 18。窗口壳不依赖 Node；缺少 Node 时它会先显示安装说明页，而不是打不开。
:::

:::: tabs#desktop-install

@tab Linux

x64 与 arm64 都有产物（deb：`amd64` / `arm64`，rpm：`x86_64` / `aarch64`，AppImage：`x64` / `arm64`），都在 [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) 的桌面版 tag 下：

```bash
sudo apt install ./pi-web-desktop_<版本>_amd64.deb        # Debian / Ubuntu
sudo dnf install ./pi-web-desktop-<版本>-1.x86_64.rpm     # Fedora / RHEL
chmod +x pi-web-desktop_<版本>_x64.AppImage && ./pi-web-desktop_<版本>_x64.AppImage
```

arm64 把文件名换成 `_arm64.deb` / `-1.aarch64.rpm` / `_arm64.AppImage`。

@tab Windows

下载 `pi-web-desktop-<版本>-x64-setup.exe` 或 `-arm64-setup.exe`，双击安装。装在当前用户目录，不需要管理员权限。

@tab macOS

下载 `pi-web-desktop-<版本>-x64.dmg` 或 `-arm64.dmg`（Apple Silicon），打开后把 `pi-web-desktop.app` 拖进 Applications。

![macOS dmg 安装窗口：把 pi-web-desktop 拖进 Applications 完成安装](/images/zh/guide/desktop-dmg.png)

未签名/未公证的构建首次打开会被 Gatekeeper 拦截：右键 → 打开，或执行
`xattr -d com.apple.quarantine /Applications/pi-web-desktop.app`。

@tab npm

```bash
npm install -g @aiti-ai/pi-web-desktop
```

@tab 便携包

`tar.gz` / `zip` 解压后直接运行壳：

```bash
usr/lib/pi-web-desktop/aiti-desktop-widget --app usr/lib/pi-web-desktop/app.json --close-to-tray
```

::::

## 第一次启动

1. 启动器在运行时发现本机已在运行的 pi-web 实例（不猜端口：扫描本机监听 + 身份探测）
2. 没有可用实例 → 用本机的 Bun 或 Node 拉起一个（默认端口 30141）；缺少 pi-web 时引导安装
3. 窗口打开后就是平常的 pi-web 页面；关窗可以退到托盘，再次启动会复用已有窗口


## 启动器控制台

主窗口是启动器：顶部是运行时与 pi-web 版本、设备名，下面分五块。

| 区 | 能做什么 |
|---|---|
| 服务 | 本机 pi-web 的运行状态、端口、PID；启动 / 停止 / 重启 / 打开；日志尾部（刷新、复制） |
| 实例 | 本地与远程实例的增删改、进入、停止；自动发现正在运行的实例 |
| 更新 | 启动器 / 窗口壳 / pi-web 的版本对照；检查、下载并校验（sha256）、应用；stable / next 通道 |
| Doctor | 一键检查运行时、pi-web、端口、状态目录、app.json、桌面版本、网络、开机自启；每项带修复入口，可复制报告 |
| 设置 | 运行时偏好、默认端口、开机自启、更新通道、语言、设备名 |

- 缺少 Node/Bun 时，Doctor 的运行时项变成安装引导：能自动下载的自动装，需要提权的只给命令。
- 开机自启只启动本机服务，不打开窗口。
- 设备名会显示成 `desktop@主机名`（前缀可改），出现在设备互连的设备列表里。
- 安装、更新这类长任务在顶部显示进度、日志与「取消」。

## 托盘

右键托盘图标：显示 / 隐藏、启动器、启动服务 / 停止服务 / 重启服务、检查更新、退出。
文案跟随系统语言（`app.json` 提供中英文字典）。

从桌面菜单启动时，关闭窗口只是隐藏到托盘，服务继续运行；托盘「退出」才是真正结束。
服务项由启动器执行，窗口壳不直接杀进程。

## 更新

桌面端和 pi-web 服务**独立更新**，互不绑定版本：

- pi-web 本体：用 [更新](/guide/update.md) 里的方式
- 桌面端：更新中心 →「桌面端」段，可以暂存更新包；应用方式随安装形态不同（见下）

| 安装形态 | 更新方式 |
|---|---|
| npm / bun 全局 | 启动器直接调用包管理器升级 |
| deb / rpm / AppImage / NSIS / dmg | 暂存后给出对应安装命令，退出应用再替换 |

命令行：

```bash
pi-web-desktop --update-check    # 版本对照（JSON）
pi-web-desktop --update-stage    # 下载并校验 sha256
pi-web-desktop --update-status   # 查看已暂存
pi-web-desktop --update-apply    # 应用（能自动的自动，其余给出命令）
```

不轮询、不后台检查、不自动重启。

## 卸载

| 格式 | 卸载 |
|---|---|
| deb | `sudo apt remove pi-web-desktop` |
| rpm | `sudo dnf remove pi-web-desktop` |
| AppImage | 删除 `.AppImage` 文件 |
| tar.gz / zip | 删除解压目录 |
| Windows | 设置 → 应用 → pi-web-desktop，或安装目录下的 `uninstall.exe` |
| macOS | 删除 `/Applications/pi-web-desktop.app` |
| npm | `npm uninstall -g @aiti-ai/pi-web-desktop` |
| bun | `bun remove -g @aiti-ai/pi-web-desktop` |

会话与配置不在安装目录里，卸载安装包不会删除它们。

## 设计理念

- **薄**：窗口壳用系统 WebView（Tauri），不打包 Electron/Chromium，安装包只有几 MB
- **最小化**：用户机器上必然有 Node/Bun 和浏览器，所以不捆绑运行时；缺的时候引导，而不是让安装包膨胀
- **分离**：pi-web 服务和桌面端是两个可独立更新的东西，桌面端永远不锁定 pi-web 的版本
- **显式**：不轮询、不静默提权、固定动词、先暂存再应用

## 常见问题

- **打开是一个说明页**：本机没有 Node.js。装好 Node ≥ 18 后重新打开。
- **托盘图标不见了**：Linux 需要 `libayatana-appindicator3`，或者托盘被桌面环境隐藏了。
- **想连远程 pi-web**：`pi-web-desktop --url https://your-host/`（非本机地址自动进入远程模式，能力受限）。
- **日志在哪**：`<state>/logs/`。Linux 是 `~/.local/state/pi-web-desktop`，macOS 是 `~/Library/Application Support/pi-web-desktop`，Windows 是 `%LOCALAPPDATA%\pi-web-desktop`。
- **更新下载失败（sha256 不匹配）**：发布清单与 GitHub 上的资产不一致（资产被重传过）。重新检查更新；仍失败就到 [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) 手动安装。
- **端口被占用**：Doctor 的「服务端口」会指出占用者；换默认端口或停掉那个进程。
- **想要更详细的报告**：Doctor →「复制报告」，生成脱敏的 Markdown。

