---
title: 通用 KV 状态（/api/kv）
icon: 🗄️
description: 宿主提供的通用键值状态：category + key + 小 JSON 值，乐观并发（ifRev），跨浏览器保存扩展/UI 的轻量状态
keywords: kv, key-value, 通用存储, category, ifRev, 扩展状态, 跨浏览器, /api/kv, 搜索历史
tags: [ext-dev, kv, storage, host-api]
---

# 通用 KV 状态（`/api/kv`）

> ❝ 只存「换一个浏览器还想看到」的小体量状态——不是数据库，不是密钥库，也不是文件柜。 ❞

宿主提供一个通用键值路由 `GET/POST /api/kv`：**一个 category 一个 JSON 文档**，文档里是扁平的 `key → 小 JSON` 映射。它存在宿主数据目录里（`<dataRoot>/pi-web-core/kv/<category>.json`），**不依赖某个扩展是否启用**，适合搜索历史、视图偏好、最近使用这类轻量 UI 状态。

## 1. 什么时候用它

| 数据 | 放哪 |
|---|---|
| 换浏览器/设备后仍想保留的轻量 UI 状态（搜索历史、列表偏好、最近选择） | **本页 `/api/kv`** |
| 用户/管理员的显式设置（settings、API key、模型选择） | `ctx.configDir`（[数据与存储规范](/guide/ext-data.md)） |
| 不可再生的业务数据（归档、历史、统计、数据库） | `ctx.stateDir` |
| 可再生的索引/缩略图/venv/下载物 | `ctx.cacheDir` |
| 只跟当前会话相关的状态（当前标签、未读标记等） | 会话 UI 状态 / 扩展自己的会话存储 |
| 密钥、令牌、密码 | **不要放**——用 secret vault 扩展 |

红线：

- **不要存密钥/凭据**。KV 是状态存储，不是权限边界，也不做加密。
- **不要存大对象**：单值 16 KiB、单 category 256 KiB 是硬上限；大文件走文件接口或 `stateDir`。
- 值必须可 JSON 序列化；schema 由客户端自己管（见 §6）。
- 同一台机器的扩展之间**没有 ACL**：category 只是命名空间，不是隔离边界。用稳定的功能命名空间 `"<域>.<用途>"`（域可以是扩展 id，也可以是一个功能域，如 `folder.`、`session.`），别写别人的 category。

## 2. 存储与隔离

- 文件：`<dataRoot>/pi-web-core/kv/<category>.json`（0600）
- `dataRoot` 解析：`PI_WEB_DATA_DIR` >（prod）`~/.pi/web/data` /（dev）`~/.pi/web-dev/data`；目录变量见[环境变量](/guide/env-vars.md)
- **dev/prod 隔离由 data root 决定**：默认各用各的；两个实例显式指向同一个 `PI_WEB_DATA_DIR` 时共享同一份数据
- 文件内部形态（客户端只消费 `rev` / `values`）：

```json
{
  "version": 1,
  "rev": 7,
  "values": {
    "global": ["reconcile"],
    "project:/abs/root": ["reconcile", "kvtest"]
  }
}
```

- 写入是**原子替换**（tmp + rename）、按 category 串行、跨进程文件锁；`rev` 只在值真的变化时 +1
- 损坏/不可读的文件读取期间降级为空，下次写入前被挪到 `<file>.corrupt-<ts>`，从不静默覆盖

## 3. HTTP API

### GET：读整个 category

```http
GET /api/kv?category=folder.search-history
→ 200 { "ok": true, "category": "folder.search-history", "rev": 7, "values": { ... } }
```

- 不存在 = `rev: 0, values: {}`（不创建文件）
- category 单值化：**没有按 key 单独读的接口**，category 的体积上限就是为此设的

### POST：写入（批量 op + 期望版本）

```http
POST /api/kv
Content-Type: application/json

{
  "category": "folder.search-history",
  "ifRev": 7,
  "ops": [
    { "op": "set", "key": "global", "value": ["foo"] },
    { "op": "delete", "key": "project:/abs/root" }
  ]
}
→ 200 { "ok": true, "category": "...", "rev": 8, "values": { ... } }
```

- 一次请求的多条 op 在**同一个 revision** 内原子生效
- `ifRev` 可省略（无条件写）；带上时，服务端只有在当前 `rev === ifRev` 才写：

```http
→ 409 { "ok": false, "reason": "rev", "error": "...", "category": "...", "rev": 9, "values": { ... } }
```

客户端拿到 409 的当前快照后**合并本地改动、用新 rev 重试**，而不是重写整个 category。

### POST：清空 category

```http
POST /api/kv { "category": "folder.search-history", "clear": true }
→ 200 { "ok": true, "rev": 10, "values": {} }
```

`clear` 删掉该 category 的全部 key（保留文件与 rev 连续性）。

## 4. 限制与错误

| 项 | 限制 |
|---|---|
| category | `[a-z0-9][a-z0-9._-]{0,63}`（同时是文件名，天然防目录穿越） |
| key | 1–256 字符；禁止 `__proto__` / `constructor` / `prototype` 与控制字符 |
| value | ≤ 16 KiB（JSON UTF-8） |
| category | ≤ 512 个 key、≤ 256 KiB 文件 |
| 单次请求 | ≤ 64 条 op、body ≤ 1 MiB |

