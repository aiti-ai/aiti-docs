---
title: 文件夹浏览器（aiti-folder）
icon: 📂
ext:
  id: aiti-folder
  name: 文件夹浏览器
  nameEn: "Folder Browser"
  description: fileViewer folder 接管 + pathPicker 目录选择器 —— 浏览/回收站删除 + git 工具条、嵌套仓库独立提交与分组提交计划（软依赖 aiti-git-ops）
  descriptionEn: "fileViewer folder take-over + pathPicker directory picker — browse / delete to trash + git toolbar, nested-repo commits and grouped commit plans (soft-depends on aiti-git-ops)"
  iconUrl: "/ext-icons/aiti-folder.svg"
  soulEn: "The directory tree is not the end of navigation — it is the start of action."
  soul: 目录树不是导航的终点，是操作的起点。
  type: aiti-ext
  category: 开发工具
  version: "0.1.33"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-folder"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-folder/ 后 reload
  license: MIT
  tags: [folder, file-viewer, path-picker, trash, git, nested-git]
---

# aiti-folder

> ❝ **目录树不是导航的终点，是操作的起点。** ❞

![文件浏览、@ 引用与 Diff 演示](/images/zh/extensions/aiti-folder.png)


pi-web 文件夹浏览器扩展：

- **fileViewer folder slot 接管**：目录类型由扩展组件渲染浏览
- **pathPicker**：通用目录选择器（其他扩展选路径复用）
- **回收站删除**：删除走 `trash` 库进系统回收站，可恢复不惊魂
- **git 工具条（GitBar）**：软依赖 aiti-git-ops（引擎缺席整条隐藏）——⎇ 分支 chip（共享 BranchPanel）· ↑↓ ahead/behind 同步（SyncBar 确认流）· ✎ 手动提交（勾选→stage→commit）· 行级 stage/unstage/discard；订阅 `aiti-git-ops:changed:*` topic 零轮询刷新
- **分组提交计划（git-plan）**：启发式分组（目录聚类/类型规则/状态修饰）+ 本地偏好学习 + AI 精修与 AI 提交信息（中继 aiti-git-review.aiReview）；计划存 state 层，执行直调引擎 `/git/plan/execute`（断点/回滚）
- **提交弹窗仓库切换（2026-12）**：手动提交 / 分组提交计划弹窗顶部的 `⎇ 仓库名 分支` 芯片可直接切换要提交的仓库——按优先级列出当前仓的**子仓**、周围目录（父目录 / 工作区 cwd）的**同级仓库**、**工作目录**（最近会话 cwd，默认显示最近 30 条，筛选时全量搜索），以及「浏览文件夹」；选中的目录先经 git-ops 引擎解析到仓库顶层（非仓库目录就地提示，选择器不关）。切换后文件列表 / 暂存预选 / 提交规则 / AI 生成按新仓重来，消息草稿按仓保留，可一键「回到」原仓；切过去的仓库同样跟随引擎变更事件实时刷新。
- **仓库初始化与远端（2026-12）**：根目录 GitBar 在非仓库目录提供「Git Init」（bare 安全检测、已有 `.git` 拒绝、可选初始分支）；远端管理对话框支持列出/添加/改名/设置 fetch·push URL/删除/单独 fetch 一个远端（URL 校验、凭据脱敏）；Pull/Push 复用图谱确认框并按 `<remote>/<branch>` 作用域执行。
- **嵌套仓库（nested git）**：树中含自有 `.git` 的子目录（独立仓库 / submodule / worktree）行上常显 `⎇ 分支 ·N` chip，点开内嵌变更区（GitBar + 已暂存/工作区两桶，全部以嵌套目录为作用域——stage/discard/提交/分组提交独立进行）；展开态融合头行 = chip + ↑↓ 同步计数 + hover 动作排（分组/☰/提交）+ `…` 更多菜单（分支面板 / Git Review / 刷新本仓 / 打开为独立文件夹标签页 / 终端 / 新窗口 / 收起变更区）；目录行 hover 单刷钮只刷本子树；嵌套脏文件归并进文件徽标与祖先黄点；检测在目录展开时做一层扫描（TTL 缓存，更深的仓随展开自然发现），引擎缺席降级只读视图
- **文件操作**：新建文件/文件夹（已存在 409）、嵌套上传（单文件 25MB/总 100MB）、重命名/移动（EXDEV 跨设备=复制+源入回收站）/复制、目录 tar.gz 流式下载（5 分钟票据防路径泄露）、目录开终端、在系统文件管理器中打开（目录=打开自身，文件=打开所在目录并选中）、entry-info、doc-search（代理 aiti-doc-center FTS5 带 `<mark>` 高亮）；写路径统一 realpath 校验防 symlink 逃逸
- **目录树信息列（2026-12）**：文件行显示大小与修改时间（数据来自宿主 `/api/files` 列表；窄行只留大小），触摸设备长按行恢复行菜单
- **按根显示忽略项（2026-12）**：每个根目录一个独立开关（`pi:folder:show-ignored`，多标签页经 storage 事件同步）——dock 区块头部菜单的眼睛、普通文件夹标签页的 ⋯ 菜单都可切换；开启后列表请求带忽略项，被忽略的条目置灰显示
- **搜索（文件 / 文档 / 内容）**：文件索引模糊搜索、doc-center 文档全文、ripgrep 内容搜索（智能大小写、尊重 .gitignore、跳过 node_modules/.git/超大文件）；内容命中直接跳到对应行；**搜索历史按项目 + 全局各记一份**——本地即时、宿主 `/api/kv` 跨浏览器同步，↑/↓ 快速切换、时钟列表选择、单条删除/清空（[通用 KV 契约](/ext-dev/kv.md)）
