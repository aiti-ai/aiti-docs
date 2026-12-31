---
title: aiti-model-gateway（模型网关）
icon: 🔑
ext:
  id: aiti-model-gateway
  name: 模型网关
  nameEn: "Model Gateway"
  description: 把 pi 里配好的模型导出成 OpenAI / Anthropic 双协议 API，外部 agent 与脚本换个 base URL 就能用；网关 token 隔离真实 key，用量并账不重复
  descriptionEn: "Exports pi's configured models as dual-protocol (OpenAI + Anthropic) APIs so external agents and scripts can reuse them with only a base-URL change; gateway tokens isolate real keys and usage is merged without double counting"
  iconUrl: "/ext-icons/aiti-model-gateway.svg"
  soul: 配一次模型，到处都能用。
  soulEn: "Configure the model once, use it everywhere."
  type: extension
  category: 模型与用量
  version: "0.1.10"
  status: beta
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-model-gateway"
  license: MIT
  tags: [gateway, openai-compatible, anthropic, messages-api, model-export, token, usage, agent]
---

# aiti-model-gateway（模型网关）

> ❝ **配一次模型，到处都能用。** ❞

![模型网关面板（真实功能面板）](/images/zh/extensions/aiti-model-gateway.png)


pi-web 里配好的模型（provider、API key、组合模型，全在 `models.json`）过去只有这个网页吃得到。模型网关把它们**原样导出成标准 API**：外部 CLI、脚本、别的 AI 工具只要改一个 base URL，就能用同一批模型——而真实的 provider key 一颗都不出本机。

## 它解决什么问题

- **同一份模型订阅，多个工具复用**：终端里跑 Claude Code / Codex、写个小脚本调 API、网页里自己聊——不用每换一个工具就重新配一次 key，也不用把 key 抄给第三方工具。
- **凭据不外流**：外部只拿网关签发的 token（可随时吊销、吊销即失效），真 key 留在 pi-web。
- **用量还是同一本账**：谁用了多少、用了哪个模型，统一进 AI 用量报表（并按来源去重，不重复计）。

## 两套协议

| 接口 | 用途 |
|---|---|
| `POST /v1/chat/completions` | OpenAI 兼容：流式 / 非流式、`tools` 函数调用全透传、多模态图片输入 |
| `POST /v1/messages` | Anthropic Messages：Claude Code 这类只认 `ANTHROPIC_BASE_URL` 的客户端直连 |
| `GET /v1/models` | 模型目录（`?all=1` 出全量，默认只列有凭据的） |
| `POST /v1/responses` | OpenAI Responses（Codex ≥0.5x 的 wire，含 function_call 往返与流式事件） |
| `POST /v1beta/models/<model>:generateContent` / `:streamGenerateContent` | Gemini REST（gemini-cli 的原生协议；模型名可带 `/`，工具声明与 functionCall 往返、SSE 增量帧都支持） |
| `POST /v1/images/generations` | 宿主图像模型出图（`b64_json` 或临时 `url`） |

模型名支持三种写法：`provider/modelId`（精确）、裸 model id（同名冲突时按凭据可用性择优——实测 CLI 会改写模型名，`glm-5.3-flash` / `opencode/glm-5.3-flash` 都能落对），以及 `gateway.json` 里的别名（给硬编码 `gpt-4o` 之类的客户端兜底，未识别的名字还能配 `fallbackModel`）。

## 接入外部 agent

**方式一：模型选择器里选「pi 模型」**（推荐）

新建会话选外部 agent 后端时，模型选择器多出一个「pi: 模型」分组；选中即让该 agent 的 LLM 请求接到网关——不用手写任何配置文件。运行中还能换 pi 模型：每轮请求自带模型的后端热切换，只认启动期配置的后端会提示「重启生效」。

**已实测接通的只有真正能读 OpenAI/Anthropic base-url 的那批**（给接不上的后端出 pi 模型只会让用户选完报错，所以这类后端不出条目）：