| 状态码 | 含义 | 客户端策略 |
|---|---|---|
| 400 | category/key/body/op 非法 | 编码错误，修代码 |
| 403 | 非同源请求（安全门） | 不重试 |
| 409 | `ifRev` 过期 | 用返回的 `rev`/`values` 合并后重试一次 |
| 413 | 值/category/请求超限 | 裁剪数据，或拆 category |
| 415 | 缺 `Content-Type: application/json` | 修请求 |
| 503 | 另一个进程持有该 category 的锁 | 稍后重试（短退避） |

## 5. 推荐用法（客户端）

原则：**本地先写、后台同步、失败降级**。KV 不可用（老宿主没有该路由、网络失败）时功能不能坏。

```js
import { apiUrl } from "./host-shim";

const CATEGORY = "my-ext.ui-prefs";
let rev = null; // 服务端 revision；null = 还没读到

async function load() {
  const r = await fetch(apiUrl(`/api/kv?category=${encodeURIComponent(CATEGORY)}`), { cache: "no-store" });
  if (!r.ok) return null; // 404/403：宿主不支持 → 用本地缓存
  const snapshot = await r.json();
  rev = snapshot.rev;
  return snapshot.values;
}

async function save(ops, merge) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await fetch(apiUrl("/api/kv"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category: CATEGORY, ifRev: rev ?? 0, ops }),
    });
    const data = await r.json().catch(() => null);
    if (r.ok) { rev = data.rev; return data.values; }
    if (r.status === 409 && data) {
      rev = data.rev;
      ops = merge(ops, data.values); // 把服务端的新值合并进来，再试一次
      continue;
    }
    return null; // 413/503/网络：保留本地状态，下次再同步
  }
  return null;
}
```

- **`ifRev: rev ?? 0`**：还没读过时用 0（期望「不存在」）；如果服务端已有数据会得到 409 + 快照，正好走合并分支，不会盲目覆盖。
- **本地仍是即时源**：先写 `localStorage` 或内存态，界面立即可用；GET/POST 都在后台，不阻塞交互。
- **写失败保持 dirty**：下次打开面板/下次写之前先 GET 合并，避免丢改动。
- 需要"追加去重"这类语义时，在客户端合并成完整数组再 `set`；KV 只提供 get/set/delete/clear，不内置业务规则。

## 6. 命名与 schema

- category 用稳定的 `"<域>.<用途>"`：`folder.search-history`、`session.search-history`、`editor.view-prefs`。一个用途一个 category，别把不相关的东西塞进一个文件；域名一旦发布就别改（历史数据跟着 category 走）。
- key 由扩展自己定义（用户 id、项目 root、视图名……）；值里建议带 schema 版本：

```json
{ "v": 1, "items": [] }
```

- 需要演进时读旧值做迁移再写回；KV 不理解你的值，也不做迁移。
- 删除一个 category 只能清空（`clear`）或手动删文件；没有「删 category」接口（保留 rev 可避免其他客户端误判）。

已知 category（搜索历史，代码常量见 `@aiti-ai/ext-shared/search-history-categories`）：

| category | 用在哪 |
|---|---|
| `folder.search-history` | aiti-folder 文件/文档/内容搜索（按项目 + 全局） |
| `session.search-history` | 会话列表搜索共享：侧栏、All Sessions 面板、All Sessions 工具条、会话选择器 |
| `session-viewer` / `session-tags` / `session-workspaces` | 归档消息查看、tag 管理、workspace 管理 |
| `doc-center.search-history` | 文档中心 |
| `app-center` / `extman` / `toolbox` / `prompts` / `codehub` / `channels` / `helper` / `proc-tree` / `git-review` / `plan-first` / `model-wizard` / `ai-usage` | 对应扩展的搜索框（各自独立） |

## 7. 参考实现

- 宿主实现：[`lib/kv-store.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/lib/kv-store.ts)、[`app/api/kv/route.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/app/api/kv/route.ts)
- 消费方：**aiti-folder 搜索历史**（category `folder.search-history`，`global` + `project:<root>` 两类 key；本地 `localStorage` 即时可用，服务端按 `ifRev` 合并）
  - [`search-history.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/aiti-folder/client/src/search-history.ts)（本地模型 + 按项目/全局合并）
  - [`search-history-sync.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/aiti-folder/client/src/search-history-sync.ts)（GET/POST/clear 传输 + 失败降级）
- 第二个消费方：**session-manager 会话搜索**（category `session.search-history`，只有全局列表；共享模块 `@aiti-ai/ext-shared/search-history` + `search-history-sync`）
  - [`use-search-history.ts`](https://github.com/aiti-ai/aiti-ai/blob/main/extensions/session-manager/client/src/sidebar/use-search-history.ts)
- 测试：[`lib/kv-store.test.mjs`](https://github.com/aiti-ai/aiti-ai/blob/main/lib/kv-store.test.mjs)、[`app/api/kv/route.test.mjs`](https://github.com/aiti-ai/aiti-ai/blob/main/app/api/kv/route.test.mjs)