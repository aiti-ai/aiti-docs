---
title: aiti-secret-vault（密钥库管理）
icon: 🔑
ext:
  id: aiti-secret-vault
  name: aiti-secret-vault 密钥库管理
  nameEn: "Secret Vault"
  description: pi-web 的加密密钥库管理弹窗——别名查看/新增/轮换/查看明文/删除、锁定/解锁、keyfile ↔ 系统钥匙串切换、会话挂载总览；值只走浏览器→本机服务→加密库，不经过 AI 对话
  descriptionEn: "Encrypted secret vault management UI for pi-web: list / add / rotate / reveal / remove aliases, lock/unlock, switch between keyfile and OS-keychain unlock, and inspect which aliases are mounted per session. Values never enter the AI conversation."
  soul: 在网页里管库，AI 永远只拿令牌。
  iconUrl: "/ext-icons/aiti-secret-vault.svg"
  soulEn: "Manage the vault in the browser; the AI only gets tokens."
  type: aiti-ext
  category: 安全
  version: 0.3.12
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  license: MIT
  npm: "@aiti-ai/aiti-secret-vault"
  tags: [vault, secrets, security, keychain, pi-web, management]
---

# aiti-secret-vault（密钥库管理）

> ❝ **在网页里管库，AI 永远只拿令牌。** ❞

![密钥库 功能面板（真实界面）](/images/zh/extensions/aiti-secret-vault.png)


`@aiti-ai/pi-secret-vault` 的 pi-web 管理面：工具栏钥匙图标 → 管理弹窗，直接操作同一份
`~/.pi/agent/secret-vault/` 加密库。

## 弹窗能力

**密钥库 Tab**

- 条目表格：别名、scope（global/project）、说明、标签、版本、最近使用（**零值**）；别名下方显示该条目的**占位令牌**
- 搜索框：别名 / 说明 / 标签 / scope / **令牌**都能搜——对话里看到的 `rsec_<hash8>` 直接粘进去即可定位别名（令牌由别名派生，搜令牌等于搜别名）
- 新增 / 轮换：值输入框为 write-only（浏览器 → 本机 pi-web 服务 → 加密库，不落日志）
- 查看：显示 + 一键复制（仅本机浏览器；响应 `cache-control: no-store`）
- 删除：两段式确认；挂载中的同名令牌随即失效（guard 拦截）
- 左下角图标条：锁定/解锁、刷新、解锁模式切换（keyfile ↔ 系统钥匙串，会重新生成主密钥并重加密全库，需确认）——顶部只留状态文字，手机上不再占一整行按钮

**会话挂载 Tab**

- pi 扩展写入的零值会话记录：session id、cwd、落盘策略（landing）、当前挂载的别名名
- 用于确认“哪个会话正握着哪个别名”，不含任何值

## 如何找回被脱敏的密码

对话里看到的 `rsec_<hash8>` 是**占位令牌**，不是密码本身。要拿回真实值：

### 1. 在密钥库弹窗里搜索这个令牌

- 从对话里复制令牌（整行也可以，搜索会自动摘出 `rsec_` 片段）
- 工具栏钥匙 → **密钥库** Tab，粘进搜索框 → 表格只剩对应条目 → 「查看」拿明文（或「复制」）
- 令牌由别名派生（`fnv1a("vault:"+别名)`），所以**搜令牌等于搜别名**；别名、说明、标签、scope 也都能搜。行内别名下方就显示该条目的令牌，方便肉眼看对号；搜索框右侧是 `命中 / 全部`，点 × 清空
- 只对**密钥库稳定令牌**有效：纯会话级占位符（`pi-secret-mask` 的会话条目、landing 为 `plain`/`ephemeral` 时的条目）不在库里，搜不到 → 用第 2 种方式，或在 pi TUI 里 `/secret list`

### 2. 让 AI 把内容写到文件，你在终端里打开看

- 直接在会话里说「把 XXX 写到文件里」，路径让 AI 自己挑
- 工具执行时落盘的是**真值**（脱敏只作用于进模型的文本），你在终端里用编辑器或 `cat` 打开就是明文
- ⚠️ **看完请把文件删掉**——明文留在磁盘上等于密钥又复制了一份；别把内容再喂回对话（读回上下文又会被脱敏）

## API（同源、需 pi-web 登录态）

```text
GET    /api/extensions/aiti-secret-vault/status
GET    /api/extensions/aiti-secret-vault/entries
POST   /api/extensions/aiti-secret-vault/entries            {alias,value,desc?,tags?,project?}
DELETE /api/extensions/aiti-secret-vault/entries/:alias
POST   /api/extensions/aiti-secret-vault/entries/:alias/reveal
POST   /api/extensions/aiti-secret-vault/lock | /unlock
POST   /api/extensions/aiti-secret-vault/mode               {mode:"keyfile"|"keychain"}
GET    /api/extensions/aiti-secret-vault/sessions
```

所有响应 `no-store`；值不进服务日志、不进 AI 上下文。

## 依赖与部署

- server 依赖 `@aiti-ai/secret-vault-core`（AES-256-GCM store + keychain 后端），由 aiti-extman 管理的共享 `node_modules` 解析
- 安装后自动出现工具栏入口；弹窗遵守 aiti-float 浮动契约（拖拽/缩放/位置持久化/小屏全屏），🤖/🔧 按钮由框架统一注入
