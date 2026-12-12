/**
 * extensions-catalog — 扩展/集成 注册表编译插件。
 *
 * 扫描 docs/extensions/*.md（pi-web 扩展）与 docs/devtools/integrations/*.md（aiti-devtools
 * 框架集成——不是扩展）的 `ext:` frontmatter（直接读磁盘 + js-yaml 解析，
 * 不依赖 vuepress 页面状态——dev 热更新时页面 frontmatter 更新有异步时序，
 * 直接读文件最可靠），产出两样东西：
 *
 * 1. `/extensions.json`（public 目录，build/dev 均可访问）——aiti-agent 等自动发现扩展列表。
 * 2. **__EXTENSIONS_CATALOG__ 全局常量**（vuepress `define` 钩子注入客户端 bundle）——
 *    扩展数据在构建期进入 JS，ExtensionList 组件 SSR 预渲染时即可用
 *    （列表内容进 contentRendered → slimsearch 静态搜索 / SEO 可索引），
 *    客户端仍 fetch /extensions.json 刷新（dev 实时）。
 *
 * 生命周期：onPrepared（启动/构建）生成；onWatched（dev 下扩展 md 变化）实时重新生成。
 */
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { load as yamlLoad } from "js-yaml";
import type { PluginObject } from "vuepress";

/** ext 元数据契约（与 docs/extensions/spec.md 中的规范保持一致）。 */
export interface ExtCatalogEntry {
  id: string;
  name: string;
  description: string;
  /** English display name (synced from aiti-ai package.json displayNameI18n.en). */
  nameEn?: string;
  /** English one-line description (synced from the aiti-ai package.json baseline description). */
  descriptionEn?: string;
  /** English tagline (synced from aiti-ai package.json soulI18n.en). */
  soulEn?: string;
  /**
   * Icon URL on this site (e.g. /ext-icons/aiti-devtools.svg). The online registry hands it to
   * clients that do not have the package on disk, so an extension can customise its icon without
   * being installed. The published copy uses a neutral stroke tint (no currentColor context).
   */
  iconUrl?: string;
  /** 一句话灵魂描述（设计源动力，列表卡片展示） */
  soul?: string;
  type: string;
  category?: string;
  version?: string;
  status?: string;
  /**
   * Versions of this extension that are known to be broken, each with its own cause.
   * Consumed by aiti-extman's auto-heal: an installed version listed here is replaced by
   * `fixedIn` after boot (the shared-deps reconcile only satisfies version ranges, so it never
   * replaces a version that already fits). Keep it here — the catalog is already the batch
   * source every install reads, so no separate status file is needed.
   */
  brokenVersions?: { version: string; reason?: string }[];
  /** The published version that carries the fix for the entries above. Without it, no auto-heal. */
  fixedIn?: string;
  author?: string;
  /** 发行者（发布/维护方，如 aiti-ai）；比 author 更明确的发布主体标识。 */
  publisher?: string;
  /** 发行者网站（可点击打开，如 https://aiti.pw）。 */
  website?: string;
  repo?: string;
  npm?: string;
  install?: string;
  license?: string;
  tags?: string[];
  /**
   * 可否作为 aiti-agent/pi-web 扩展安装（缺省 true）。
   * false = 宿主适配器（DSH/OpenClaw/OpenCode）或独立桥（aiti-bridge）——**不进 extensions.json
   * 的 extensions 数组**（extman / aiti-agent 自动发现只消费该数组），改归入 integrations 数组
   * 保留文档信息；文档站扩展注册表页（__EXTENSIONS_CATALOG__ / ExtensionList）仍完整展示。
   */
  installable?: boolean;
}

/**
 * 读取 md frontmatter（--- 块）并用 js-yaml 解析（常规做法；js-yaml 已加为直接依赖，
 * 避免 pnpm 传递依赖在 ESM 编译下解析不到）。返回 { ext?, title?, icon? } 等字段。
 */
function readExtMeta(filePath: string): Record<string, unknown> | null {
  let raw: string;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
  const m = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  try {
    return (yamlLoad(m[1]) as Record<string, unknown> | null) ?? null;
  } catch {
    return null;
  }
}

interface AppLike {
  dir: { source: () => string; public: () => string };
}

