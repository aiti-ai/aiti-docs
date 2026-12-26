# aiti-docs

aiti 官方文档站 —— 以 **pi** 为引擎的个人 AI 开发工作台与本地调试注入生态。

- 官网：<https://aiti.pw>
- GitHub：<https://github.com/aiti-ai>
- npm scope：`@aiti-ai/*`

## 内容

| 目录 | 内容 |
|---|---|
| `docs/products/` | **产品矩阵**：aiti-agent / aiti-devtools 系列 / aiti-mcp-bridge 系列 / IDE 插件 |
| `docs/guide/` | 指南：概念、架构、快速开始 |
| `docs/devtools/` | aiti-devtools 使用文档（注入、插件、命令集） |
| `docs/mcp-bridge/` | MCP 桥文档（server、会话、AI agent 接入） |
| `docs/ide/` | IDE 插件文档（vscode / idea） |
| `docs/roadmaps/` | **整体规划**（master-plan）与产品路线图 |

## 开发

```bash
pnpm install
pnpm docs:dev      # http://localhost:8082
pnpm docs:build    # 产物在 docs/.vuepress/dist
```

## 配置说明

核心配置参照 `justdb/justdb-docs` 的 VuePress 结构（`docs/.vuepress/config.ts` + `theme.ts` + navbar/sidebar 拆分），使用 `vuepress-theme-hope`，含 Mermaid、代码高亮、全文搜索（slimsearch）、SEO 插件。

## SEO 与 AI 可发现性

- 每页输出 canonical、`hreflang`（自引用 + 对端语言 + `x-default`）、Open Graph / Twitter 卡片与 JSON-LD（`SoftwareApplication` / `Article` / `BreadcrumbList` / `WebSite` + `Organization`），中英扩展页均带本地化的 `SoftwareApplication`。
- 构建产物包含 `robots.txt`（AI 搜索/抓取机器人全部允许）、`sitemap.xml`、`llms.txt`（双语索引 + 机器可读端点）、`llms-full.txt`（全量文档 Markdown 语料）与逐页 `.md` 镜像（`<page>.md`，页头带 `<link rel="alternate" type="text/markdown">`）。
- `llms.txt` / `llms-full.txt` / `.md` 镜像与 `robots.txt` 均在构建期生成/复制到 `docs/.vuepress/dist/`，`edgeone.json` 为 `.md` / `.txt` 配置了正确 MIME 与缓存头。

## 部署

推送到 `main` 后由 `.github/workflows/deploy.yml` 自动构建并发布到两个目标（同一份构建）：

| 目标 | 入口 | 说明 |
|---|---|---|
| EdgeOne Makers | <https://aiti.pw> | 中国大陆 CDN，主入口；项目 `aiti-docs-cn`（直传型） |
| GitHub Pages | <https://www-gh.aiti.pw> | 海外/回滚通道（<https://www-gh.aiti.pw> ） |

- EdgeOne 发布用 `edgeone makers deploy`，需要仓库 secret `EDGEONE_API_TOKEN`（Makers API Token）。secret 缺失时该 job 自动跳过，Pages 通道不受影响。
- `edgeone.json`（缓存头与 MIME 规则）必须随上传树一起上传：workflow 在构建后把它拷进 `docs/.vuepress/dist/`，否则 EdgeOne 会把 `.mjs` 当作 `application/octet-stream` 拒绝执行。
- 直传项目不接受 Git 集成项目的同名部署，仓库里用 `aiti-docs-cn` 作为项目名。
