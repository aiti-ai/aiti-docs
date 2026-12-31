<!-- canonical: https://aiti.pw/en/ext-dev/agent-capabilities.html -->

# Agent capability matrix (session backends)

Session backends in pi-web (the `extensions/aiti-*-agent` packages in `aiti-ai`) declare what they
can do through `SessionCapabilities`. The host and the frontend read those declarations to decide
which controls to offer and how to degrade; they never branch on an agent's name.

This page is edited by hand from the audit output of
`aiti-ai/scripts/audit-agent-capabilities.mjs --matrix`.

## Capability groups

| Group | Capabilities |
|---|---|
| Session reads | `getMessages` `contextUsage` `getUsage` |
| Model | `setModel` `setThinkingLevel` `listModels` `gateway` |
| Input | `steer` `followUp` `fileAttachments` |
| Queue | `queueManage` `steerQueueManage` |
| Fork / rewind | `fork` `forkSession` `forkFileBranch` `forkRebindHandoff` `rewind` (host-mapped) |
| Session management | `renameSession` `compact` `deleteSession` `navigateTree` |
| Tools | `executeBash` `listTools` `setActiveTools` `taskList` |
| Permission / interaction | `respondInteraction` `setPermissionMode` `respondProviderHeaders` |
| Extension UI | `customUiResult` `customUiMessage` `extensionUiInput` |
| Subagents | `subagents` |

## Backend matrix (summary)

| Backend | Protocol | Main capabilities | Runtime gates |
|---|---|---|---|
| pi (`aiti-pi-agent`) | pi JSONL-RPC | steer, fork, compact, rewind, bash, extension UI | runtime injection decides e.g. navigateTree |
| omp (`aiti-omp-agent`) | pi JSONL-RPC | as pi + contextUsage, tool list, subagents | same |
| Claude Code | stream-json | interactive approvals, context usage, tools/commands, images | — |
| Codex | app-server | context usage, model, images, queue | — |
| Cursor CLI | print/ACP | model, permission mode, queue | — |
| Qoder | ACP | interactive approvals, `taskList`, compaction, permission mode | `steer` (ACP probe), `compact` (CLI probe) |
| ZCode | app-server / oneshot | steer, interactive approvals, permission mode, provider headers | `fork` (app-server only) |
| CodeBuddy | stream-json | interactive approvals, tools/commands, permission mode | no approvals in exec mode |
| Generic ACP (`aiti-acp-agent`) | ACP | permissions, model, commands, queue, images (per host) | narrowed by the host's `initialize` |

## Gates

A gate is a declaration that a capability is off by default and decided by a probe or by the
transport. Gates are documentation only; they do not take part in runtime decisions:

- Qoder: `steer` needs a live ACP probe to pass; `compact` is turned off when the CLI refuses it.
- ZCode: `fork` is only available on the `app-server` transport.

## Interaction request contract

Every request that needs a user answer is one `interaction_request`:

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

Answers go back through `respondInteraction`; the shared layer converts them into whatever the
agent's wire protocol needs (`updatedInput`, option ids). Pending requests are persisted to a
sidecar and replayed on subscribe, so a page refresh cannot leave the agent waiting forever.
