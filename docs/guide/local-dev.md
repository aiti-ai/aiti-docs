---
title: 本地开发与一键启动
icon: 🛠️
description: 克隆仓库后一条命令跑起来：扩展原位加载、边改边生效；开发模式与编译运行两种模式
tags: [guide, local-dev, development, in-place, extension]
---

# 本地开发与一键启动

在仓库里改代码、直接跑实例，**不需要把扩展部署到 `~/.pi/web/extensions`**。
宿主本来就会从 `<仓库>/extensions`（bundled 层）加载扩展；`npm run local` 把这条路径需要的
依赖、构建和启动串成一条命令。

## 1. 前提

- Node.js ≥ 22.19
- git clone 本仓库

## 2. 一条命令

```bash
git clone <repo> && cd <repo>
npm run local
```

首次运行会自动完成（后续运行按需跳过）：

1. **根依赖**：`node_modules/next`、`node_modules/vite`、`node_modules/esbuild` 缺失时执行 `npm install`
2. **pi 插件**：把 `pi-plugins/*` 以本地路径写入 `~/.pi/agent/settings.json`（`--no-plugins` 跳过；原文件备份为 `settings.json.bak-inplace`）
3. **扩展运行时依赖**：执行 `bin/bundled-extensions-reconcile.js`，准备共享 `node_modules` 并建立 `extensions/node_modules` 软链接
4. **扩展前端产物**：扫描 `extensions/*`，只构建"产物缺失 / 源码更新 / 产物残缺"的扩展
5. **启动**：`next dev`，默认 http://127.0.0.1:30141

> 扩展与 pi 插件都从**源码目录原位加载**：改源码 → reload / 重建 / 重启即可，不需要 deploy。

## 3. 编译运行

```bash
npm run local -- --prod
```

流程：扩展前端构建 → `next build`（默认 turbopack）→ `next start`（同一端口）。
构建堆按物理内存自动调；`--webpack` 切回与发版同款引擎。
构建产物在 `.next-local/`，与已有的 `.next` / `.next-dev` 隔离。

## 4. 常用参数

| 参数 | 说明 |
| --- | --- |
| `--prod` | 编译运行（build + start，默认 turbopack 构建） |
| `--webpack` | prod 构建改走 webpack（与发版同引擎；吃大堆，小内存机器可能溢出） |
| `--port <n>` | 端口，默认 30141 |
| `--host <addr>` | 监听地址，默认 127.0.0.1；容器里用 0.0.0.0 |
| `--build-only` | 只做依赖 + 构建，不启动（`npm run local:build`） |
| `--only a,b` | 只构建指定扩展 |
| `--skip-build` | 跳过扩展前端构建 |
| `--force-build` | 强制重建全部扩展前端 |
| `--no-install` | 跳过根依赖安装与扩展依赖 reconcile |
| `--local-shared` | 把 `@aiti-ai/ext-shared` 从一开始就解析到仓库源码（源码里有未发版的新 export 时用） |
| `--no-plugins` | 不写 pi 插件本地路径 |
| `--restore-plugins` | 移除本脚本写入的插件条目并退出 |

## 5. 边用边改

| 改什么 | 怎么生效 |
| --- | --- |
| `app/` `lib/` `components/` `hooks/` | next dev HMR，刷新页面 |
| 扩展服务端 TS（`index.ts` 等） | `POST /api/extensions/reload` |
| 扩展前端（`client/**`） | `npm run local:build -- --only <id>` → 刷新页面 |
| `aiti-devtools-inject`（注入层包） | `npm run local:build -- --only aiti-devtools`（会连带构建注入产物与 assets） |
| `pi-plugins/**` | 重启 `npm run local`（插件进程内加载，**无编译步骤**） |
| 宿主 env / 端口 | 重启 `npm run local` |

> 编译只发生在扩展前端：`npm run local:build -- --only <id>` 构建的是 `extensions/<id>` 声明的
> client 产物（`<id>` = 扩展目录名）。pi 插件不需要编译——原位模式只把 `pi-plugins/*` 本地路径
> 写进 settings.json，pi 运行时直接加载源码，改完重启即可。

## 6. 目录与数据

| 项目 | 位置 |
| --- | --- |
| 扩展源码 | `<repo>/extensions/*`（原位加载） |
| 扩展前端产物 | 各扩展目录内（`dist/` 或 `client/`，均不入 git） |
| 扩展运行时依赖 | `extensions/node_modules` → `<webRoot>/node_modules`（软链接） |
| 实例数据 | `~/.pi/web/data`（dev / prod 共用，与正式安装一致） |
| Next 产物 | `<repo>/.next-local` |

## 7. 常见问题

**扩展 UI 不显示 / client 404**
先跑 `npm run local:build -- --only <id> --force-build`；构建失败时按提示 `cd extensions/<id> && npm install`。

**构建失败提示找不到 vite/esbuild**
执行 `npm install`（根 devDependencies 已包含 `vite` 与 `esbuild`）。

**`--prod --webpack` 时 next build 内存耗尽（JavaScript heap out of memory）**
webpack 构建需要大堆；脚本已按物理内存自动调 `--max-old-space-size`。仍溢出就去掉 `--webpack`
用默认 turbopack（构建更快、内存占用小一个量级）。默认 turbopack 与发版引擎不同，要验证发版
同款产物时才用 `--webpack`。

