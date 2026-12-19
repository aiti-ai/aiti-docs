/**
 * image-catalog — build-time image index for the docs gallery.
 *
 * Scans every Markdown page under docs/, resolves local `/images/...`
 * references, and records where each image is used. The result feeds:
 *
 * 1. `/images.json` in the public directory (machine-readable summary);
 * 2. `__IMAGE_CATALOG__` via the `define` hook (SSR/first paint);
 * 3. `.vuepress/.temp/image-catalog.md` (human-readable summary table).
 *
 * It deliberately does not move, rename or rewrite images. The existing
 * `tools/check-doc-images.mjs` gate remains the authority on broken or
 * unpaired image references; this plugin only reports warnings so one bad
 * reference cannot take the whole docs build down.
 */
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { load as yamlLoad } from "js-yaml";
import type { PluginObject } from "vuepress";

export type ImageLocale = "zh" | "en" | "shared";

export interface ImageSource {
  /** Rendered docs page path, e.g. /extensions/aiti-cmd.html */
  page: string;
  /** Source Markdown path relative to docs/, e.g. extensions/aiti-cmd.md */
  doc: string;
  title: string;
  /** Nearest Markdown heading before the image; empty when none. */
  heading: string;
  locale: "zh" | "en";
  /** Alt text as written on that page (may be empty). */
  alt: string;
  /** Page tags, kept per source so each language shows its own metadata. */
  tags: string[];
}

export interface ImageEntry {
  id: string;
  src: string;
  locale: ImageLocale;
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
  alt: string;
  category: string;
  categories: string[];
  tags: string[];
  sources: ImageSource[];
  /** Languages whose documents actually reference this image (derived from sources, not the asset path). */
  availableLocales: Array<"zh" | "en">;
  featured?: boolean;
  hidden?: boolean;
}

export interface ImageCatalog {
  schemaVersion: 1;
  generatedAt: string;
  count: number;
  warnings: string[];
  images: ImageEntry[];
}

interface AppLike {
  dir: { source: () => string; public: () => string };
}

interface GalleryOverride {
  category?: string;
  tags?: string[];
  featured?: boolean;
  hidden?: boolean;
}

interface ImageOverride {
  /** Force the gallery languages for an image whose UI language differs from its source documents. */
  locales?: Array<"zh" | "en">;
  hidden?: boolean;
}

const IMAGE_RE = /!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+["'][^"']*["'])?\s*\)/g;
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const SKIP_DIRS = new Set(["node_modules", ".git", ".vuepress"]);
const CATEGORY_KEYS = new Set([
  "extensions",
  "guide",
  "devtools",
  "products",
  "ide",
  "ext-dev",
  "roadmaps",
  "feedback",
  "changelogs",
]);

function toPosix(path: string): string {
  return path.split(sep).join("/");
}

