---
title: aiti-provider-usage
icon: 📶
ext:
  id: aiti-provider-usage
  name: aiti-provider-usage
  nameEn: "Provider Usage"
  description: Provider 余额/配额查询 —— 17 个适配器 id（DeepSeek/OpenRouter/Z.AI/OpenCode Go/Kimi/Codex/Copilot/QwenAI Token Plan 等），会话信息面板「剩余额度」区块当前会话置顶展开，5min TTL 总览 + 手动刷新，事件驱动零轮询，内置控制台会话登录（一键设备码授权）
  descriptionEn: "Provider balance/quota lookup — 17 adapter ids (DeepSeek/OpenRouter/Z.AI/OpenCode Go/Kimi/Codex/Copilot/QwenAI Token Plan etc.), session info panel \"remaining quota\" section with the current session pinned on top, 5min TTL overview + manual refresh, event-driven zero polling, built-in console-session login (one-click device-code authorization)"
  iconUrl: "/ext-icons/aiti-provider-usage.svg"
  soulEn: "How much quota each provider has left, all on one panel."
  soul: 各家还剩多少额度，一面看尽。
  type: aiti-ext
  category: 系统工具
  version: "0.1.25"
  status: experimental
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-provider-usage"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-provider-usage/ 后 reload（需宿主 pi-web ≥ sessionInfoPanel 插槽版本，defork B1）
  license: MIT
  tags: [provider, usage, quota, balance, defork]
---

# aiti-provider-usage

> ❝ **各家还剩多少额度，一面看尽。** ❞

![模型额度与密钥：余额、配额与多 key 管理](/images/zh/extensions/aiti-provider-usage.png)


Provider 余额/配额查询扩展（pi-web 去 fork 化 B1 外迁产物）：适配器注册表体系 + 会话信息面板「剩余额度」区块。

## 能力

- **17 个适配器 id**：DeepSeek / OpenRouter / Z.AI(+CN) / OpenCode Go / Kimi Coding / OpenAI Codex / GitHub Copilot / Baseten / MiniMax(+CN) / Moonshot(+CN) / Vercel AI Gateway / SiliconFlow(+CN) / QwenAI Token Plan——声明式 JSON 适配器一行加一家，复杂窗口协议（Z.AI 配额窗、OpenCode 限流态）独立适配器
- **sessionInfoPanel 插槽**：会话信息面板整块余额区，当前会话 provider 置顶展开；严重度色阶进度条 + 窗口状态（限流/耗尽）+ 重置倒计时
- **总览聚合**：TTL 5min 进程内缓存、并发 3、allSettled 一家失败不拖全家；手动刷新强制穿透
- **多 key 轮转池**（2026-09-18）：provider 带 `apiKeys[]`（≥2 启用条目）时 pi-models-combo 会装本地代理并以 per-session dummy token 注册——额度查询改为读 models.json 真 key 池逐 key 查询，窗口按 key 标注（`Rolling · key-1`），单 key 失败降级为 notes；`enabled:false` 的 key 跳过
- **控制台会话登录**（2026-12-09）：额度只在浏览器会话后的 provider（如 QwenAI Token Plan）不走 apiKey——内置登录注册表驱动 OAuth 设备码（RFC 8628）握手，面板一键「登录」打开授权页，token 过期自动重新提示；用户无需去网页翻 cookie
- **OpenCode 只认 Go**：`/zen/go/v1/usage` 是 OpenCode 唯一对 API key 开放的用量端点（Go 套餐窗口）；Zen 按次付费余额**没有 API**（只在网页控制台、需登录会话），故 `opencode` / `opencode-zen` 不登记（不显示行，也不把 Go 窗口挂 Zen 名下）
- **认证零配置**：宿主 loader 把 `@earendil-works/*` alias 到宿主 node_modules，ModelRuntime.getAuth 与 core 同源
- **feature 开关**：`providerUsage.enabled` 关停即时回落（上游同形 = 信息面板无余额区）

## API（宿主门禁分发）

