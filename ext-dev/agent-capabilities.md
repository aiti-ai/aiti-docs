<!-- canonical: https://aiti.pw/ext-dev/agent-capabilities.html -->

# Agent 能力矩阵（会话后端）

pi-web 的会话后端（`aiti-ai` 仓的 `extensions/aiti-*-agent`）通过 `SessionCapabilities`
声明自己支持哪些操作。宿主和前端只依据声明决定按钮与降级路径，不在代码里按 agent 名字分支。

本页由 `aiti-ai/scripts/audit-agent-capabilities.mjs --matrix` 的审计结果整理，人工编辑。

## 能力分类

| 分类 | 能力 |
|---|---|
| 会话读写 | `getMessages` `contextUsage` `getUsage` |
| 模型 | `setModel` `setThinkingLevel` `listModels` `gateway` |
| 输入 | `steer` `followUp` `fileAttachments` |
| 队列 | `queueManage` `steerQueueManage` |
| 分叉/回退 | `fork` `forkSession` `forkFileBranch` `forkRebindHandoff` `rewind`（由宿主映射） |
| 会话管理 | `renameSession` `compact` `deleteSession` `navigateTree` |
| 工具 | `executeBash` `listTools` `setActiveTools` `taskList` |
| 权限/交互 | `respondInteraction` `setPermissionMode` `respondProviderHeaders` |
| 扩展 UI | `customUiResult` `customUiMessage` `extensionUiInput` |
| 子 agent | `subagents` |

## 后端矩阵（摘要）

| 后端 | 协议 | 主要能力 | 运行时门控 |
|---|---|---|---|
| pi（`aiti-pi-agent`） | pi JSONL-RPC | steer、fork、compact、rewind、bash、扩展 UI | 运行时注入决定 navigateTree 等 |
| omp（`aiti-omp-agent`） | pi JSONL-RPC | 同 pi + contextUsage、工具列表、子 agent | 同上 |
| Claude Code | stream-json | 交互审批、上下文用量、工具/命令、图片 | — |
| Codex | app-server | 上下文用量、模型、图片、队列 | — |
| Cursor CLI | print/ACP | 模型、权限模式、队列 | — |
| Qoder | ACP | 交互审批、`taskList`、压缩、权限模式 | `steer`（ACP 探针）、`compact`（CLI 探针） |
| ZCode | app-server / oneshot | steer、交互审批、权限模式、provider 头 | `fork`（仅 app-server） |
| CodeBuddy | stream-json | 交互审批、工具/命令、权限模式 | exec 档无审批 |
| 通用 ACP（`aiti-acp-agent`） | ACP | 权限、模型、命令、队列、图片（按宿主） | 按宿主 `initialize` 收敛 |

## 门控（gates）

门控是「能力默认关闭、由探针或传输方式决定」的声明，纯文档，不参与运行时判定：

- Qoder：`steer` 需要 ACP 实跑探针通过；`compact` 在 CLI 明确拒绝时关闭。
- ZCode：`fork` 只在 `app-server` 传输上开放。

## 交互请求契约

所有「需要用户应答」的请求统一为 `interaction_request`：

```ts
{
  type: "interaction_request",
  requestId: string,
  kind: "tool_auth" | "ask_user" | "plan_approval" | "open_url" | "generic",
  capability: "respondInteraction",
  toolName?: string,
  input?: unknown,
  questions?: Question[],
  options?: Option[],
  plan?: string,
  url?: string,
  launchUrl?: string,
}
```

答案经 `respondInteraction` 回灌；共享层负责把答案换算成各家线协议需要的
`updatedInput` / optionId。未决请求会落 sidecar 并在订阅时重放，避免刷新后卡片消失而
agent 永久等待。
