---
title: aiti-codehub-joplin（Joplin 工作项）
icon: 📓
ext:
  id: aiti-codehub-joplin
  name: Joplin 工作项
  nameEn: "Codehub Joplin"
  description: 把 Joplin 笔记本 / 笔记 / todo 接入 aiti-codehub 工作项面板——独立第三方 provider 插件，运行时注册，走 Joplin Web Clipper API（只读）
  descriptionEn: "Joplin notebooks / notes / todos as work items in aiti-codehub — a standalone third-party provider plugin registered at runtime via the Joplin Web Clipper API (read-only)"
  iconUrl: "/ext-icons/aiti-codehub-joplin.svg"
  soul: 笔记即待办，待办进面板。
  soulEn: "Notes are todos; todos belong on the board."
  type: extension
  category: 研发协作
  version: "0.1.5"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-codehub-joplin"
  license: MIT
  tags: [codehub, workitem, joplin, notes, todo, web-clipper, provider-plugin]
---

# aiti-codehub-joplin · Joplin 工作项插件

> ❝ **笔记即待办，待办进面板。** ❞

![Joplin 接入 CodeHub 工作项：Provider 选 Joplin（Demo notes），notebook 作为 scope，笔记与待办按更新时间列出](/images/zh/extensions/aiti-codehub-joplin.png)


把 Joplin 变成 aiti-codehub 的一个工作项平台：笔记本就是项目，笔记和 todo 就是工作项——在同一个面板里跟 GitHub issues、云效需求一起看，AI 工具（`aiti_codehub_*`）也能直接查。

## 它是什么

aiti-codehub 开放了运行时注册服务（`aiti-codehub.provider`），平台可以**作为独立扩展**接入，不改 aiti-codehub 一行代码。本插件就是这条第三方路径的参考实现：

- 零 client bundle 的纯服务端扩展，向 aiti-codehub 注册只读 `joplin` provider；
- 走 Joplin **Web Clipper API**（桌面端本机回环服务，默认 `http://127.0.0.1:41184`）；
- 启动顺序经扩展服务总线处理（`require` + `onChange`，零轮询）；aiti-codehub 缺席时插件闲置，任一侧 reload 自动重挂。

## 映射

| codehub 概念 | Joplin |
|---|---|
| 工作项范围（项目） | 笔记本（`GET /folders`，层级标签「父 / 子」），外加虚拟「全部笔记」范围 |
| 工作项 | 笔记 `type: note` / 待办 `type: todo` |
| 状态 | `is_todo && todo_completed > 0` → 已完成，否则打开 |
| 描述 | 笔记正文 Markdown；HTML 笔记按净化富文本渲染 |
| 标签 / 附加字段 | 笔记标签、来源 URL、截止日期 |
| 打开链接 | `joplin://x-callback-url/openNote?id=…` 深链唤起桌面端 |
| 树徽章 | 打开数 + 上次已读以来的变化（每范围封顶 1000） |
| 过滤器 | 关键词（全部笔记范围走 Joplin 搜索引擎）、状态、排除已完成 |

## 配置

1. **Joplin 桌面端**：`工具 > 选项 > Web Clipper`——开启服务并复制 token。
2. **aiti-codehub 设置**：添加 **Joplin** 平台，粘贴 token，测试连接。

API 地址仅允许回环（改端口可以，远程 Joplin Server 是另一套协议，不支持）。

## 边界

- 设计上**只读**：勾完成 / 建笔记请在 Joplin 里做（codehub 工作项契约无写路径）。
- 指定笔记本内的关键词搜索是页内本地过滤（best-effort）。
- 笔记内资源引用（`:/<id>` 图片）本版不做代理。

## 安全

- token 只存服务端（`providers/joplin.json`，0600），API 不回显、错误信息先脱敏。
- Joplin 只接受 URL query 形式的 token，插件在单一出口注入并在每条错误里脱敏。

## 依赖与降级

- `dependsOn: aiti-codehub`——缺席时插件闲置（服务总线标准降级语义），面板自动少一个平台，无残留副作用。
- 已配置的实例数据保留在 aiti-codehub 侧，重装插件即恢复。
