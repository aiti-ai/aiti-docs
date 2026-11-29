/**
 * releases-changelog — 变更历史（release notes）编译插件。
 *
 * 参考 extensions-catalog 的模式：扫描本仓 releases/*.md（默认中文；英文在
 * releases/en/*.md，由 tools/sync-releases.mjs 从 aiti-ai GitHub Release 同步落盘），
 * 解析 Highlights / Changes 分组，产出两样东西：
 *
 * 1. `/releases.json`（public 目录）——变更历史数据 + 版本通道（stable/next），客户端/自动化可消费
 *    （install 脚本与自更新链路的版本解析源，见 tools/sync-latest-version.mjs 头注）。
 * 2. **__RELEASES_CATALOG__ 全局常量**（vuepress `define` 钩子注入客户端 bundle）——
 *    ReleaseList 组件 SSR 预渲染可用（内容进静态搜索/SEO）。
 *
 * md 结构契约（aiti-ai scripts/draft-release-notes.mjs 产出）：
 *   ## Highlights        → highlights[]
 *   ### <分组名>         → sections[{ title, items[] }]（Changes / Internal 下的分组）
 *
 * 版本通道（schemaVersion 2）：stable 读本仓 releases/CHANNEL.json（{"stable": "vX.Y.Z..."}，
 * 由 promote-release 流程更新——发布不占 latest，验证后 promote 时 stable 才前移）；
 * next 自动推导 = releases 列表最新条目且 ≠ stable。无 CHANNEL.json 时 stable 回落最新条目。
 *
 * 生命周期：onPrepared（启动/构建）生成；watch() 声明 releases 目录（dev 热更新重建）。
 */
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { PluginObject } from "vuepress";

export interface ReleaseSection {
  title: string;
  items: string[];
}

export interface ReleaseEntry {
  /** 标签名，如 v0.15.15-aiti.10 */
  tag: string;
  /** 版本号（去 v 前缀） */
  version: string;
  /** GitHub Release 页链接 */
  url: string;
  /** Highlights 要点（用户可见价值摘要） */
  highlights: string[];
  /** 变更分组（New extensions / Extension upgrades / ... / Internal） */
  sections: ReleaseSection[];
  /** 是否有实质内容（旧版 body 只有 compare 链接 → false） */
  substantive: boolean;
  /** English notes for the /en locale (releases/en/<tag>.md); the top-level fields are the default zh locale. */
  en?: { highlights: string[]; sections: ReleaseSection[] };
}

/** 解析单个 release notes md（draft-release-notes.mjs 的产物结构）。
 *
 * Bilingual Highlights use `### 中文` / `### English` subgroups; `pickLang`
 * selects one locale (default files pass "zh", releases/en files pass "en").
 * Direct bullets under `## Highlights` (older notes) are kept for either.
 */
