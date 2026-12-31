<!-- canonical: https://aiti.pw/guide/env-vars.html -->

# 环境变量：目录与路径

> 适用范围：aiti-agent（pi-web 宿主）、内置扩展、aiti-bridge（独立桥）、pi 插件。
> 每个会写盘的位置都由下表的变量决定；代码里的目录解析统一走一处（宿主 `lib/ext/data-dir.ts` / `lib/pi-agent-dir.ts`，扩展与工具 `@aiti-ai/ext-shared/paths` / `deploy-target`），不再各自拼 `~/.pi`。

## 1. 为什么要关心

- **隔离试跑 / 多实例并存**：把目录指到临时位置，试跑实例不碰日常会话、凭据与扩展数据（做法与注意事项见[安装 · 隔离环境运行](./install.md#隔离环境运行-试跑-多实例并存)）。
- **多用户 / 容器部署**：数据根可以放在任意可写卷上，不必是 home。
- **漏设一个变量 = 漏写到真实 home**：隔离只设一半时，没被覆盖的那部分仍写进 `~/.pi`（见 §4 对照表）。这也是「全 home 隔离」副作用大的原因——它把整个 home 换掉，连其它命令行 agent 的配置也一起换了。

## 2. 目录变量总表

### 2.1 pi agent 目录（pi 本体与插件共用）

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PI_CODING_AGENT_DIR` | `~/.pi/agent` | pi agent 根：会话、凭据、`settings.json`、`models.json`。支持 `~`、`file:` URL、Git-Bash/WSL 盘符路径（与 pi 的 `getAgentDir()` 一致） |
| `PI_CODING_AGENT_SESSION_DIR` | `<agentDir>/sessions` | 会话文件目录 |
| `PI_MODELS_JSON` | `<agentDir>/models.json` | 模型配置（宿主与桥共用） |
| `PI_MODELS_CONFIG_PATH` | `<agentDir>/models.json` | 扩展侧读取模型配置的覆盖点（优先级低于 `PI_MODELS_JSON`） |
| `PI_BRIDGE_REGISTRY` | `<agentDir>/bridge-registry.json` | TUI 桥登记表（会话文件 → socket） |
| `PI_AGENT_STARTER_DIR` | `<agentDir>/agent-starter` | agent-starter 状态目录 |
| `PI_RPC_UI_SOCKET` | 由宿主分配 | UI RPC socket 路径（子进程） |
| `EXT_MODEL_STATE_DIR` | `<agentDir>/ext-agents` | 外部 agent 会话的临时模型状态 |
| `AITI_CMD_HOST_DIR` | `<agentDir>/aiti-cmd-host` | aiti-cmd 分离宿主目录 |
| `PI_SESSION_SEARCH_DB` | 自动探测 | 会话检索索引库（`off`/`0`/`false` 可禁用） |
| `PI_DIR` | 未设 | pi 的旧版数据根（已弃用）：设了就把 `<PI_DIR>/agent` 当 agent 根，优先级低于 `PI_CODING_AGENT_DIR` |

### 2.2 pi-web 宿主与扩展

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PI_WEB_PKG_DIR` | 进程 `cwd` | 程序目录（npm/tar 安装时由启动器注入） |
| `PI_WEB_DATA_DIR` | `<webRoot>/data` | 宿主与扩展数据根：每个扩展 `<dataRoot>/<id>/{config,state,cache}` |
| `PI_WEB_EXTENSIONS_DIR` | `<webRoot>/extensions` | 部署扩展层（用户层） |
| `PI_WEB_BUNDLED_EXTENSIONS_DIR` | `<pkgDir>/extensions` | 随包分发的内置扩展层（最低优先级） |
| `PI_WEB_EXTRA_EXTENSIONS_DIRS` | 空 | 额外扩展根，逗号分隔；靠前者优先（路径含逗号无法转义） |
| `PI_WEB_EXTENSIONS_ROOT` | 空 | 依赖 reconcile 布局（docker 入口用）：该目录的父目录即共享根 |
| `PI_WEB_JITI_CACHE_DIR` | `<webRoot>/.cache/jiti` | jiti 转译缓存（可整目录删除，自动重建） |
| `PI_WEB_TRASH_DIR` | `$XDG_DATA_HOME/Trash` 或 `~/.local/share/Trash` | 会话回收站根 |
| `PI_WEB_EXPOSE_PRESETS_DIR` | `<webRoot>` | service-tunnels 暴露预设文件目录 |
| `PI_WEB_DEV_DIST` | 未设 | `=1` 时 webRoot 切到 dev 层（`~/.pi/web-dev`） |
| `PI_WEB_DEV_DIR` | 未设 | 自定义 dev 目录后缀：`~/.pi/web-<值>`（多 dev 实例并存） |
| `PI_WEB_DIST_DIR` | `.next` | Next.js 构建产物目录（`.next-dev` 等） |
| `PI_WEB_DEV_WEBROOT` | `<devWebRoot>` | 部分部署工具（如 aiti-devtools 的 jiti 缓存清理）覆盖 dev 层的根 |
| `PI_WEB_NODE_BIN` | 未设（按 `PATH` 找 `node`） | 跑在 Bun 上时，让需要真 Node 的子进程用它：内置 npm/npx 查找、ACP/codebuddy 的 `npx -y` 兜底、aiti-cmd 的分离 pty-host。不设也能工作，找不到 node 时回退到当前运行时 |

> `webRoot` = `~/.pi/web`（生产）或 `~/.pi/web-dev`（`PI_WEB_DEV_DIST=1`）。`PI_WEB_DEV_DIR` 只影响 dev 层目录名，不改变生产层。

### 2.3 桥（独立 aiti-bridge）

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `AITI_BRIDGE_DATA_DIR` | `<dataRoot>/aiti-bridge` | 桥的消息/会话存储、pair 文件中转。未设时跟随 `PI_WEB_DATA_DIR`（隔离 pi-web 数据根即隔离桥）；两者都未设才回落到 `~/.pi/aiti-bridge` |

### 2.4 安装形态

| 位置 | 说明 |
| --- | --- |
| `%LOCALAPPDATA%\aiti`（Windows）/ `~/.aiti`（类 Unix） | 一键安装脚本的版本目录；`pi-web update` 也读这里。**不可用环境变量覆盖** |

## 3. 完全隔离的最小集合

按「想隔开多少」三档选择；**同一档内列出的变量要一次设齐**。

| 档位 | 变量 | 隔开什么 |
| --- | --- | --- |
| A. 只隔 pi-web 数据（推荐） | `PI_CODING_AGENT_DIR`、`PI_WEB_DATA_DIR`、`PI_WEB_EXTENSIONS_DIR` | 会话/凭据/settings、宿主与扩展数据、部署扩展层 |
| B. 再隔桥与缓存 | A + `AITI_BRIDGE_DATA_DIR`、`PI_WEB_JITI_CACHE_DIR`、`PI_WEB_TRASH_DIR` | 桥消息与 pair 文件、转译缓存、会话回收站 |
| C. 全 home（最后手段） | `HOME` + `USERPROFILE`（Windows 两者都设） | 一切，包括其它命令行 agent 的配置——副作用见安装页的警示块 |

示例（Linux/macOS，A 档）：

```bash
PI_CODING_AGENT_DIR=/tmp/pi-agent \
PI_WEB_DATA_DIR=/tmp/pi-web-data \
PI_WEB_EXTENSIONS_DIR=/tmp/pi-web-exts \
  npx -y @aiti-ai/pi-web --port 12345
```

Windows（PowerShell）：

```powershell
$env:PI_CODING_AGENT_DIR="D:\tmp\pi-agent"
$env:PI_WEB_DATA_DIR="D:\tmp\pi-web-data"
$env:PI_WEB_EXTENSIONS_DIR="D:\tmp\pi-web-exts"
npx -y @aiti-ai/pi-web --port 12345
```

## 4. 漏设的后果

| 漏设 | 仍会写到真实 home 的内容 |
| --- | --- |
| `PI_CODING_AGENT_DIR` | 新会话历史、`settings.json`、`auth.json`、`models.json`、`bridge-registry.json`、agent-starter 状态 |
| `PI_WEB_DATA_DIR` | 每个扩展的 config/state/cache（含归档、统计、数据库）、宿主 `frame-ancestors.json`、模型缓存 |
| `PI_WEB_EXTENSIONS_DIR` | 部署的扩展层（`pi-web` 安装/更新、扩展 deploy 脚本写入） |
| `AITI_BRIDGE_DATA_DIR` | 桥消息库、pair 文件、桥注册表 |
| `PI_WEB_JITI_CACHE_DIR` | 转译缓存（可重建，但会出现在真实 home） |
| `PI_WEB_TRASH_DIR` | 删除的会话进入真实回收站 |

> 反过来也成立：**只设 `PI_WEB_DATA_DIR` 不会隔离会话与凭据**，它们跟着 `PI_CODING_AGENT_DIR` 走。

## 5. 平台注意

- **Windows 的 home**：Node 的 `os.homedir()` 优先读 `USERPROFILE`（不是 `HOME`）；做全 home 隔离时两个都要设。
- **`~` 展开**：`PI_CODING_AGENT_DIR` 支持 `~`、`~/x`、`file:///…`，以及 Git-Bash/MSYS/WSL 风格的 `/c/x`、`/mnt/c/x`、`/cygdrive/c/x`；其余目录变量按原样使用（不展开 `~`）。
- **相对路径**：目录变量建议一律使用绝对路径；相对值按进程工作目录解析，行为随启动方式变化。
- **空白值**：只含空白的值视为未设（不会把数据根变成 `" "`）。

## 6. 文件级路径变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PI_WEB_FILE_RECENTS_FILE` | `<agentDir>/pi-web-file-recents.json` | 「最近文件」列表 |
| `PI_WEB_FRAME_ANCESTORS_FILE` | `<dataRoot>/frame-ancestors.json` | 允许嵌入的 iframe 白名单持久化 |
| `PI_WEB_ALLOWED_ROOTS` | 空 | 文件浏览/读取的额外白名单根（逗号分隔） |
| `PI_WEB_PI_PLUGIN_DIRS` | 空 | 额外 pi 插件根（每根下是 `<pkg>/package.json`），逗号分隔 |
| `PI_WEB_EXTERNAL_COLD_READ_EXCLUDE` | 空 | 外部会话冷读的排除路径（逗号分隔） |

## 7. 怎么确认隔离生效

1. 启动前把变量都 `export`（Windows `$env:`），启动后在新实例里：
   - 打开会话列表 → 应是空的历史；
   - 打开扩展面板 → 扩展配置应是默认值。
2. 观察真实 home 是否被写入：

```bash
# 启动前记录时间戳，跑一段操作后再看是否有新文件
touch /tmp/pi-home-mark
find ~/.pi -newer /tmp/pi-home-mark -type f | head
```

3. 只读校验（无需启动）：把变量设好后运行 `pi-web status`，确认实例端口与数据目录符合预期。

> 上游 pi 自身也会写 `~/.pi` 下的少量文件（例如 agent 级日志）。上面的检查若出现这类文件，属于预期；关键是会话、凭据、扩展数据不应出现在真实 home。

4. 自动化校验（一条命令，无需人工观察）：在代码仓里跑

```bash
node scripts/audit-isolated-dirs.mjs            # 审当前检出
node scripts/audit-isolated-dirs.mjs --app <产物目录>   # 审已安装的产物
```

它用一次性 HOME + 一次性 `PI_*` 根起一个真实实例，然后断言一次性 HOME 下**零写入**；
任何绕过变量的路径都会以文件形式出现在那里并让命令失败。发布用的容器冒烟里已作为
第 7 步执行。

## 8. 相关

- [安装 · 隔离环境运行（含全 home 隔离的警示）](./install.md#隔离环境运行-试跑-多实例并存)
- [本地开发 · 隔离环境运行](./local-dev.md#_9-隔离环境运行)
- [扩展数据分层（config / state / cache）](./ext-data.md)
- [Docker 部署](./docker.md)
