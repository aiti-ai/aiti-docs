---
title: 新会话面板（aiti-session-draft）
icon: ✎
ext:
  id: aiti-session-draft
  name: 新会话面板
  nameEn: "New Session Pad"
  description: 在旧会话里阅读时继续写下一段提示词 —— 下一个新会话的面板：粘贴截图、Ctrl+Enter 后台新建并继续、或整份移交到完整新会话页
  descriptionEn: "Keep writing the next prompt while reading an old session — a floating/dockable pad for the next new session: paste screenshots, Ctrl+Enter to create & stay in the background, or hand the whole draft to the full new-session page"
  iconUrl: "/ext-icons/aiti-session-draft.svg"
  soul: 你在旧会话里看，它在旁边接着；不用来回切。
  soulEn: "You read in the old session; it keeps the next one ready beside you."
  type: aiti-ext
  category: 聊天增强
  version: "0.1.4"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-session-draft"
  install: |
    # 随 aiti-agent 捆绑；部署到 ~/.pi/web/extensions/aiti-session-draft/ 后 reload
  license: MIT
  tags: [draft, new-session, composer, pad, dock, float]
---

# 新会话面板（aiti-session-draft）

> ❝ **你在旧会话里看，它在旁边接着；不用来回切。** ❞

![新会话面板：浮在会话上继续收集下一条提示词；标题栏可开关“新建时打开面板”，右下角是图片/附件/粘贴按钮](/images/zh/extensions/aiti-session-draft.png)

在旧会话里给「下一个新会话」留一块常驻的写作面。新会话输入框有内容时，只要你点开任意旧会话，草稿就被驻留（`parked-new:<cwd>`）；本扩展把这份驻留草稿显示成可继续编辑的新会话面板，读旧会话和准备下一条提示词互不打断。

草稿不是副本：崩溃恢复、下一个新会话输入框和新会话面板读写的是**同一个驻留槽**。

## 打开与窗口形态

- 输入行 / 工具条的「新会话面板」按钮；宿主「新建」入口（侧栏 New、手机顶栏、`Ctrl+Alt+N`）在新会话面板可用时也优先打开它。
- **浮窗**：拖拽、八向缩放、位置记忆、点按置前（aiti-float 契约）。
- **停靠右栏**（右侧文件 dock 页签）或**停靠左栏**（DockStack 区块，可折叠）。
- **最小化**成小条，保留计数与草稿；**✕ 关闭**窗口时草稿继续驻留，不弹小条。
- **小屏（≤640px）不自动跟随**：新会话没写完就打开旧会话时，新会话面板不会自动弹出（小屏上它是全屏的，会遮住会话）；需要时用面板按钮手动打开。大屏保留自动浮出。
- 刷新后按上次的 cwd / 最小化状态重新接上驻留草稿。

## 能做什么

- **粘贴 / 拖入文字与截图**：Ctrl+V、粘贴按钮或拖放；最多 10 张图，单张 10 MB。
- **工具条按钮**（语音右侧）：图片、附件、粘贴剪贴板。附件与消息框同路径：图片进图片区，其它文件上传到项目的 `.pi-attachments`，再以文件引用形式插回草稿。
- **新建时打开面板**：默认开（ExtMan feature，也可点标题栏的复选框切换）。关掉后「新建」入口回到普通新会话页；手动打开面板、自动跟随以及发送/恢复都不受影响。
- **新建并继续**（`Ctrl/Cmd+Enter`）：不切页、不闪屏。宿主在后台跑与正常新会话同一套管线（preparer、composer gate/hooks、模型/工具选项、服务端检查），成功后清空草稿，新会话面板保持打开。
- **新建并切换**（`Ctrl/Cmd+Shift+Enter`）：打开真正的新会话页并自动提交，回复立即可见。
- **回首页**：全部文字与图片回到新会话输入框，所有选项都能改。
- **选中内容加入**：把选区发给「新会话」（aiti-msg-smart）时同样落到这里。
- **定时发送**：复用宿主的 delayed-send 控件（倒计时 / 指定时间 / 重复规则），到点由计划任务创建会话；定时态下「新建并切换」禁用。
- **顶部工作区 + 选项栏**：顶部是工作区下拉（复用欢迎页的下拉选择，不含上传工作区与分支选择器）；下方选项栏直接复用宿主欢迎页的控件调整模型、推理、后端与「重启不中断」，改动随草稿持久化。草稿未改动时继承当前屏幕上的会话；后台发送时 backend、模型、推理级别、工具预设与 detached 托管也按同一来源继承。
- 输入框右下角：**× 清空**、**🎤 语音输入**（复用 aiti-ai-input 的语音能力）、**🖼 图片**、**📎 附件**、**📋 粘贴**。

## 快捷键

| 动作 | 快捷键 |
|---|---|
| 新建并继续（后台发送，留在当前页） | `Ctrl/Cmd+Enter` |
| 新建并切换（打开新会话页并提交） | `Ctrl/Cmd+Shift+Enter` |
| 粘贴文字 / 截图 | `Ctrl/Cmd+V`（或点粘贴按钮） |

placeholder 会提示这三类入口；以 `/` 或 `!` 开头的草稿属于真正的输入框，只能回首页或新建并切换发送。

## 数据与契约

- **单一真源**：宿主的驻留槽 `parked-new:<cwd>`（存储由 aiti-draft-keeper 拥有）。
- 宿主客户端服务 `pi-web.newSessionDraft`：`get / write / add / openAt / clear / subscribe / openFullPage / sendAndSwitch / sendInBackground / getOptions / subscribeOptions / getWorkspaces / subscribeWorkspaces / capabilities`。
- 扩展客户端服务 `aiti-session-draft.pad`：`add / open / openFor / getState / subscribe`，供其它扩展（如 aiti-msg-smart）路由收集到的内容。
- 输入面标记 `data-composer-surface="aiti-session-draft"`：aiti-ai-input 的候选条与 ghost text 锚定到聚焦的新会话面板输入框。
- 纯客户端扩展，不注册服务端 hook；发送全走宿主服务，不绕 preparer 与检查。

## 依赖与开关

- 必需：pi-web 提供 `pi-web.newSessionDraft` 客户端服务（本仓宿主）。
- 可选增强：`aiti-float`（拖拽/缩放/停靠）、`aiti-draft-keeper`（草稿槽）、`session-manager`（左栏 DockStack）、`aiti-ai-input`（行内联想与语音）。
- **新建时打开面板开关**：ExtMan → New Session Pad → Feature management 里的 `Open pad on New`（默认开）；标题栏复选框是同一设置的快捷入口。
- 关闭方式：扩展管理器停用「新会话面板」；停用后「新建」回到原来的新会话页。

## 已知边界

- 「新建并切换」的 detached 勾选仍取输入页的持久化偏好；托管继承只做在没有可见控件的后台发送路径。
- 以 `/` 或 `!` 开头的草稿不能后台发送（属于真正的输入框）。
- 草稿槽只存文字与图片：附件以 `.pi-attachments` 文件引用的形式进入草稿，真正的文件附件要等新会话页发送时由后端能力决定。
- 没有 `pi-web.newSessionDraft` 服务时降级为面板内本地草稿，不自动弹出。
