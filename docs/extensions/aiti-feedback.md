---
title: aiti-feedback（报告问题）
icon: 💬
ext:
  id: aiti-feedback
  name: 报告问题
  nameEn: "Report a Problem"
  description: 在界面里直接写反馈——弹窗实时预览脱敏后的最终内容，一键打开预填好的 GitHub issue；零 token、零服务端，会话内容永不自动读取
  descriptionEn: "File feedback from inside the UI — the dialog previews the sanitized final text and opens a prefilled GitHub issue; zero tokens, zero server, session content never read automatically"
  iconUrl: "/ext-icons/aiti-feedback.svg"
  soul: 提交反馈不该先让人贴一屏日志再脱敏。
  soulEn: "Reporting a problem should not start with pasting logs and scrubbing them by hand."
  type: aiti-ext
  category: 系统与管理
  version: "0.1.8"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-feedback"
  license: MIT
  tags: [feedback, issue, github, privacy, sanitize]
---

# 报告问题（aiti-feedback）

> ❝ **提交反馈不该先让人贴一屏日志再脱敏。** ❞

![报告问题 功能面板（真实界面）](/images/zh/extensions/aiti-feedback.png)


工具条「报告问题」→ 弹窗表单（类型 / 标题 / 描述 / 复现步骤 / 可选的会话上下文粘贴框）→ 右侧实时预览**已脱敏的最终内容** → 一键打开预填好的 GitHub issue。用户自己登录 GitHub，点提交即可。

## 隐私模型

- **预览即最终内容**：内部域名、内网 IP、内部仓名、路径与常见 token 形态在预览里都已变成占位符——所见即所提交。
- **环境信息默认附带、可关闭**：UA / 平台 / 语言 / 页面路径（剥离 query），不含任何会话内容。
- **会话内容永不自动读取**：只有一个自愿粘贴框，粘贴内容同样过脱敏。
- **超长兜底**：GitHub 预填超长时自动截断，并把全文写入剪贴板。
- **无后端**：纯客户端扩展，不签发 token、不经服务端转发。

## 界面

| 区域 | 内容 |
|---|---|
| 类型 | 问题 / 建议 / 其他 |
| 必填 | 描述（标题可选，一句话摘要） |
| 可选 | 复现步骤、会话上下文粘贴、联系方式（公开可见） |
| 预览 | 脱敏后的 markdown 全文 + 复制全文 |
| 动作 | 前往 GitHub 提交（预填 issue） |
