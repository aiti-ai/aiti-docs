---
title: Git 历史浏览器（aiti-git-history）
icon: 🕘
ext:
  id: aiti-git-history
  name: Git 历史浏览器
  nameEn: "Git History"
  description: Git 历史浏览器——提交列表（消息/作者/路径/pickaxe 过滤）、文件历史（--follow 重命名跟随）、视口分段 blame、两版本对比、reflog 安全出口（revert / reset-soft）；纯客户端 UI，数据全部走 aiti-git-ops 共享引擎
  descriptionEn: "Git history browser — commit list with filters (message/author/path/pickaxe), file history with rename following (--follow), per-viewport blame, two-ref compare, reflog with safe exits (revert / reset-soft); client-only UI, all data goes through the shared aiti-git-ops engine"
  iconUrl: "/ext-icons/aiti-git-history.svg"
  soulEn: "History is a safety net, not a minefield — look back freely, step back safely."
  soul: 历史是安全网不是雷区——放心回看，安全回头。
  type: aiti-ext
  category: Git 工具
  version: "0.1.5"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-git-history"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-git-history/ 后 reload
  license: MIT
  tags: [git, history, blame, reflog, compare]
---

# aiti-git-history · Git 历史浏览器

![Git 历史页：提交列表与筛选栏，文件历史、Blame、Compare、Reflog 页签](/images/zh/extensions/aiti-git-history.png)

纯客户端 UI 扩展：本扩展内**没有任何 git 逻辑**，每一次读/写都走 `aiti-git-ops` 共享引擎的 REST（`/api/extensions/aiti-git-ops/git/*`）。引擎缺席时页面只显示引导空态，其余一切不受影响（`optionalDependsOn` 软依赖）。

## 五个视图

- **提交（Commits）**：提交列表 + 过滤器——ref（默认 HEAD）、作者、路径（文件或目录）、提交信息包含、`-S` pickaxe（慢）、since/until；分页「加载更多」；点提交展开变更文件清单，文件可直达文件历史/blame
- **文件历史**：单文件历史，`--follow` 跟随重命名
- **Blame**：按视口分段加载（滚到哪加载哪，不整文件一次拉）；二进制文件跳过
- **对比（Compare）**：任意两 ref（分支/tag/commit）互比，可交换两侧；`HEAD~1 ↔ HEAD` 快捷对比；差异可「送去 Review」直开 aiti-git-review
- **Reflog**：HEAD 移动记录——revert / reset 背后的安全网；每行可「在此建分支」「软回退到此」

## 安全写入

- 写操作只提供 **revert**（追加 revert 提交，不改写历史、不自动 push）与 **reset --soft / --mixed**（工作区可保、暂存区可选清；可经 reflog 恢复）
- **刻意不提供 `--hard`**；全部写经引擎审计（`state/aiti-git-ops/git-ops.jsonl`），与 folder / session-manager 的写出口同一套白名单与串行队列
- 已加载行内的快速过滤为纯客户端（输入即筛），不触发新的 git 进程

## 入口

- **工具栏 History 按钮** → 全页浏览器（pages slot）
- **client 服务** `aiti-git-history.open`（`{ cwd, ref?, path? }`）：aiti-folder 的 git 菜单等消费方按需直开某仓库/文件的历史
- 懒扩展（`clientImmediately: false`）：第一次打开才物化，不占首屏
