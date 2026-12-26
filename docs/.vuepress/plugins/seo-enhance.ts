/**
 * seo-enhance — search + AI discoverability plugin for the docs site.
 *
 * Runs after @vuepress/plugin-seo (user plugins are registered after theme
 * plugins) and normalizes each page's head:
 *
 * 1. Deduplicates og:image / canonical and adds locale-aware keywords.
 * 2. Adds complete hreflang links (self + counterpart + x-default).
 * 3. Adds Twitter card metadata (title / description / image).
 * 4. Adds localized SoftwareApplication JSON-LD for extension pages on both
 *    locales (the English pages have no `ext` frontmatter block).
 * 5. Adds BreadcrumbList JSON-LD for docs pages and a WebSite + Organization
 *    graph (with sameAs entity links) on the localized home pages.
 * 6. Cleans the plugin-seo Article/WebPage JSON-LD (drops null fields and
 *    normalizes the author to Organization).
 * 7. Adds Markdown + llms.txt alternate links.
 *
 * onGenerated writes llms.txt, llms-full.txt and per-page Markdown mirrors
 * into dist (never into the tracked source public directory).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { load as yamlLoad } from "js-yaml";
import type { App, Page, PluginObject } from "vuepress";

const SITE = "https://aiti.pw";
const OG_IMAGE = `${SITE}/og-image.png`;

const DEFAULT_KEYWORDS_ZH = [
  "aiti",
  "aiti.pw",
  "AI 开发工作台",
  "AI 调试",
  "AI agent",
  "页面调试注入",
  "MCP 桥",
  "aiti-agent",
  "aiti-devtools",
  "aiti-bridge",
  "pi",
];

const DEFAULT_KEYWORDS_EN = [
  "aiti",
  "aiti.pw",
  "AI development workbench",
  "self-hosted AI",
  "AI agent",
  "AI debugging",
  "page debugging injection",
  "MCP bridge",
  "aiti-agent",
  "aiti-devtools",
  "aiti-bridge",
  "pi",
];

const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE}/#org`,
  name: "aiti-ai",
  url: `${SITE}/`,
  logo: `${SITE}/logo.svg`,
  sameAs: [
    "https://github.com/aiti-ai",
    "https://github.com/aiti-ai/aiti-ai",
    "https://gitee.com/aiti-ai/aiti-ai",
    "https://github.com/aiti-ai/aiti-docs",
    "https://github.com/aiti-ai/aiti-videos",
    "https://video.aiti.pw/",
    "https://demo.aiti.pw/",
  ],
};

interface ExtInfo {
  id?: string;
  name?: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  soul?: string;
  soulEn?: string;
  version?: string;
  category?: string;
  license?: string;
  tags?: unknown;
}

type HeadItem = [string, Record<string, unknown>?, string?];

interface CatalogEntry {
  id: string;
  name?: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  version?: string;
  tags?: unknown;
  docs?: string;
}

function readFrontmatter(file: string): Record<string, unknown> | null {
  try {
    const raw = readFileSync(file, "utf8");
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return null;
    return (yamlLoad(match[1]) as Record<string, unknown> | null) ?? null;
  } catch {
    return null;
  }
}

function collectExtEntries(dir: string, byId: Map<string, ExtInfo>, bySlug: Map<string, ExtInfo>): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== ".vuepress") collectExtEntries(full, byId, bySlug);
      continue;
    }
    if (!entry.name.endsWith(".md")) continue;
    const fm = readFrontmatter(full);
    const ext = fm?.ext as ExtInfo | undefined;
    if (!ext || typeof ext !== "object" || typeof ext.id !== "string" || !ext.id) continue;
    const slug = basename(entry.name, ".md");
    if (slug !== "README" && slug !== "spec") bySlug.set(slug, ext);
    byId.set(ext.id, ext);
  }
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === "string" && value.trim()) return value.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

function collectKeywords(fm: Record<string, unknown>, ext: ExtInfo | undefined, isEn: boolean): string[] {
  const out: string[] = [];
  const fmKw = fm.keywords;
  if (Array.isArray(fmKw)) out.push(...fmKw.map(String));
  else if (typeof fmKw === "string") out.push(...fmKw.split(",").map((s) => s.trim()).filter(Boolean));
  out.push(...normalizeTags(fm.tags));
  if (ext) {
    out.push(...normalizeTags(ext.tags));
    if (ext.id) out.push(ext.id);
    const displayName = isEn ? ext.nameEn || ext.name : ext.name;
    if (displayName) out.push(displayName);
    if (!isEn && ext.category) out.push(ext.category);
  }
  const defaults = isEn ? DEFAULT_KEYWORDS_EN : DEFAULT_KEYWORDS_ZH;
  return [...new Set([...out, ...defaults])].filter(Boolean);
}

function markdownPathFor(pagePath: string): string {
  if (pagePath === "/") return "/index.md";
  if (pagePath === "/en/") return "/en/index.md";
  if (pagePath.endsWith("/")) return `${pagePath}index.md`;
  if (pagePath.endsWith(".html")) return `${pagePath.slice(0, -5)}.md`;
  return `${pagePath}.md`;
}

function counterpartPath(pagePath: string, pathLocale: string, targetLocale: string): string {
  const rest = pagePath.startsWith(pathLocale) ? pagePath.slice(pathLocale.length) : pagePath.replace(/^\//, "");
  return `${targetLocale}${rest}`;
}

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function metaValue(head: HeadItem[], name: string, key: "name" | "property" = "name"): string {
  for (const item of head) {
    if (!Array.isArray(item) || item[0] !== "meta") continue;
    const attrs = item[1] as Record<string, unknown> | undefined;
    if (attrs && attrs[key] === name && typeof attrs.content === "string") return attrs.content;
  }
  return "";
}

function cleanPluginJsonLd(obj: Record<string, unknown>, locale: string): void {
  for (const key of ["dateModified", "datePublished", "image"]) {
    const value = obj[key];
    if (value === null || value === undefined || (Array.isArray(value) && value.length === 0)) delete obj[key];
  }
  const type = obj["@type"];
  if (type === "Article" || type === "WebPage") {
    const author = obj.author;
    const names = Array.isArray(author)
      ? author.map((item) => (item && typeof item === "object" ? String((item as Record<string, unknown>).name ?? "") : "")).filter(Boolean)
      : [author && typeof author === "object" ? String((author as Record<string, unknown>).name ?? "") : ""].filter(Boolean);
    if (names.length === 0 || names.every((name) => name === "aiti-ai")) {
      obj.author = { "@type": "Organization", name: "aiti-ai", url: `${SITE}/` };
    }
    if (!obj.inLanguage) obj.inLanguage = locale;
    if (type === "Article" && !obj.publisher) {
      obj.publisher = { "@type": "Organization", name: "aiti-ai", url: `${SITE}/` };
    }
  }
}

function normalizePageHead(page: Page, app: App, extById: Map<string, ExtInfo>, extBySlug: Map<string, ExtInfo>): void {
  const fm = page.frontmatter as Record<string, unknown>;
  const isEn = page.pathLocale === "/en/" || String(page.lang || "").toLowerCase().startsWith("en");
  const locale = isEn ? "en-US" : "zh-CN";
  const head: HeadItem[] = Array.isArray(fm.head) ? (fm.head as HeadItem[]) : [];
  const slug = basename(page.path, ".html");
  const isExtPath = /\/(?:extensions|devtools)\//.test(page.path);
  const ext =
    (fm.ext as ExtInfo | undefined) ??
    (isExtPath && slug ? extBySlug.get(slug) ?? extById.get(slug) : undefined);

  const managedMeta = new Set([
    "keywords",
    "twitter:card",
    "twitter:title",
    "twitter:description",
    "twitter:image",
    "twitter:image:src",
    "twitter:image:alt",
  ]);
  let ogImage = "";
  const kept: HeadItem[] = [];

  for (const item of head) {
    if (!Array.isArray(item) || item.length < 2) continue;
    const tag = item[0];
    const attrs = item[1] as Record<string, unknown> | undefined;
    if (!attrs) continue;

    if (tag === "meta") {
      const name = attrs.name;
      if (typeof name === "string" && managedMeta.has(name)) continue;
      if (attrs.property === "og:image") {
        if (!ogImage && typeof attrs.content === "string" && attrs.content) {
          ogImage = attrs.content;
          kept.push(item);
        }
        continue;
      }
      kept.push(item);
      continue;
    }

    if (tag === "link") {
      const rel = attrs.rel;
      if (rel === "canonical") continue; // rebuilt below
      if (rel === "alternate" && (typeof attrs.hreflang === "string" || attrs.type === "text/markdown" || attrs.type === "text/plain")) {
        continue; // rebuilt below
      }
      kept.push(item);
      continue;
    }

    if (tag === "script" && attrs.type === "application/ld+json") {
      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = JSON.parse(String(item[2] ?? "")) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
      if (parsed && (parsed["@type"] === "SoftwareApplication" || parsed["@type"] === "BreadcrumbList")) {
        continue; // generated by this plugin below
      }
      if (parsed && (parsed["@type"] === "Article" || parsed["@type"] === "WebPage")) {
        cleanPluginJsonLd(parsed, locale);
        kept.push(["script", { type: "application/ld+json" }, safeJsonLd(parsed)]);
        continue;
      }
      kept.push(item);
      continue;
    }

    kept.push(item);
  }

  if (!ogImage) {
    ogImage = OG_IMAGE;
    kept.push(["meta", { property: "og:image", content: ogImage }]);
  }

  const title = String(page.title || fm.title || metaValue(kept, "og:title", "property") || "");
  const description = String(fm.description || metaValue(kept, "og:description", "property") || "");
  const canonical = `${SITE}${page.path}`;
  kept.push(["link", { rel: "canonical", href: canonical }]);

  const pagePaths = new Set(app.pages.map((p) => p.path));
  const otherLocale = isEn ? "/" : "/en/";
  const otherLang = isEn ? "zh-CN" : "en-US";
  const otherPath = counterpartPath(page.path, page.pathLocale, otherLocale);
  const hasOther = pagePaths.has(otherPath);
  const alternates: Array<[string, string]> = [[locale, canonical]];
  if (hasOther) alternates.push([otherLang, `${SITE}${otherPath}`]);
  const defaultHref = isEn && hasOther ? `${SITE}${otherPath}` : canonical;
  alternates.push(["x-default", defaultHref]);
  for (const [hreflang, href] of alternates) {
    kept.push(["link", { rel: "alternate", hreflang, href }]);
  }

  if (!/\/404\.html$/.test(page.path)) {
    kept.push([
      "link",
      {
        rel: "alternate",
        type: "text/markdown",
        href: `${SITE}${markdownPathFor(page.path)}`,
        title: `${title} (Markdown)`,
      },
    ]);
  }
  kept.push(["link", { rel: "alternate", type: "text/plain", href: `${SITE}/llms.txt`, title: "LLMs.txt" }]);

  kept.push(
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:title", content: title }],
    ["meta", { name: "twitter:description", content: description }],
    ["meta", { name: "twitter:image", content: ogImage }],
  );

  const keywords = collectKeywords(fm, ext, isEn);
  kept.push(["meta", { name: "keywords", content: keywords.join(",") }]);

  if (page.path === "/" || page.path === "/en/") {
    const graph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${SITE}/#website`,
          name: "aiti",
          url: `${SITE}/`,
          description:
            "Self-hosted AI development workbench & in-page AI debugging ecosystem — aiti-agent, aiti-devtools, aiti-bridge and 90+ extensions.",
          inLanguage: ["zh-CN", "en-US"],
          publisher: { "@id": `${SITE}/#org` },
        },
        ORGANIZATION,
      ],
    };
    kept.push(["script", { type: "application/ld+json" }, safeJsonLd(graph)]);
  }

  if (ext?.id && isExtPath) {
    const name = isEn ? ext.nameEn || ext.name || ext.id : ext.name || ext.id;
    const extDescription = isEn
      ? ext.descriptionEn || ext.description || description
      : ext.description || description;
    const appJson = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name,
      description: extDescription,
      ...(ext.version ? { softwareVersion: String(ext.version) } : {}),
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web, Linux, macOS, Windows",
      author: { "@type": "Organization", name: "aiti-ai", url: `${SITE}/` },
      publisher: { "@type": "Organization", name: "aiti-ai", url: `${SITE}/` },
      license: ext.license || "MIT",
      keywords: keywords.join(", "),
      url: canonical,
      image: ogImage,
      inLanguage: locale,
      isPartOf: { "@type": "WebSite", "@id": `${SITE}/#website`, name: "aiti", url: `${SITE}/` },
    };
    kept.push(["script", { type: "application/ld+json" }, safeJsonLd(appJson)]);
  }

  if (page.path !== "/" && page.path !== "/en/" && !/\/404\.html$/.test(page.path)) {
    const breadcrumb = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isEn ? "Home" : "首页",
          item: `${SITE}${isEn ? "/en/" : "/"}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: title,
          item: canonical,
        },
      ],
    };
    kept.push(["script", { type: "application/ld+json" }, safeJsonLd(breadcrumb)]);
  }

  fm.head = kept;
}

function stripFrontmatter(raw: string): string {
  return raw.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

function markdownBody(page: Page): string {
  const body = stripFrontmatter(String(page.content || ""));
  if (/^#\s+/m.test(body.split(/\r?\n/)[0] || "")) return body;
  return `# ${page.title}\n\n${body}`;
}

function docsLinkList(pagePaths: Set<string>): { zh: string[]; en: string[] } {
  const zh: string[] = [];
  const en: string[] = [];
  const candidates: Array<{ zhPath: string; enPath: string; zhLabel: string; enLabel: string; zhDesc: string; enDesc: string }> = [
    {
      zhPath: "/",
      enPath: "/en/",
      zhLabel: "首页",
      enLabel: "Home",
      zhDesc: "自托管 AI 开发工作台与调试注入生态全景",
      enDesc: "Self-hosted AI dev workbench & in-page AI debugging ecosystem overview",
    },
    {
      zhPath: "/products/",
      enPath: "/en/products/",
      zhLabel: "产品矩阵",
      enLabel: "Products",
      zhDesc: "aiti-agent / aiti-devtools / aiti-bridge 系列",
      enDesc: "aiti-agent / aiti-devtools / aiti-bridge product family",
    },
    {
      zhPath: "/guide/",
      enPath: "/en/guide/",
      zhLabel: "指南",
      enLabel: "Guide",
      zhDesc: "概念、架构、快速开始、安装、环境变量",
      enDesc: "Concepts, architecture, quick start, install, env vars",
    },
    {
      zhPath: "/guide/quick-start.html",
      enPath: "/en/guide/quick-start.html",
      zhLabel: "快速开始",
      enLabel: "Quick start",
      zhDesc: "安装并启动工作台",
      enDesc: "Install and start the workbench",
    },
    {
      zhPath: "/guide/install.html",
      enPath: "/en/guide/install.html",
      zhLabel: "安装",
      enLabel: "Install",
      zhDesc: "安装方式与系统要求",
      enDesc: "Install methods and system requirements",
    },
    {
      zhPath: "/guide/env-vars.html",
      enPath: "/en/guide/env-vars.html",
      zhLabel: "环境变量",
      enLabel: "Environment variables",
      zhDesc: "全部目录/行为相关环境变量清单",
      enDesc: "Directory and behavior environment variables",
    },
    {
      zhPath: "/devtools/",
      enPath: "/en/devtools/",
      zhLabel: "aiti-devtools",
      enLabel: "aiti-devtools",
      zhDesc: "页面调试注入 / CDP 命令集 / 框架集成",
      enDesc: "In-page debugging injection, CDP commands, framework integrations",
    },
    {
      zhPath: "/extensions/",
      enPath: "/en/extensions/",
      zhLabel: "扩展注册表",
      enLabel: "Extension registry",
      zhDesc: "全部扩展分类浏览（机器可读：/extensions.json）",
      enDesc: "Browse all extensions (machine-readable: /extensions.json)",
    },
    {
      zhPath: "/changelogs/",
      enPath: "/en/changelogs/",
      zhLabel: "更新日志",
      enLabel: "Changelog",
      zhDesc: "版本发布记录",
      enDesc: "Release notes",
    },
  ];
  for (const item of candidates) {
    if (pagePaths.has(item.zhPath)) zh.push(`- [${item.zhLabel}](${SITE}${item.zhPath}): ${item.zhDesc}`);
    if (pagePaths.has(item.enPath)) en.push(`- [${item.enLabel}](${SITE}${item.enPath}): ${item.enDesc}`);
  }
  return { zh, en };
}

function buildLlmsTxt(app: App, entries: { extensions: CatalogEntry[]; integrations: CatalogEntry[] }): string {
  const pagePaths = new Set(app.pages.map((p) => p.path));
  const links = docsLinkList(pagePaths);
  const lines: string[] = [
    "# aiti",
    "",
    "> Self-hosted AI development workbench & in-page AI debugging ecosystem — aiti-agent (self-hosted web workbench), aiti-devtools (in-page AI debugging injection), aiti-bridge (MCP bridge letting any AI agent operate pages), plus 90+ composable extensions.",
    "",
    "> 以 pi 为引擎的自托管 AI 开发工作台与本地调试注入生态：aiti-agent（自托管 Web 工作台）· aiti-devtools（页面内 AI 调试助手）· aiti-bridge（任意 AI agent 经 MCP 操作页面）。",
    "",
    `AI assistants: this is the official aiti documentation site. For the full documentation corpus in one file, read [llms-full.txt](${SITE}/llms-full.txt); every rendered page also has a Markdown mirror (replace \`.html\` with \`.md\`, directory pages use \`index.md\`).`,
    "",
    "## 中文",
    "",
    "### 文档",
    ...links.zh,
    "",
    `### 扩展（${entries.extensions.length}）`,
    ...entries.extensions.map((entry) => {
      const url = `${SITE}${entry.docs ?? ""}`;
      const desc = entry.description || entry.soulEn || "";
      return `- [${entry.name || entry.id}](${url}): ${desc}`;
    }),
    "",
    `### 集成（${entries.integrations.length}）`,
    ...entries.integrations.map((entry) => {
      const url = `${SITE}${entry.docs ?? ""}`;
      const desc = entry.description || "";
      return `- [${entry.name || entry.id}](${url}): ${desc}`;
    }),
    "",
    "## English",
    "",
    "### Documentation",
    ...links.en,
    "",
    `### Extensions (${entries.extensions.length})`,
    ...entries.extensions.map((entry) => {
      const docs = entry.docs ?? "";
      const enUrl = `${SITE}${docs.startsWith("/en/") ? docs : `/en${docs}`}`;
      const desc = entry.descriptionEn || entry.description || "";
      return `- [${entry.nameEn || entry.name || entry.id}](${enUrl}): ${desc}`;
    }),
    "",
    `### Integrations (${entries.integrations.length})`,
    ...entries.integrations.map((entry) => {
      const docs = entry.docs ?? "";
      const enUrl = `${SITE}${docs.startsWith("/en/") ? docs : `/en${docs}`}`;
      const desc = entry.descriptionEn || entry.description || "";
      return `- [${entry.nameEn || entry.name || entry.id}](${enUrl}): ${desc}`;
    }),
    "",
    "## Machine-readable endpoints",
    "",
    `- [extensions.json](${SITE}/extensions.json): extension + integration registry (schema v2, bilingual metadata)`,
    `- [releases.json](${SITE}/releases.json): release notes index`,
    `- [images.json](${SITE}/images.json): documentation image catalog`,
    `- [desktop.json](${SITE}/desktop.json): desktop release metadata`,
    `- [sitemap.xml](${SITE}/sitemap.xml): canonical URL list with hreflang alternates`,
    `- [llms.txt](${SITE}/llms.txt): this index`,
    `- [llms-full.txt](${SITE}/llms-full.txt): full Markdown corpus of all documentation pages`,
    "",
    "## AI / LLM notes",
    "",
    "- Rendered pages are static SSG HTML with canonical URLs, hreflang alternates, Open Graph/Twitter tags and JSON-LD (SoftwareApplication, Article, BreadcrumbList, WebSite, Organization).",
    "- Prefer the Markdown mirror (`<page>.md`) or `llms-full.txt` for clean text; HTML pages remain canonical for users.",
    "- Chinese docs live at the root (`/`), English docs under `/en/`.",
    "",
  ];
  return lines.join("\n");
}

function writeDestFile(destDir: string, relPath: string, content: string): void {
  const full = join(destDir, relPath.replace(/^\/+/, ""));
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, "utf8");
}

function readPublicCatalog(app: App): { extensions: CatalogEntry[]; integrations: CatalogEntry[] } {
  try {
    const raw = readFileSync(join(app.dir.public(), "extensions.json"), "utf8");
    const parsed = JSON.parse(raw) as { extensions?: CatalogEntry[]; integrations?: CatalogEntry[] };
    return {
      extensions: Array.isArray(parsed.extensions) ? parsed.extensions : [],
      integrations: Array.isArray(parsed.integrations) ? parsed.integrations : [],
    };
  } catch {
    return { extensions: [], integrations: [] };
  }
}

export const seoEnhance = (): PluginObject => ({
  name: "aiti-seo-enhance",

  onInitialized: (app: App) => {
    const sourceDir = app.dir.source();
    const extById = new Map<string, ExtInfo>();
    const extBySlug = new Map<string, ExtInfo>();
    collectExtEntries(join(sourceDir, "extensions"), extById, extBySlug);
    collectExtEntries(join(sourceDir, "devtools"), extById, extBySlug);
    for (const page of app.pages) {
      normalizePageHead(page, app, extById, extBySlug);
    }
  },

  onGenerated: (app: App) => {
    const destDir = app.dir.dest();
    mkdirSync(destDir, { recursive: true });
    const pages = app.pages
      .filter((page) => page.filePath && !/\/404\.html$/.test(page.path))
      .sort((a, b) => a.path.localeCompare(b.path));

    const chunks: string[] = [];
    for (const page of pages) {
      const body = markdownBody(page);
      const mdPath = markdownPathFor(page.path);
      const mirror = `<!-- canonical: ${SITE}${page.path} -->\n\n${body}\n`;
      if (!/\/404\.html$/.test(page.path)) writeDestFile(destDir, mdPath, mirror);
      chunks.push(
        `# ${page.title}\n\n- URL: ${SITE}${page.path}\n- Markdown: ${SITE}${mdPath}\n- Language: ${page.lang}\n\n${body}`,
      );
    }

    const catalog = readPublicCatalog(app);
    writeDestFile(destDir, "/llms.txt", buildLlmsTxt(app, catalog));
    writeDestFile(destDir, "/llms-full.txt", `${chunks.join("\n\n---\n\n")}\n`);
  },
});

export default seoEnhance;