- `POST /api/extensions/aiti-provider-usage/overview` `{force?}` → 全 provider 总览
- `POST /api/extensions/aiti-provider-usage/query` `{providerId}` → 单家详报
- **登录族**（控制台会话型 provider）：
  - `POST /api/extensions/aiti-provider-usage/logins` → 已注册登录 provider 及状态（`ok` / `login-required` + 账号 + 到期时间）
  - `POST /api/extensions/aiti-provider-usage/login/start` `{loginId}` → `{ verificationUrl, expiresIn, intervalSeconds }`，UI 新窗口打开授权
  - `POST /api/extensions/aiti-provider-usage/login/poll` `{loginId}` → `pending` / `ok`（落盘凭据并失效总览缓存）/ `none`
- **`ctx.services` 服务出口**：`provide "aiti-provider-usage.overview"`——`overview(force?) / query(providerId) / invalidate()` 三方法，复用同一份 TTL 缓存/并发闸门、不新增上游请求面（消费方如 model-wizard 余额健康条）；总线缺席静默，REST 兜底

## 控制台会话登录（provider 接入指引）

额度只存在于浏览器会话后的 provider，不能要求用户提供 API key。接入只需三步：

1. **注册登录 provider**：`lib/server/logins/<id>.ts`
2. **额度适配器抛标记**：凭据不可用时 `throw loginRequired(id)`
3. **收尾**：面板自动出现「{provider} · 控制台登录已过期 [登录]」，三个宿主接口驱动握手

```ts
registerUsageLogin({
  id: "qianwenai-token-plan",           // 与 adapter 共享的 login id
  providerName: "QwenAI Token Plan",
  status: () => ({ id, providerName, state: "ok", expiresAt }),   // 或 "login-required"
  start: async () => ({ verificationUrl, expiresIn, intervalSeconds }),
  poll: async () => ({ status: "pending" }),                       // 或 "ok" / "none"
});
```

- **UI 通用**：面板扫描 `query-failed` 条目里的 `USAGE_LOGIN_REQUIRED:<loginId>` 标记，按 id 逐个渲染登录行；多个 provider 可同时待登录，互不干扰
- **轮询契约**：严格按 `start()` 返回的 `intervalSeconds` 链式 `setTimeout`，5 分钟上限；无常驻轮询、无后台定时器
- **token 生命周期任意**：30 分钟或 2 天都一样——`status()` 报 `login-required` 即重新出现登录按钮，用户只需再点一次
- **凭据存放**：`<configDir>/qianwenai-auth.json`（0600）；QwenAI 实现还兼容读取本机 `qianwen` CLI 的加密凭据（AES-256-GCM + PBKDF2 26 万次，机器指纹派生；**Linux / macOS / Windows 均已实测**，同一份登录在 Linux、macOS 10.13+、Windows 上都能被扩展直接复用），已有 CLI 登录无需重复授权。指纹会按几套 PATH 环境各算一次并逐个尝试——服务进程的 PATH 通常比终端瘦，只认一种环境会在部分主机上解不开
- **失败即诚实**：登录态缺失 → `USAGE_LOGIN_REQUIRED:<id>`；其余查询失败 → `query-failed`，面板静默隐藏该行（不占位、不编造数值）

### QwenAI Token Plan 的实现要点

- 模型 key（`sk-sp-…`）只授权推理，额度查询必须控制台会话——官方文档亦如此声明
- 链路：`access_token` →（`GenerateCLIAccessToken`）→ cs-data bearer → `usage` / `subscription` / `quota-config` 三个控制台 API
- cs-data bearer 是**单会话令牌**：每次签发会让上一个失效，dev/prod 双实例共享一个 OAuth token 会互相踢——实现用跨实例共享的文件缓存 + `NotLogined` 自动重签重试一次兜底
- 展示：月度 Credits 绝对值（已用/剩余/总量/重置时间）+ 档位 + 剩余天数 + 到期日 + 自动续费

## 来源

自 pi-web fork `lib/provider-usage/*`（2026-09-13 落地）外迁；core 侧恢复上游 v0.9.1 原形（`pi-web-defork-batch-2026-09-plan.md` §2）。