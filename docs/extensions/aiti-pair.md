---
title: aiti-pair（设备互连）
icon: 🤝
ext:
  id: aiti-pair
  name: 设备互连
  nameEn: "Device Pairing"
  description: 连同一个桥的设备（手机浏览器 / 其他电脑 / agent 会话 / 注入页面）互发消息、互传文件——带 peer token 与私网门槛的临时通道，文件 TTL 自清
  descriptionEn: "Devices on the same bridge (phone browsers, other computers, agent sessions, injected pages) exchange messages and files over a temporary channel with peer tokens, a private-network gate and TTL cleanup"
  iconUrl: "/ext-icons/aiti-pair.svg"
  soul: 不同设备，同一个桥，就像坐在一起。
  soulEn: "Different devices, one bridge — as if everyone sat in the same room."
  type: aiti-ext
  category: 聊天增强
  version: "0.1.16"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-pair"
  license: MIT
  tags: [pair, devices, chat, file-transfer, bridge, temporary]
---

# 设备互连（aiti-pair）

> ❝ **不同设备，同一个桥，就像坐在一起。** ❞

![设备互连面板：在线与离线设备列表、历史消息与发送框](/images/zh/extensions/aiti-pair.png)



连在同一个桥上的设备——手机浏览器、另一台电脑、agent 会话、被注入的页面——彼此互发消息、互传文件。临时性优先：消息不落盘、文件 1 小时自清、掉线设备 1 小时回收。

## 形态

- 本扩展是 pi-web 载体的**薄壳**：工具条（在「更多」溢出菜单里叫「设备互连」）→ 浮窗面板（遵守 `data-ext-float` 契约，aiti-float 接管拖拽与小屏全屏），面板内懒挂 pair widget。
- **widget 与协议不在本扩展**：来自 aiti-devtools 公共资产 `pair-client.js`（桥 core 的构建产物，协议唯一来源）。运行时动态加载——软依赖，aiti-devtools 未部署时面板给出引导而不是崩溃。
- 可达域 = 本实例内嵌桥的设备集合（与独立桥 8777 是两个岛）。

## 其他入口

| 入口 | 位置 |
|---|---|
| 手机 / 外部浏览器独立页 | 桥 serve 的 `/pair.html`（独立桥 `https://<host>/aiti/pair.html`；pi-web `/api/extensions/aiti-devtools/pair.html`） |
| cockpit 操作台 | 工具条 ✉ 按钮 → 弹层 widget |
| agent（MCP） | `bridge_status`（devices 统一设备视图）+ `aiti_pair_send` / `aiti_pair_file` / `aiti_pair_fetch` |

## 跨桥联邦（默认关）

可达域默认只有单个桥。开启 aiti-devtools 的 `pairFed.enabled` 后，本实例能看到并发消息/文件给**权威桥**（默认 `http://127.0.0.1:8777/aiti`，`pairFed.url` 可配）上的设备（`fed:` 前缀命名空间）；权威桥用户发给「pi-web 桥」设备 = 广播进本桥全部 pair 设备（v1 非对称）。fed 文件下载经权威桥同机直读，跨机部署不可用。

## 安全

- 消息与文件下载需要 peer token（注册时下发，浏览器 localStorage 记忆）。
- 上线 / 发现面双层门槛：桥内私网 gate（`X-Real-IP` 判内网；`AITI_PAIR_PUBLIC=1` 全开、`AITI_PAIR_TOKEN` 注册 token）+ 反向代理对外认证。
- 临时性：消息内存态、文件 TTL 1h、设备掉线 1h 回收。