**日志出现 `extension dependency reconcile failed`，或部分扩展未加载**
某个扩展依赖的版本可能尚未发布到 npm registry。脚本会跳过该包、以降级方式安装其余依赖，并让 `@aiti-ai/ext-shared` 直接使用仓库源码（源码优先）。若仍有扩展缺失，`cd extensions/<id> && npm install` 后重启。

**构建报 `Missing "./x" specifier in "@aiti-ai/ext-shared"`**
仓库源码用到了尚未发版的新 export，registry 里的副本还没有。脚本会自动识别这类失败：把三层解析位置（根 `node_modules`、共享构建根 `~/.pi/web-dev/node_modules`、各扩展自带的 `node_modules`）里的 `@aiti-ai/ext-shared` 重连到仓库源码后重建，无需手动处理；`--local-shared` 可从一开始就走仓库源码。被顶掉的 registry 副本会挪到一旁留底，不会直接删除。

**日志提示 `deployed extension(s) ... shadow the in-place sources`**
user 扩展层（dev：`~/.pi/web-dev/extensions`；prod：`~/.pi/web/extensions`）里有同名部署副本，会盖住仓库源码。把该目录下对应扩展移走即可（原位不需要部署副本）。

**Windows 上链接相关的报错**
目录链接用 junction（无需管理员或开发者模式）；个别杀软拦截时删掉 `extensions/node_modules` 后重跑即可。脚本派生的子进程不弹控制台黑窗。

**改了 pi 插件没生效**
插件在实例启动时加载；重启实例（TUI 里同样需要重启会话/进程）。

**第一次启动 Next 修改了 `tsconfig.json`**
Next 会把 `.next-local/types` 加入 `include`，属于一次性正常行为，可提交也可留在本地。

## 8. 与正式部署的区别

- `npm run local` 面向开发：扩展从源码加载，不需要 `deploy-all`。
- 发布/生产仍使用部署模式（`~/.pi/web/extensions` 的部署产物），两者互不影响。
- 同一份 `~/.pi/web/data` 建议同一时间只跑一个实例。

## 9. 隔离环境运行

想让开发实例不碰日常在用的数据（真实会话历史、扩展配置、凭据），启动前把数据目录指到临时位置即可。完整变量清单见[环境变量：目录与路径](./env-vars.md)。

**只隔离 pi agent 目录（推荐）**：只影响这一次 `npm run local`——npm、git 和你同时使用的其它命令行 agent 都照常用真实 home。

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
npm run local -- --port 12345
```

```bat
set "PI_CODING_AGENT_DIR=D:\tmp\pi-agent"
npm run local -- --port 12345
```

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent npm run local -- --port 12345
```

`PI_CODING_AGENT_DIR` 对应 pi agent 目录（默认 `~/.pi/agent`：会话、凭据、settings；`npm run local` 写入的插件条目也落这里）。

::: warning ⚠️ 仅限临时测试，不建议长期使用
**全 home 隔离改的是当前终端会话的环境变量**：此后在这个终端里启动的其它命令行 agent（pi、claude、codex、opencode …）也会以新 home 运行，读不到原 home 的 settings、凭据与会话历史——看起来像「配置全丢了」。数据仍在原 home，但隔离期间产生的登录与改动也不会写回原 home。

Windows 的 `set` / `$env:` 是会话级，用完关掉该终端即恢复，别写进启动脚本或快捷方式长期生效；Linux / macOS 的 `HOME=... <cmd>` 前缀形式只影响这一条命令，无此问题。要连宿主/扩展数据一起隔离，优先加 `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR`，而不是换 home。
:::

**全 home 隔离（最后手段）**：项目的路径解析都走 `os.homedir()`，而 **Windows 上 Node 的 `os.homedir()` 优先读 `USERPROFILE`（不是 `HOME`）**——只设 `HOME` 往往不生效，两个都设最稳妥。目录需先创建：

```bat
mkdir D:\tmp\pi-home
set "HOME=D:\tmp\pi-home"
set "USERPROFILE=D:\tmp\pi-home"
npm run local -- --port 12345
```

```powershell
New-Item -ItemType Directory -Force D:\tmp\pi-home | Out-Null
$env:HOME="D:\tmp\pi-home"; $env:USERPROFILE="D:\tmp\pi-home"
npm run local -- --port 12345
```

```bash
mkdir -p /tmp/pi-home
HOME=/tmp/pi-home npm run local -- --port 12345
```

注意：`npm run local` 会清空并重设 `PI_WEB_DATA_DIR` / `PI_WEB_EXTENSIONS_DIR`——数据目录固定为 `~/.pi/web/data`（dev 扩展层为 `~/.pi/web-dev/extensions`），**这两个变量在 `npm run local` 下不生效**。真要把宿主/扩展数据也隔开，**别靠换 home**：绕开脚本直接起服务，显式设这两个变量（`npx -y @aiti-ai/pi-web --port 12345`，见[安装](./install.md)）。

注意：`USERPROFILE` 被改后，npm、git 与其它命令行工具都会去 `D:\tmp\pi-home` 读用户配置——这正是全 home 隔离会连带影响其它 agent 的原因。示例刻意错开端口（`12345`）以便与常驻实例并存——但同一份数据目录仍建议只跑一个实例。
