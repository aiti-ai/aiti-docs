---
title: 运行时支持（Node / Bun）
icon: ⚡
description: aiti Web 支持在 Node.js 与 Bun 上运行——两种运行时的能力对照、在 Bun 上安装与启动的完整命令、已验证范围与已知差异
tags: [guide, runtime, bun, node]
---

# 运行时支持（Node / Bun）

aiti Web 是一个 Next.js 应用，默认跑在 **Node.js** 上；**Bun ≥ 1.4 同样是正式支持的运行时**，可以获得更快的启动、更低的内存占用，以及"一个二进制包跑起来"的安装体验。

| 运行时 | 状态 | 说明 |
|---|---|---|
| **Node.js ≥ 22.19** | 默认 | 发布产物、Docker 镜像、一键脚本都以它为准 |
| **Bun ≥ 1.4** | 正式支持 | 终端使用 Bun 内置 PTY（Linux/macOS 用 `openpty`，Windows 用 ConPTY） |

两种运行时跑的是**同一份代码**，不需要额外构建；差别只在进程里用的是哪个 JS 引擎。

## 在 Bun 上运行

```bash
# 1) 安装（Bun 能装 npm 包）
bun install -g --registry https://registry.npmjs.org @aiti-ai/pi-web

# 2) 放行生命周期脚本——Bun 默认拦截依赖的 install/postinstall
bun pm -g trust --all

# 3) 用 Bun 运行时启动
bun --bun "$(command -v pi-web)" start
```

::: tip 为什么要 `bun --bun`
`pi-web` 启动脚本的首行是 `#!/usr/bin/env node`，直接执行 `pi-web` 会用 **Node** 跑（安装方式无关紧要，Bun 装出来的包也一样）。加 `bun --bun` 才真正让应用跑在 Bun 运行时里；不加也能用，只是没拿到 Bun 的性能收益。
:::

不想全局安装的等价写法：

```bash
bunx --bun @aiti-ai/pi-web@latest
```

## 已验证范围

以下都在**含 Bun 原生 PTY 适配**的构建上、Bun 1.4.x 实测（数值为参考量级，随机器变化）：

| 能力 | 结果 |
|---|---|
| `next dev` 启动 | ⚠ 需加 `--webpack`：Turbopack 在 Bun 下会卡住页面请求（API 正常）。Ready 0.15–0.4 s，但首次访问要按需编译（秒级） |
| 生产构建 `next build` | ✓ 通过，页面与静态资源正常产出 |
| `next start`（生产模式） | ✓ 首页与 API 正常 |
| 内置扩展（服务端 + 客户端） | ✓ 全部加载，扩展面板可用 |
| 事件总线（SSE） | ✓ 正常推送 |
| 会话与 agent | ✓ 创建会话、流式回复正常 |
| **终端** | ✓ 走 Bun 原生 PTY：输入、输出、窗口尺寸（resize）、退出均正常 |
| 原生模块（N-API） | ✓ 构建链（SWC）与依赖可用 |
| 全局安装 | ✓ 安装成功；依赖的生命周期脚本需 `bun pm -g trust` 后才执行 |

## 开发服务器：建议仍用 Node

`next dev` 在 Bun 上只有 **webpack** 通路可用（Turbopack 会让页面请求一直挂着、不返回、也没有日志；API 路由不受影响）。
webpack 通路能跑，但按需编译明显更慢：生产构建下 Bun 反而更快，只有开发时的热编译是 Node + Turbopack 更划算。

```bash
node node_modules/next/dist/bin/next dev   # 日常开发（推荐）
bun --bun node_modules/next/dist/bin/next dev --webpack   # 想在 Bun 上开发时
```

生产/自托管没有这个限制：`next build --webpack` 与 `next start` 在 Bun 上都正常（见上面的「已验证范围」）。

## 已知差异

| 项 | 说明 |
|---|---|
| **终端与版本** | 两端都要够新：Bun < 1.4 没有原生 PTY（打开终端会**明确报错**，提示升级 Bun 或改用 Node）；应用侧也要是含 Bun PTY 适配的版本，更早的版本在 Bun 上终端只会显示「已退出」且没有任何输出——升级应用，或改用 Node 启动 |
| **测试套件** | 项目自带测试以 Node 运行；Bun 内置的 `node:test` 兼容层尚未覆盖全部 Node API，因此不建议把 `node --test` 换成 `bun test` |
| **依赖脚本被拦截** | Bun 默认不执行依赖的生命周期脚本：若某个原生依赖需要安装脚本，运行 `bun pm -g trust`（或安装时用 `--trust`）。Pi Web 自身没有安装脚本，终端准备在服务启动时完成 |
| **macOS 版本** | Bun 自身要求 macOS 13+；更老的系统请用 Node |
| **上游支持面** | Next.js 官方只支持 Node，跑在 Bun 上属社区路径；升级 Next 或 Bun 之后建议回归一次首页、扩展面板与终端 |

## 排障

启动日志第一行会写明当前运行时：

```
[pi-web] runtime: bun 1.4.4 (native PTY)
[pi-web] runtime: node 24.11.1
```

也可以直接问接口（无需登录页）：

```bash
curl -s http://127.0.0.1:30141/api/extensions/boot-status | head -c 200
# {"runtime":{"name":"bun","version":"1.4.4","nativePty":true},...}
```

| 症状 | 判断 |
|---|---|
| 终端一打开就"已退出"、没有任何输出 | 通常是 Bun < 1.4（无原生 PTY）；升级到 1.4+，或改用 Node 启动 |
| 终端窗口提示 native module 加载失败 | 用的是 Node 运行时但 `node-pty` 未准备好；按提示在安装目录执行 `npm rebuild node-pty --build-from-source` |
| 扩展没加载 / 依赖缺失 | 检查是否漏了 `bun pm -g trust`，以及 `boot-status` 里的依赖装包状态 |