export function parseReleaseMd(tag: string, md: string, pickLang: "zh" | "en" | null = null): ReleaseEntry {
  const version = tag.replace(/^v/, "");
  const url = `https://github.com/aiti-ai/aiti-ai/releases/tag/${tag}`;
  const lines = md.split("\n");

  const highlights: string[] = [];
  const sections: ReleaseSection[] = [];
  let current: { kind: "highlights" | "section"; section?: ReleaseSection } | null = null;
  let highlightLang: "zh" | "en" | null = null;

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^##\s+Highlights/.test(line)) { current = { kind: "highlights" }; highlightLang = null; continue; }
    if (current?.kind === "highlights" && /^###\s*(?:中文|中文（简体）|Chinese)\s*$/.test(line)) { highlightLang = "zh"; continue; }
    if (current?.kind === "highlights" && /^###\s*(?:English|英文)\s*$/.test(line)) { highlightLang = "en"; continue; }
    const h3 = line.match(/^###\s+(.+)/);
    if (h3 && current) {
      const section: ReleaseSection = { title: h3[1].trim(), items: [] };
      sections.push(section);
      current = { kind: "section", section };
      continue;
    }
    if (/^##\s+/.test(line)) { current = null; continue; }
    const item = line.match(/^[-*]\s+(.+)/);
    if (item && current) {
      if (current.kind === "highlights") {
        if (pickLang && highlightLang && highlightLang !== pickLang) continue;
        highlights.push(item[1].trim());
      }
      else if (current.kind === "section" && current.section) current.section.items.push(item[1].trim());
    }
  }

  const substantive = highlights.length > 0 || sections.some((s) => s.items.length > 0);
  return { tag, version, url, compareUrl: null, highlights, sections, substantive } as ReleaseEntry;
}

/** 扫描 releases/*.md → ReleaseEntry[]（版本倒序）。 */
export function scanReleasesDir(dir: string): ReleaseEntry[] {
  if (!existsSync(dir)) return [];
  const out: ReleaseEntry[] = [];
  // Default locale (zh) lives at releases/<tag>.md; English lives at
  // releases/en/<tag>.md. tools/sync-releases.mjs only writes the en/ tree.
  const byTag = new Map<string, ReleaseEntry>();
  for (const name of readdirSync(dir)) {
    const m = name.match(/^(v.+)\.md$/);
    if (!m) continue;
    try {
      byTag.set(m[1], parseReleaseMd(m[1], readFileSync(join(dir, name), "utf8"), "zh"));
    } catch { /* 单文件损坏不拖垮整体 */ }
  }
  const enDir = join(dir, "en");
  if (existsSync(enDir)) {
    for (const name of readdirSync(enDir)) {
      const m = name.match(/^(v.+)\.md$/);
      if (!m) continue;
      try {
        const en = parseReleaseMd(m[1], readFileSync(join(enDir, name), "utf8"), "en");
        if (!en.highlights.length && !en.sections.length) continue;
        const entry = byTag.get(m[1]);
        if (entry) {
          entry.en = { highlights: en.highlights, sections: en.sections };
          // The default file carries the Chinese summary; the change list stays
          // the raw commit list from the en file (identifiers, not prose).
          if (!entry.sections.length) entry.sections = en.sections;
          entry.substantive = entry.substantive || en.substantive;
        } else {
          byTag.set(m[1], en); // en-only release: fall back to English for both locales
        }
      } catch { /* single bad file must not break the catalog */ }
    }
  }
  out.push(...byTag.values());
  out.sort((a, b) => compareReleaseTags(b.tag, a.tag)); // 新→旧；fork 构建号数值感知（aiti.10 > aiti.9，字符串序会错位）
  return out;
}

/** release tag 比较：主版本段字符串比，-aiti.N 构建号数值比（新在前返回 >0） */
export function compareReleaseTags(a: string, b: string): number {
  const parse = (t: string) => {
    const m = t.match(/^(v?[\d.]+(?:-[\w.]+)?)-aiti\.(\d+)$/);
    return m ? { base: m[1], fork: Number(m[2]) } : { base: t, fork: -1 };
  };
  const pa = parse(a), pb = parse(b);
  if (pa.base !== pb.base) return pa.base < pb.base ? -1 : pa.base > pb.base ? 1 : 0;
  return pa.fork - pb.fork;
}

interface AppLike {
  dir: { source: () => string; public: () => string };
}

/** 版本通道：stable 来自 releases/CHANNEL.json（promote 流程更新），next = 最新 release 且 ≠ stable。
 *  文件缺失/损坏时 stable 回落最新条目（兼容未引入 CHANNEL.json 的历史状态）。 */
export interface ReleaseChannels {
  stable: { tag: string; version: string };
  next: { tag: string; version: string } | null;
}

function resolveChannels(releasesDir: string, releases: ReleaseEntry[]): ReleaseChannels {
  const newest = releases[0] ?? null;
  let stableTag = newest?.tag ?? "";
  try {
    const parsed = JSON.parse(readFileSync(join(releasesDir, "CHANNEL.json"), "utf8")) as { stable?: string };
    if (typeof parsed.stable === "string" && parsed.stable.startsWith("v") && releases.some((r) => r.tag === parsed.stable)) {
      stableTag = parsed.stable;
    }
  } catch { /* CHANNEL.json 缺失/损坏 → 回落最新条目 */ }
  const toChannel = (tag: string) => {
    const entry = releases.find((r) => r.tag === tag);
    return entry ? { tag: entry.tag, version: entry.version } : null;
  };
  const stable = toChannel(stableTag);
  const nextTag = newest && newest.tag !== stableTag ? newest.tag : null;
  return { stable, next: nextTag ? toChannel(nextTag) : null };
}

/** 写 public/releases.json（schemaVersion 1：版本时间线倒序）。
 *
 * 幂等设计（releases.json 进 git，是每版本一条的最终数据文件）：
 * 条目集合与磁盘现有文件一致时不重写——保留原 generatedAt，避免每次构建
 * 产生 timestamp 噪音 diff；只有新 release 同步进来（releases/*.md 变化）
 * 才追加条目并刷新时间戳，一次提交定稿。 */
const buildCatalog = (app: AppLike, releasesDir: string) => {
  const releases = scanReleasesDir(releasesDir);
  const channels = resolveChannels(releasesDir, releases);
  const outFile = resolve(app.dir.public(), "releases.json");
  mkdirSync(dirname(outFile), { recursive: true });
  let prev: { generatedAt?: string; releases?: unknown; channels?: unknown } | null = null;
  if (existsSync(outFile)) {
    try { prev = JSON.parse(readFileSync(outFile, "utf8")); } catch { /* 损坏则视为无旧文件 */ }
  }
  const sameSet =
    prev !== null && Array.isArray(prev.releases) &&
    JSON.stringify(prev.releases) === JSON.stringify(releases) &&
    JSON.stringify(prev.channels ?? null) === JSON.stringify(channels);
  const generatedAt = sameSet && prev?.generatedAt ? prev.generatedAt : new Date().toISOString();
  const body =
    JSON.stringify({ schemaVersion: 2, generatedAt, channels, count: releases.length, releases }, null, 2) + "\n";
  if (!existsSync(outFile) || readFileSync(outFile, "utf8") !== body) writeFileSync(outFile, body, "utf8");
  return { generatedAt, releases, channels };
};

const releasesChangelog = (): PluginObject => {
  const releasesDir = (app: AppLike) => resolve(app.dir.source(), "..", "releases");
  return {
    name: "aiti-releases-changelog",

    /** 注入客户端全局常量：变更历史构建期进 bundle → ReleaseList SSR 预渲染可见（搜索/SEO）；与 releases.json 同源同时间戳 */
    define(app) {
      const catalog = buildCatalog(app as AppLike, releasesDir(app as AppLike));
      return {
        __RELEASES_CATALOG__: JSON.stringify(catalog),
      };
    },

    /** 监听 releases/*.md（dev 下变更实时重建 releases.json） */
    watch(app) {
      return [join(releasesDir(app as AppLike), "*.md")];
    },

    /** 启动/构建时生成（幂等：条目未变则不重写文件） */
    onPrepared(app) {
      buildCatalog(app as AppLike, releasesDir(app as AppLike));
    },
  };
};

export default releasesChangelog;