| 后端 | 状态 |
|---|---|
| Claude Code（原生 + ACP） | ✅ 端到端，含工具调用与运行中换模型（热切换） |
| opencode（ACP） | ✅ 端到端（内联 `OPENCODE_CONFIG_CONTENT`），切模型需重启会话 |
| qwen（ACP） | ✅ 端到端（`--auth-type openai` + `OPENAI_*`；它发自家 provider 名，网关用 `fallbackModel` 承接） |
| qoder（国际 / 中国站） | ✅ 端到端（隔离 `QODER_CONFIG_DIR` 生成 `providers.pi-gateway` + `customModels`，`-m pi-gateway/<ref>`；国际版需先登录 Qoder 账号） |
| codex（原生 + ACP） | ✅ 端到端（OpenAI Responses 协议，`CODEX_HOME` 隔离配置；CLI 直测含工具调用） |
| omp（Oh My Pi） | ✅ 端到端（隔离 `PI_CODING_AGENT_DIR` + 网关 models.json；fork 只读该目录、且缓存需清） |
| pi-acp | — 不需要：pi-acp 用 pi 自己的 `models.json` + 凭据，与我们同配置 |
| cline（`cbc`/`cline`） | ✅ 端到端（隔离 data dir 写 `providers.json`，`CLINE_PROVIDER`/`CLINE_MODEL` 选路；ACP 门禁用 `CLINE_API_KEY` 满足，**不需要 Cline 账号**） |
| codebuddy（`cbc`） | ✅ 端到端（`CODEBUDDY_BASE_URL` 覆盖模型端点 + `CODEBUDDY_API_KEY`；此前 401 是没设 base-url 时打自家端点所致） |
| gemini-cli | ✅ 端到端（网关新增 Gemini `v1beta` 形状；`GOOGLE_GEMINI_BASE_URL` + `GEMINI_API_KEY` + 隔离 `GEMINI_CLI_HOME`） |
| iflow | ✅ 端到端（ACP 只读真实 `~/.iflow/settings.json`，但系统设置层 `IFLOW_CLI_SYSTEM_SETTINGS_PATH` 优先级更高——网关配置写那里，用户文件不动） |
| kimi（kimi-code） | ✅ 端到端（`KIMI_CODE_HOME` 隔离 + `[providers.gateway]` + `[models."<ref>"]`） |
| deepseek harness（`dsh`） | ✅ 端到端（`cordis.patch.yml` 的 `llm-pi-ai.providers` + **`acp` 条目** provider/model；只改 `agent-default-model` 无效） |
| zcode（桌面端 CLI） | ✅ 端到端（需 runtime ≥ 3.17；personal provider 文档用 `api-key` + `openai-chat-completions`、`<gw>/v1`，**模型选择靠 `modelOrder[0]`**，且该通道不能设 `ZCODE_BASE_URL`） |
| hermes / goose | ✅ 端到端（hermes：`HERMES_HOME` + `config.yaml` 单条 `model`；goose：`GOOSE_PROVIDER`/`GOOSE_MODEL` + `OPENAI_HOST`，**host 不带 `/v1`**） |
| copilot / cursor / droid / auggie / amp | ⛔ 无全局 provider 入口（copilot 二进制里没有 base-url；cursor 的 `CURSOR_API_URL` 是自家 controller；droid 需 Factory 鉴权；auggie 的 provider 只在子 agent frontmatter；amp 走自家 thread 协议） |
| openclaw | ⛔ 配置可注入（`OPENCLAW_CONFIG_PATH`），但 ACP 需要它自己的 `gateway` daemon（127.0.0.1:18789） |

**方式二：手写三行环境变量**

```bash
# Claude Code（anthropic 协议，base 不带 /v1）
ANTHROPIC_BASE_URL=https://<host>/api/extensions/aiti-model-gateway \
AUTH_TOKEN=<网关 token> \
ANTHROPIC_MODEL=<provider>/<model> \
claude
```

```bash
# 任何 OpenAI 兼容客户端
OPENAI_BASE_URL=https://<host>/api/extensions/aiti-model-gateway/v1
OPENAI_API_KEY=<网关 token>
```

> 三条实测结论：① Claude Code 会读 `~/.claude/settings.json` 的 `env` 块并**覆盖进程 env**，需要隔离时给 `CLAUDE_CONFIG_DIR`；② base URL 不要带 `/v1`（SDK 自己追加 `/v1/messages`）；③ **窗口/输出上限必须显式声明**——`CLAUDE_CODE_AUTO_COMPACT_WINDOW` + `CLAUDE_CODE_MAX_OUTPUT_TOKENS` 是唯一正确路径（否则 CLI 按 200k/8k 假设，静默降级）。选「pi 模型」时这两项由扩展自动注入；手写 env 时请自己带上。

## Token 与用量

- **签发**：浏览器面板（工具栏「网关」）→ Token 页签；明文只显示一次，落盘只存 `sha256(salt+token)`；也可让 AI 在会话里代签。
- **携带**：`Authorization: Bearer` / `x-api-key` / `x-goog-api-key`（仅请求头；不接受 URL 查询参数凭据）。
- **吊销**：立即生效；即使把 token 全吊销，端点也不会自动变回开放（要回到开放得显式删 `tokens.json`）。
- **用量归类**：每个 token 带 `subject`——`external`（客户端自己没有统计，如脚本、qoderclicn）计入 AI 用量总账；`agent`（claude / zcode 这类自己落盘 token 的）只进「网关」维度，避免同一笔消耗算两遍。
- **管理面免 token**：面板与 `/admin/*` 信任 pi-web 自身登录（代理/隧道已认证），不会让操作者反复粘贴 token。

## 典型用法

| 场景 | 做法 |
|---|---|
| 团队/个人想把订阅共享给多个 CLI | 每个工具签一个 token，用量按 token 分开看 |
| 只想让 Claude Code 用 pi 里的某个便宜模型 | 面板签发 token → 三行 env → `claude` |
| 自写脚本批量跑推理 | `OPENAI_BASE_URL` + 网关 token，模型名用 `/v1/models` 里的 id |
| 给硬编码模型名的工具兜底 | 面板「别名」页签：`gpt-4o → provider/model`；或 `fallbackModel` |

## 部署与状态

> 🟡 **内测中**：未随发行版分发、未上架 npm，当前仅在实验区源码部署（建议 dev 实例）。接口面已稳定，正式发布后再进发行版。

- 数据：`<config>/gateway.json`（别名 / 并发 / 超时 / 兜底模型）、`<config>/tokens.json`（只存哈希）、`<state>/usage.jsonl`（AI 用量扩展不可用时的降级账本）。
- 面板：工具栏「网关」→ 概览 / Token / 别名 / 用量四区；也可从右侧停靠页打开。
- 依赖：无额外服务；模型来自宿主 `models.json`，图像来自宿主图像模型目录。