function walkMarkdown(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

function readFrontmatter(text: string): Record<string, unknown> {
  const match = text.match(FRONTMATTER_RE);
  if (!match) return {};
  try {
    const parsed = yamlLoad(match[1]);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function bodyOf(text: string): string {
  return text.replace(FRONTMATTER_RE, "");
}

function localeOfDoc(doc: string): "zh" | "en" {
  return doc === "en" || doc.startsWith("en/") ? "en" : "zh";
}

function localeOfImage(src: string): ImageLocale {
  const match = src.match(/^\/images\/(zh|en|shared)\//);
  return (match?.[1] as ImageLocale | undefined) ?? "shared";
}

function pagePathOf(doc: string): string {
  if (doc === "README.md" || doc === "index.md") return "/";
  if (doc.endsWith("/README.md")) return `/${doc.slice(0, -"README.md".length)}`;
  if (doc.endsWith("/index.md")) return `/${doc.slice(0, -"index.md".length)}`;
  return `/${doc.replace(/\.md$/, ".html")}`;
}

function categoryOfDoc(doc: string): string {
  const clean = doc.replace(/^en\//, "");
  const top = clean.split("/")[0] ?? "";
  return CATEGORY_KEYS.has(top) ? top : "other";
}

function titleOf(frontmatter: Record<string, unknown>, body: string, doc: string): string {
  if (typeof frontmatter.title === "string" && frontmatter.title.trim()) return frontmatter.title.trim();
  const h1 = body.match(/^#\s+(.+)$/m);
  if (h1) return h1[1].trim();
  return basename(doc, ".md");
}

function addStrings(target: Set<string>, value: unknown): void {
  if (Array.isArray(value)) {
    for (const item of value) addStrings(target, item);
    return;
  }
  if (typeof value !== "string") return;
  for (const part of value.split(/[,，]/)) {
    const trimmed = part.trim();
    if (trimmed) target.add(trimmed);
  }
}

function collectTags(frontmatter: Record<string, unknown>): string[] {
  const tags = new Set<string>();
  addStrings(tags, frontmatter.tags);
  addStrings(tags, frontmatter.keywords);
  const ext = frontmatter.ext;
  if (ext && typeof ext === "object" && !Array.isArray(ext)) {
    addStrings(tags, (ext as Record<string, unknown>).tags);
    addStrings(tags, (ext as Record<string, unknown>).category);
  }
  return [...tags].slice(0, 12);
}

function galleryOverride(frontmatter: Record<string, unknown>): GalleryOverride {
  const raw = frontmatter.gallery;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const value = raw as Record<string, unknown>;
  const tags = new Set<string>();
  addStrings(tags, value.tags);
  return {
    category: typeof value.category === "string" && value.category.trim() ? value.category.trim() : undefined,
    tags: tags.size ? [...tags] : undefined,
    featured: value.featured === true,
    hidden: value.hidden === true,
  };
}

/** Optional curation manifest: docs/.vuepress/image-gallery.json */
function readImageOverrides(sourceDir: string): Record<string, ImageOverride> {
  const file = resolve(sourceDir, ".vuepress", "image-gallery.json");
  if (!existsSync(file)) return {};
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as { images?: Record<string, ImageOverride> };
    return parsed?.images && typeof parsed.images === "object" ? parsed.images : {};
  } catch {
    return {};
  }
}

function readHead(file: string, length = 65536): Buffer {
  const fd = openSync(file, "r");
  try {
    const buffer = Buffer.alloc(length);
    const read = readSync(fd, buffer, 0, length, 0);
    return buffer.subarray(0, read);
  } finally {
    closeSync(fd);
  }
}

/** Read intrinsic dimensions from common image headers without a dependency. */
function imageSize(file: string): { width: number | null; height: number | null } {
  const buffer = readHead(file);

  // PNG: signature + IHDR
  if (
    buffer.length >= 24 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }

  // GIF: logical screen descriptor
  if (buffer.length >= 10 && buffer.toString("ascii", 0, 3) === "GIF") {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
  }

  // WebP: RIFF container
  if (
    buffer.length >= 30 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = buffer.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    }
    if (chunk === "VP8 ") {
      return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === "VP8L" && buffer.length >= 25) {
      const bits = buffer.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }

  // JPEG: walk segments until a SOF marker
  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      const length = buffer.readUInt16BE(offset + 2);
      if (
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc
      ) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }

  return { width: null, height: null };
}

function escapeTable(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

export function buildImageCatalog(app: AppLike): ImageCatalog {
  const sourceDir = resolve(app.dir.source());
  const publicDir = resolve(app.dir.public());
  const warnings: string[] = [];
  const bySrc = new Map<string, ImageEntry>();

  for (const file of walkMarkdown(sourceDir).sort()) {
    const doc = toPosix(relative(sourceDir, file));
    const text = readFileSync(file, "utf8");
    const frontmatter = readFrontmatter(text);
    const body = bodyOf(text);
    const title = titleOf(frontmatter, body, doc);
    const locale = localeOfDoc(doc);
    const page = pagePathOf(doc);
    const pageTags = collectTags(frontmatter);
    const override = galleryOverride(frontmatter);

    let heading = "";
    for (const line of body.split(/\r?\n/)) {
      const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (headingMatch) {
        heading = headingMatch[2].trim();
        continue;
      }

      for (const match of line.matchAll(IMAGE_RE)) {
        const alt = match[1].trim();
        const rawRef = match[2].trim();
        if (!rawRef.startsWith("/images/")) continue;
        const src = rawRef.split("?")[0].split("#")[0];
        const diskPath = join(publicDir, src.replace(/^\//, ""));
        if (!existsSync(diskPath)) {
          warnings.push(`${doc}: missing ${src}`);
          continue;
        }

        let entry = bySrc.get(src);
        if (!entry) {
          const size = imageSize(diskPath);
          entry = {
            id: src,
            src,
            locale: localeOfImage(src),
            format: extname(src).slice(1).toLowerCase() || "unknown",
            width: size.width,
            height: size.height,
            bytes: statSync(diskPath).size,
            alt: alt || basename(src),
            category: categoryOfDoc(doc),
            categories: [],
            tags: [],
            sources: [],
            availableLocales: [],
            featured: false,
            hidden: false,
          };
          bySrc.set(src, entry);
        } else if (alt && (!entry.alt || alt.length > entry.alt.length)) {
          entry.alt = alt;
        }

        if (!entry.sources.some((source) => source.page === page && source.heading === heading)) {
          entry.sources.push({ page, doc, title, heading, locale, alt, tags: pageTags });
        }
        for (const tag of pageTags) if (!entry.tags.includes(tag)) entry.tags.push(tag);
        if (override.category) {
          entry.category = override.category;
          if (!entry.categories.includes(override.category)) entry.categories.push(override.category);
        }
        if (override.tags) {
          for (const tag of override.tags) if (!entry.tags.includes(tag)) entry.tags.push(tag);
        }
        if (override.featured) entry.featured = true;
        if (override.hidden) entry.hidden = true;
      }
    }
  }

  const images = [...bySrc.values()];
  const overrides = readImageOverrides(sourceDir);
  for (const entry of images) {
    entry.sources.sort(
      (a, b) => a.doc.localeCompare(b.doc) || a.heading.localeCompare(b.heading) || a.page.localeCompare(b.page),
    );
    entry.categories = [...new Set([entry.category, ...entry.sources.map((source) => categoryOfDoc(source.doc))])];
    entry.category = entry.categories[0] ?? "other";
    entry.tags = entry.tags.slice(0, 16);
    const sourceLocales = [...new Set(entry.sources.map((source) => source.locale))].sort();
    entry.availableLocales = sourceLocales.length
      ? (sourceLocales as Array<"zh" | "en">)
      : entry.locale === "shared"
        ? ["zh", "en"]
        : [entry.locale];
    const override = overrides[entry.src];
    if (override?.locales?.length) {
      entry.availableLocales = [...new Set(override.locales)].sort() as Array<"zh" | "en">;
    }
    if (override?.hidden) entry.hidden = true;
  }
  for (const src of Object.keys(overrides)) {
    if (!bySrc.has(src)) warnings.push(`image-gallery.json: unknown image ${src}`);
  }
  images.sort(
    (a, b) =>
      a.category.localeCompare(b.category) ||
      (a.sources[0]?.doc ?? "").localeCompare(b.sources[0]?.doc ?? "") ||
      a.src.localeCompare(b.src),
  );

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    count: images.length,
    warnings,
    images,
  };
}

function writeCatalog(app: AppLike): ImageCatalog {
  const catalog = buildImageCatalog(app);
  const publicFile = resolve(app.dir.public(), "images.json");
  mkdirSync(dirname(publicFile), { recursive: true });
  writeFileSync(publicFile, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");

  const tempFile = resolve(app.dir.source(), ".vuepress", ".temp", "image-catalog.md");
  mkdirSync(dirname(tempFile), { recursive: true });
  const lines = [
    "# Image catalog",
    "",
    `Generated: ${catalog.generatedAt}`,
    `Images: ${catalog.count}`,
    `Warnings: ${catalog.warnings.length}`,
    "",
    "| Category | Image | Size | KB | Source | Tags |",
    "| --- | --- | --- | --- | --- | --- |",
    ...catalog.images.map((image) => {
      const size = image.width && image.height ? `${image.width}x${image.height}` : "-";
      const sources = image.sources.map((source) => source.page).join("<br>");
      const tags = image.tags.join(", ");
      return `| ${escapeTable(image.category)} | ${escapeTable(image.src)} | ${size} | ${Math.round(image.bytes / 1024)} | ${escapeTable(sources)} | ${escapeTable(tags)} |`;
    }),
    "",
  ];
  writeFileSync(tempFile, lines.join("\n"), "utf8");
  return catalog;
}

const imageCatalog = (): PluginObject => ({
  name: "aiti-image-catalog",

  /** Inject the catalog into the client bundle so the gallery can render during SSR. */
  define(app) {
    return {
      __IMAGE_CATALOG__: JSON.stringify(writeCatalog(app as AppLike)),
    };
  },

  /** Generate on startup/build (also covers the dev server's first run). */
  onPrepared(app) {
    writeCatalog(app as AppLike);
  },

  /** Rebuild when a Markdown page changes in dev. */
  watch(app) {
    return [
      resolve(app.dir.source(), "**/*.md"),
      resolve(app.dir.source(), ".vuepress", "image-gallery.json"),
    ];
  },

  onWatched(app, watchers) {
    for (const watcher of watchers) {
      if (!watcher || typeof watcher.on !== "function") continue;
      const rebuild = () => writeCatalog(app as AppLike);
      watcher.on("add", rebuild);
      watcher.on("change", rebuild);
      watcher.on("unlink", rebuild);
    }
  },
});

export default imageCatalog;
