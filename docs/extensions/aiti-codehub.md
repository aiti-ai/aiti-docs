---
title: aiti-codehub（研发平台）
icon: 🗂️
ext:
  id: aiti-codehub
  name: 研发平台
  nameEn: "CodeHub"
  description: 云效 / GitHub / Gitee / GitLab / CODING / AtomGit｜GitCode / CNB / Gitea / Bitbucket 的工作项与代码库统一入口——工作项搜索 / 详情 / 评论、仓库与分支、克隆到工作区、建合并请求；多账号；AI 工具 + skills
  descriptionEn: "CodeHub — one hub for work items and repositories across Yunxiao, GitHub, Gitee, GitLab, CODING, AtomGit|GitCode, CNB, Gitea/Forgejo and Bitbucket: search / detail / comments, repositories and branches, clone into a workspace, merge requests; multi-account; AI tools + skills"
  iconUrl: "/ext-icons/aiti-codehub.svg"
  soul: 需求、分支、会话，在同一个地方。
  soulEn: "Requirements, branches and sessions in one place."
  type: extension
  category: 研发协作
  version: "0.2.5"
  status: active
  # Broken published versions, each with its own cause. aiti-extman reads this catalog at startup
  # and replaces a matching install with `fixedIn` (the shared-deps reconcile never upgrades a
  # version that already satisfies its range, so this is the only path that reaches such installs).
  brokenVersions:
    - version: "0.1.6"
      reason: "工作项面板打开即抛 ReferenceError：workitems.tsx 使用 apiUrl 但未 import（bundle 里没有绑定）。"
  fixedIn: "0.1.7"
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-codehub"
  license: MIT
  tags: [codehub, workitem, yunxiao, github, gitee, gitlab, coding, atomgit, gitcode, cnb, gitea, forgejo, bitbucket, repository, multi-account, agent]
---

# aiti-codehub（研发平台）

> ❝ **需求、分支、会话，在同一个地方。** ❞

![工作项 功能面板（真实界面）](/images/zh/extensions/aiti-codehub.png)


把研发平台的工作项与代码库收进工作台：不用在浏览器、IDE、会话之间来回找「这个需求对应哪个分支、哪次对话」。

## 两个面

- **工作项**：云效项目 / 工作项（搜索、筛选、详情、评论、自定义字段）；CODING 项目协同（需求 / 缺陷 / 任务 / 史诗，项目维度）；GitHub / Gitee / AtomGit｜GitCode / CNB / Gitea｜Forgejo / Bitbucket issues（仓库维度，列表 / 详情 / 评论）。富文本与 Markdown 描述正常渲染，云效工作项里的图片与附件经扩展代理，PAT 不进浏览器。
- **代码库**：代码组 / 组织 → 仓库 → 分支；收藏、克隆地址；从「获取工作区」直接克隆（走 `aiti-quickstart` 的 clone 引擎）；云效 / CODING 可创建合并请求。

两个面默认停右栏，可浮窗或移到左栏；「最近」跟随工作项面，「设置」共享。

## 多账号

同一平台可加多个账号（个人 + 工作 + 机器人）：默认账号沿用平台 id，其余为 `github~work` 这种稳定 id；每个账号独立凭据、收藏、最近与缓存，别名可改。GitHub 还能复用本机 `gh` CLI 的登录态。

## AI 与工作区

- `aiti_codehub_*` 工具：查工作项、读仓库 / 分支、按模板建分支；建合并请求等写操作默认关闭（需显式开启）。
- 三个 skills 供 AI 按需阅读；工作项可复制模板、写入提交框、发送到当前或新会话。
- 克隆出现在「获取工作区」的「代码托管」来源页签，克隆完直接开新会话。

## 平台与鉴权

| 平台 | 鉴权 | 工作项 | 代码 | 合并请求 |
|---|---|---|---|---|
| 云效 | PAT + OAuth（DCR + PKCE，零配置） | 项目 / 工作项 | 代码组 / 仓库 / 分支 | 创建 |
| GitHub | PAT + device code + 本机 `gh` | issues | 组织 / 仓库 / 分支 | 只读 |
| Gitee | PAT | issues | 组织 / 仓库 / 分支 | 只读 |
| GitLab | PAT + device code（17.1+） | issues | 组 / 仓库 / 分支 | 只读 |
| CODING | PAT | 项目 / 需求 / 缺陷 / 任务 / 史诗 | 项目 / 仓库 / 分支 | 创建 |
| AtomGit｜GitCode | PAT | issues | 组织 / 仓库 / 分支 | 只读 |
| CNB | PAT | issues | 组织 / 仓库 / 分支 | 只读 |
| Gitea / Forgejo | PAT（自建实例） | issues | 组织 / 仓库 / 分支 | 只读 |
| Bitbucket | PAT（账号 + API token） | issues | 工作区 / 仓库 / 分支 | 只读 |

自建 GitLab / GitHub Enterprise / Gitea / Forgejo 可配 `baseUrl`；AtomGit 与 GitCode 共用一套 API（2025 年底合并，账号互通，默认 api.atomgit.com，可切 api.gitcode.com）。

## 安装

随 **aiti-agent**（`@aiti-ai/pi-web`）发行版捆绑（npm 包 / release 归档 / docker 镜像均内置）——在工作台内的扩展管理器（ExtMan / 应用中心）启用即可。独立 npm 包暂未上架。

手动安装：把本包放到 `~/.pi/web/extensions/aiti-codehub/` 并 reload。凭据存服务端 `config/providers/<id>.json`（0600），接口不回显。
