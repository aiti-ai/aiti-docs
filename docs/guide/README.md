---
title: 指南
icon: 🧭
description: aiti 指南总览
---

# 指南

了解 aiti 是什么、为什么、怎么用。

| 文档 | 内容 |
|---|---|
| [安装](/guide/install.md) | 安装 aiti Web 工作台：npm / 一键脚本 / PowerShell / Docker 四种方式 |
| [项目起源](/guide/origin.md) | aiti 怎么来的：从其它 AI agent 到 pi-web，再到自己发版 |
| [什么是 aiti](/guide/what-is-aiti.md) | 定位、品牌、三条主线、与 pi/pi-web 的关系 |
| [为什么选 Web 工作台](/guide/why-aiti-agent.md) | ⚖️ 五种 AI 编程形态横向对比（Web / IDE / CLI / 桌面 / CLI 兼容 Web）：后台运行、detached、小屏、统计、工具链逐项对照 |
| [开发血缘](/guide/lineage.md) | 🧬 AI 改动的全链路溯源：会话、方案、操作、采认五维血缘，可归因可回滚 |
| [架构](/guide/architecture.md) | 分层架构、注入链路、桥链路、端到端数据流 |
| [扩展服务与跨扩展调用规范](/guide/ext-services.md) | 🔌 ctx.services 定位器：怎么提供/消费/降级；全局量红线（写扩展必读） |
| [扩展数据与存储规范](/guide/ext-data.md) | 💾 三层数据模型 config/state/cache：判定决策树、行为契约、迁移铁律、保护矩阵（写扩展必读） |
| [.ppt.html 演示格式规范](/guide/ppt-html-spec.md) | 📐 HTML 演示工程文件格式：deck 标记、AI 注释、`.slide` 契约、转换白名单、旁白与工具链 |
| [懒加载契约](/guide/ext-lazy-loading.md) | 两段式转换：薄 entry 常驻 + 重 UI 按需物化 |
| [扩展开发手册](/ext-dev/) | 🔧 完整手册：从零教程 / 契约与 API 参考 / 插槽全表 / feature / AI 集成 / 部署发布 |
| [快速开始（aiti-agent 工作台）](/guide/quick-start.md) | 工作台快速上手：安装 → 启动 → 首启配置 → 日常入口 |
| [本地开发与一键启动](/guide/local-dev.md) | 🛠️ 克隆仓库后一条命令跑起来：扩展原位加载、边改边生效；dev / 编译运行两种模式 |
| [devtools 快速开始](/devtools/quick-start.md) | 5 分钟跑通「AI 操作页面」：注入 → 起桥 → 接 AI（调试工具链主线，详见 [/devtools/](/devtools/)） |
| [MCP 桥](/guide/mcp/) | 让任意 AI agent 操作页面、与用户协作（Server / 会话 / 接入 agent / cockpit） |
