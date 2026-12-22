---
title: 全局搜索（aiti-search-everywhere）
icon: 🔎
ext:
  id: aiti-search-everywhere
  name: 全局搜索
  nameEn: "Search Everywhere"
  description: Pi Web 的统一搜索入口——命令、会话、文件集中在一个居中面板（Ctrl+P 或双击 Shift），融合 IDEA 的范围页签与 VS Code 的前缀操作符
  descriptionEn: "One search box for Pi Web: commands, sessions and files from a centered palette (Ctrl+P or double Shift), blending IDEA-style range tabs with VS Code-style prefixes"
  soul: 一个入口，搜遍整个工作台。
  iconUrl: "/ext-icons/aiti-search-everywhere.svg"
  soulEn: "One entry point, the whole workbench searchable."
  type: aiti-ext
  category: 聊天增强
  version: "0.1.4"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-search-everywhere"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-search-everywhere/ 后 reload
  license: MIT
  tags: [search, quick-open, command-palette, providers]
---

# aiti-search-everywhere

> ❝ **一个入口，搜遍整个工作台。** ❞

![全局搜索 功能面板（真实界面）](/images/zh/extensions/aiti-search-everywhere.png)


pi-web 的全局搜索面板：命令、会话消息、工作区文件、文档、工作项，以及**我发过的提示词**，都集中在一个居中弹层里，IDEA 的范围页签与 VS Code 的前缀操作符是**同一个状态**（点页签和敲前缀效果相同）。

## 打开方式

- **`Ctrl+P`（`⌘P`）**：manifest 声明 `ext.aiti-search-everywhere.open` 的默认键位，由宿主键位注册表分发——可在 aiti-hotkeys 里改绑。
- **`Ctrl+Shift+H`**：打开「提示词历史」范围（`ext.aiti-search-everywhere.openPromptHistory`，同样可改绑）；输入框为空时，右侧 affix 位的历史图标也是同一入口（有内容时该位置是 × 清空按钮，两者互斥）。
- **双击 `Shift`**：键位语法没有纯修饰键，手势由扩展自己监听（400ms 窗口内两次裸 Shift，排除长按、输入法组合和其它修饰键）；feature `doubleShift.enabled` 可关闭。
- **空白区双击 / 双点（2026-12）**：在空白消息区或空输入框上双击（鼠标）或双点（触屏/触控笔）也能打开。鼠标用 500ms 窗口（贴合系统双击习惯），触屏/触控笔为 350ms 且校验两次落点距离（32px）；落在消息、链接、按钮和已输入内容的输入框上不触发；监听只读（不 preventDefault），不影响滚动与选中。
- 也可从 App Center 的命令目录触发同一动作。

## 范围与前缀

| 页签 | 前缀 | 说明 |
|---|---|---|
| 全部 | — | 各来源按组展示摘要（每组默认 5 条） |
| 命令 | `>` | 应用中心命令目录 |
| 会话 | `s ` | 会话消息全文（带空格，避免把标题以 s 开头的会话误判为范围） |
| 提示词 | `p ` | 我发过的消息；输入框下方可切换当前会话 / 全部会话（未归档）/ 已归档，并默认勾选「收藏」并入 aiti-prompts 收藏库 |
| 文件 | `/` | 当前工作区文件索引 |

`Tab` / `Shift+Tab` 在范围间循环，页签点击写入同一个前缀；选定范围后每组上限放宽到 20 条（提示词范围为 500 条）。`?` 打开按键帮助，底部快捷键说明会通过宿主 `pi-web.keybindings` 服务读取**实时键位**（改键、停用后立即更新），并列出双击 `Shift` 手势。提示词范围的「收藏」勾选默认打开，把 aiti-prompts 收藏库里的提示词一起并入结果（取消勾选只看会话历史）。

## 内置来源

- **命令**：消费 `aiti-app-center.commands` 服务，与应用中心/输入框命令候选同一目录。
- **会话**：`/api/sessions/search` 全文搜索（过滤 side 关系的子会话），命中带消息定位信息，回车跳到对应消息。
- **文件**：`/api/file-index` 对当前会话工作区做模糊匹配，文件走文件查看器、目录走文件夹浏览器。
- **提示词**：当前会话走扩展 server 的 `core.readSession`（完整历史，不受 `tail` 限制，倒序）；全部 / 已归档会话只读查询 session-manager 的 FTS5 索引（`PI_SM_INDEX_DB` 优先，只读打开、从不写入或加锁），按 `role='user'` 与归档状态过滤。索引缺失时给出提示，当前会话仍可用。

## provider 服务（可扩展）

内置来源与第三方来源走**同一个公开注册表**，以客户端服务 `aiti-search-everywhere.providers` 暴露：

```ts
interface SearchProvider {
  id: string;
  label: string;
  prefix?: string;      // 范围 id（`>`、`/`、`s `…）；不填只出现在「全部」
  priority?: number;    // 分组顺序，越大越前
  search(ctx: { query: string; signal: AbortSignal; limit: number; cwd?: string; sessionId?: string; scope?: "current" | "all" | "archived" }): Promise<SearchResult[]> | SearchResult[];
  openRecent?(target: unknown): void | Promise<void>;  // 不实现则不进最近列表
}
// SearchResult 额外支持 insert（Ctrl+2 / Ctrl+I 追加进输入框）、multiline（两行标题）、hint（只读提示行）
```

`register(provider)` 返回卸载函数，`list()` / `subscribe(cb)` 供面板订阅；任何扩展都能加一个来源而不用改本扩展。

## 最近打开

空输入时显示上次打开的结果（`localStorage` 键 `aiti-search-everywhere:recent`，最多 8 条，按来源+id 去重，最新在前）；只有实现了 `openRecent` 的来源能进入列表，目标失效时静默丢弃。

## 搜索行为

每次按键一个 `AbortController`（200ms 防抖）取消上一轮请求；各来源 `Promise.allSettled` 隔离失败，慢响应按代次丢弃（过期结果不会覆盖新结果）。

## 键盘

`↑↓` 选择（第一条再按 ↑ 回到输入框） · `PageUp`/`PageDown` 翻页 · `Home`/`End` 跳首尾 · `Enter` 打开 · `Ctrl+2` / `Ctrl+I` 把选中项追加进输入框（文本直接插入，文件插入 `@相对路径`；不发送） · `Tab`/`Shift+Tab` 切范围 · `?` 帮助 · `Esc` 关闭。`Ctrl+2` 被浏览器占用时也接受 `Ctrl+@` 与 `Alt+2`。

依赖宿主会话服务（`pi-web.session` 取当前工作区）与 App Center 命令目录；两者缺席时对应来源为空，面板本身照常可用。