const extensionsCatalog = (): PluginObject => {
  /** 扫描某目录下 *.md 的 ext frontmatter → 条目列表（已按 id 排序）；docsPrefix 决定条目 docs 链接前缀 */
  const readDirEntries = (
    app: AppLike,
    dirName: string,
    docsPrefix: string,
    skip: string[] = ["README.md", "spec.md"],
  ) => {
    const extDir = resolve(app.dir.source(), dirName);
    const entries: (ExtCatalogEntry & { docs: string })[] = [];
    let names: string[] = [];
    try {
      names = readdirSync(extDir).filter((f) => f.endsWith(".md"));
    } catch {
      return entries; // 目录不存在（如 integrations 尚未创建）→ 空列表
    }
    for (const name of names) {
      if (skip.includes(name)) continue;
      const meta = readExtMeta(join(extDir, name));
      const raw = meta?.ext as Partial<ExtCatalogEntry> | undefined;
      if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id) continue;
      const pageName = name.replace(/\.md$/, ".html");
      entries.push({
        id: raw.id,
        name: raw.name ?? raw.id,
        description: raw.description ?? "",
        ...(typeof raw.nameEn === "string" && raw.nameEn.trim() ? { nameEn: raw.nameEn.trim() } : {}),
        ...(typeof raw.descriptionEn === "string" && raw.descriptionEn.trim() ? { descriptionEn: raw.descriptionEn.trim() } : {}),
        ...(typeof raw.soulEn === "string" && raw.soulEn.trim() ? { soulEn: raw.soulEn.trim() } : {}),
        ...(typeof raw.iconUrl === "string" && raw.iconUrl.trim() ? { iconUrl: raw.iconUrl.trim() } : {}),
        soul: raw.soul ?? "",
        type: raw.type ?? "other",
        category: raw.category ?? "",
        version: raw.version ?? "",
        status: raw.status ?? "active",
        ...(Array.isArray(raw.brokenVersions) && raw.brokenVersions.length > 0
          ? {
              brokenVersions: raw.brokenVersions
                .filter((b): b is { version: string; reason?: string } => !!b && typeof b === "object" && typeof (b as { version?: unknown }).version === "string")
                .map((b) => ({
                  version: String(b.version).trim(),
                  ...(typeof b.reason === "string" && b.reason.trim() ? { reason: b.reason.trim() } : {}),
                }))
                .filter((b) => b.version.length > 0),
            }
          : {}),
        ...(typeof raw.fixedIn === "string" && raw.fixedIn.trim() ? { fixedIn: raw.fixedIn.trim() } : {}),
        author: raw.author ?? "",
        publisher: raw.publisher ?? "",
        website: raw.website ?? "",
        repo: raw.repo ?? "",
        npm: raw.npm ?? "",
        install: raw.install ?? "",
        license: raw.license ?? "",
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        installable: raw.installable !== false,
        docs: `${docsPrefix}${pageName}`,
      });
    }
    return entries.sort((a, b) => a.id.localeCompare(b.id));
  };

  /** pi-web 扩展（docs/extensions/）与 aiti-devtools 集成（docs/devtools/integrations/ + devtools 顶层带 ext 块的页）分开扫描 */
  const readEntries = (app: AppLike) => readDirEntries(app, "extensions", "/extensions/");
  const readIntegrations = (app: AppLike) => [
    ...readDirEntries(app, join("devtools", "integrations"), "/devtools/integrations/"),
    // devtools 顶层页（如 browser-ext 浏览器扩展）——无 ext 块的页被 readDirEntries 的 id 守卫自动跳过
    ...readDirEntries(app, "devtools", "/devtools/"),
  ];

  /** 写 public/extensions.json（schemaVersion 2：extensions 只含 pi-web 扩展；integrations 独立数组） */
  const generate = (app: AppLike) => {
    const json = {
      schemaVersion: 2,
      generatedAt: new Date().toISOString(),
      count: 0,
      // installable:false（宿主适配器/独立桥）不进 extensions 数组——extman / aiti-agent
      // 自动发现只消费该数组；归入 integrations 保留文档信息（见 ExtCatalogEntry.installable）。
      extensions: readEntries(app).filter((e) => e.installable !== false),
      integrations: [
        ...readIntegrations(app),
        ...readEntries(app).filter((e) => e.installable === false),
      ],
    };
    json.count = json.extensions.length;
    const outFile = resolve(app.dir.public(), "extensions.json");
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, JSON.stringify(json, null, 2), "utf8");
  };

  return {
    name: "aiti-extensions-catalog",

    /** 注入客户端全局常量：扩展数据在构建期进入 bundle → SSR 预渲染可见（搜索/SEO 可索引） */
    define(app) {
      return {
        __EXTENSIONS_CATALOG__: JSON.stringify({
          generatedAt: new Date().toISOString(),
          extensions: readEntries(app as AppLike),
          integrations: readIntegrations(app as AppLike),
        }),
      };
    },

    /** 声明监听两个目录（md 变化 → onWatched 触发 → 重新生成 JSON） */
    watch(app) {
      return [
        resolve(app.dir.source(), "extensions", "**", "*.md"),
        resolve(app.dir.source(), "devtools", "integrations", "**", "*.md"),
        resolve(app.dir.source(), "devtools", "*.md"),
      ];
    },

    /** 启动/构建时生成 */
    onPrepared(app) {
      generate(app as AppLike);
    },

    /** dev 模式：给 vuepress 的页面 watcher 挂监听，扩展 md 变化 → 实时重新生成 */
    onWatched(app, watchers) {
      for (const w of watchers) {
        if (!w || typeof w.on !== "function") continue;
        w.on("add", () => generate(app as AppLike));
        w.on("change", () => generate(app as AppLike));
        w.on("unlink", () => generate(app as AppLike));
      }
    },
  };
};

export default extensionsCatalog;
