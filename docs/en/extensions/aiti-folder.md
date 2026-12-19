---
title: Folder Browser (aiti-folder)
icon: 📂
description: fileViewer folder take-over + pathPicker directory picker — browse / delete to trash + git toolbar, nested-repo commits and grouped commit plans (soft-depends on aiti-git-ops)
---

# aiti-folder

> ❝ **The directory tree is not the end of navigation — it is the start of action.** ❞

![Files, @mentions and diffs](/images/en/extensions/aiti-folder.png)


pi-web folder browser extension:

- **fileViewer folder slot take-over**: directory-type entries are rendered and browsed by the extension component
- **pathPicker**: generic directory picker (reused by other extensions to pick paths)
- **Trash deletion**: deletion goes through the `trash` library into the system trash — recoverable, no panic
- **git toolbar (GitBar)**: soft-depends on aiti-git-ops (the whole bar hides when the engine is absent) — ⎇ branch chip (shared BranchPanel) · ↑↓ ahead/behind sync (SyncBar confirmation flow) · ✎ manual commit (check → stage → commit) · per-line stage/unstage/discard; subscribes to the `aiti-git-ops:changed:*` topic for zero-polling refresh
- **Grouped commit plans (git-plan)**: heuristic grouping (directory clustering / type rules / status modifiers) + local preference learning + AI refinement and AI commit messages (relayed via aiti-git-review.aiReview); plans are stored in the state tier and executed directly through the engine `/git/plan/execute` (breakpoints / rollback)
- **Commit dialog repository switcher (2026-12)**: the `⎇ repo branch` chip at the top of the manual-commit and grouped-commit-plan dialogs switches the repository being committed to — sub-repositories of the current repo first, then sibling repositories (parent directory / workspace cwd), working directories (recent session cwds, 30 shown by default, the filter searches all) and Browse folder. A picked directory is resolved through the git-ops engine to its repository toplevel (a non-repository is reported in place and the picker stays open). After a switch the file list / staged pre-check / commit rules / AI generation restart for the new repo, the message draft is kept per repo, and a one-click row returns to the original repository; a switched repository keeps refreshing on engine change events.
- **Repository init and remotes (2026-12)**: the root GitBar offers Git Init for folders outside any repository (bare-repo-safe detection, refuses an existing `.git`, optional initial branch); the remote management dialog lists, adds, renames, sets fetch/push URLs, removes and fetches a single remote (URL validation, credentials redacted); Pull/Push reuse the graph confirmation dialog and run scoped to `<remote>/<branch>`.
- **Nested repositories (nested git)**: child directories carrying their own `.git` (standalone repo / submodule / worktree) show an always-visible `⎇ branch ·N` chip on their row — click it to toggle the inline changes panel (GitBar + staged/worktree buckets, all scoped to the nested directory: stage/discard/commit/group-commit independently); the expanded fused header row = chip + ↑↓ sync counts + hover action row (group/☰/commit) + a `…` more menu (branch panel / Git Review / refresh this repo / open as folder tab / terminal / new window / collapse changes); a per-row hover refresh button refreshes only that subtree; nested dirty files merge into file badges and ancestor dots; detection scans one level when a directory expands (TTL cache — deeper repos surface naturally as you expand), falling back to a read-only view when the engine is absent
- **File operations**: new file/folder (409 when it already exists), nested upload (single file 25MB / total 100MB), rename/move (EXDEV cross-device = copy + source into trash) / copy, directory tar.gz streaming download (5-minute ticket to prevent path leaks), open a terminal in a directory, reveal in the OS file manager (a directory opens itself, an entry opens its folder selected), entry-info, doc-search (proxies aiti-doc-center FTS5 with `<mark>` highlighting); all write paths go through unified realpath checks to prevent symlink escape
- **Tree info column (2026-12)**: file rows show size and modified time (served by the host's `/api/files` listing; narrow rows keep the size only); touch devices keep the long-press row menu
- **Per-root show-ignored (2026-12)**: one independent switch per root directory (`pi:folder:show-ignored`, synced across tabs via the storage event) — toggled from the dock block header's eye menu or a plain folder tab's ⋯ menu; when on, listing requests include ignored entries and they render dimmed
