<!-- canonical: https://aiti.pw/extensions/aiti-ark-usage.html -->

# 火山方舟套餐余量（aiti-ark-usage）

> ❝ **套餐还剩多少，不必再手动查询。** ❞

![Provider 额度面板：Volcano Ark Plan 的额度行（由 aiti-ark-usage 提供）](/images/zh/extensions/aiti-ark-usage.png)


零 UI 的服务型扩展：把火山方舟（Volcano Ark）的**套餐余量**接进宿主既有的配额显示面。它只做一件事——在 `ctx.usageAdapters` 注册 `ark-plan` 适配器，统计行 chip、会话信息里的「剩余额度」区块、provider-usage 总览便同时活过来。

## 两种套餐

| 套餐 | 查询动作 | 形态 |
|---|---|---|
| Coding Plan | `GetCodingPlanUsage`（控制面 OpenAPI，AK/SK 签名） | 百分比窗口 |
| Agent Plan | `GetAFPUsage` | 绝对 AFP 窗口（5h / 日 / 周 / 月） |

`product: auto`（默认）先试 Coding、无窗口再退 Agent——同一账号通常只订阅其一，两条链都是只读。

窗口标签会归一成宿主三处配额 UI 已识别的稳定名：`5h → five_hour`、`1w → weekly`、`1mo → monthly_credits`。

## 配置

**必须用火山 AK/SK**：`models.json` 里的 API key 查不了套餐余量（2026-11-28 实测）。配置存 `<configDir>/config.json`（0600 写入、原子替换），每次查询现读——改密钥立即生效，只有 provider id 列表在启动时固定。

| 字段 | 说明 | 默认 |
|---|---|---|
| `accessKeyId` / `secretAccessKey` | 火山访问密钥 | — |
| `region` | OpenAPI 区域，须与方舟数据面一致 | `cn-beijing` |
| `gatewayHost` | 网关地址覆盖，限定 `*.volcengineapi.com` | 官方域名 |
| `providerIds` | 注册到哪些 pi provider id；改动需 reload | `ark-plan` |
| `product` | `auto` / `coding` / `agent` | `auto` |

## 使用

- 面板内由 aiti-provider-usage 统一展示；本扩展不画自己的界面。
- AI 帮助点（`skills/setup`）：让 AI 引导填写 AK/SK、写配置、验证注册结果。
- API：`GET/POST /api/extensions/aiti-ark-usage/config`（密钥永不回显，读时打码）、`POST …/test` 现场探一次。
- 适配器注册随启动；宿主在 shutdown/reload 时按归属账本摘除，重复注册幂等。
