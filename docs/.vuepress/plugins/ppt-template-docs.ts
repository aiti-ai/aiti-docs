/**
 * ppt-template-docs — render each template's design guide as a docs page.
 *
 * Reads the canonical Markdown sources from public/ppt-templates/<id>/design.md
 * and design.en.md and injects virtual VuePress pages at
 * /guide/ppt-templates/<id>.html and /en/guide/ppt-templates/<id>.html,
 * plus the two index pages. Nothing is duplicated into the docs source tree;
 * the raw design*.md files stay in public/ for explicit download links.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createPage } from "vuepress";
import type { App, PluginObject } from "vuepress";

interface TemplateMeta {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  tags?: string[];
  tagsEn?: string[];
}

function esc(s: unknown): string {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function yamlStr(s: unknown): string {
  return JSON.stringify(String(s ?? ""));
}

function stripLeadingH1(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  if (lines[0] && lines[0].startsWith("# ")) {
    lines.shift();
    while (lines.length && lines[0].trim() === "") lines.shift();
  }
  return lines.join("\n");
}

function actions(meta: TemplateMeta, lang: "zh" | "en"): string {
  const id = meta.id;
  const href = (p: string) => (lang === "en" ? `/en${p}` : p);
  const site = `/ppt-templates/${id}/${lang === "en" ? "?lang=en" : ""}`;
  const html = `/ppt-templates/${id}/${lang === "en" ? "template.en.ppt.html" : "template.ppt.html"}`;
  const md = `https://aiti.pw/ppt-templates/${id}/${lang === "en" ? "design.en.md" : "design.md"}`;
  const lib = lang === "en" ? "/ppt-templates/?lang=en" : "/ppt-templates/";
  const ext = lang === "en" ? "/en/extensions/aiti-ppt.html" : "/extensions/aiti-ppt.html";
  const btn = "display:inline-flex;align-items:center;padding:7px 13px;border-radius:8px;text-decoration:none";
  const primary = `${btn};background:#315f4d;color:#fff;font-weight:600`;
  const secondary = `${btn};border:1px solid #d0d7d1;color:inherit`;
  const labels = lang === "en"
    ? { site: "▶ Open presentation site", html: "⬇ Download template HTML", md: "⬇ Download design.en.md", lib: "← Template library", ext: "aiti-ppt extension" }
    : { site: "▶ 打开演示站", html: "⬇ 下载模板 HTML", md: "⬇ 下载 design.md", lib: "← 模板库", ext: "aiti-ppt 扩展" };
  return `<p style="display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 26px">
<a href="${esc(site)}" target="_blank" rel="noreferrer" style="${primary}">${labels.site}</a>
<a href="${esc(html)}" download style="${secondary}">${labels.html}</a>
<a href="${esc(md)}" download style="${secondary}">${labels.md}</a>
<a href="${esc(lib)}" style="${secondary}">${labels.lib}</a>
<a href="${esc(ext)}" style="${secondary}">${labels.ext}</a>
</p>`;
}

function renderGuide(meta: TemplateMeta, lang: "zh" | "en", raw: string): string {
  const title = lang === "en"
    ? `${meta.nameEn || meta.name} · Template design guide`
    : `${meta.name} · 模板设计规范`;
  const description = lang === "en"
    ? (meta.descriptionEn || meta.description || "")
    : (meta.description || "");
  const front = [
    "---",
    `title: ${yamlStr(title)}`,
    "icon: 📐",
    `description: ${yamlStr(description)}`,
    `tags: [ppt, template, design${lang === "en" ? ", en" : ""}]`,
    "---",
    "",
  ].join("\n");
  return front + actions(meta, lang) + "\n\n" + stripLeadingH1(raw);
}

function renderIndex(templates: TemplateMeta[], lang: "zh" | "en"): string {
  const zh = lang !== "en";
  const lines: string[] = [];
  lines.push("---");
  lines.push(`title: ${zh ? "PPT 模板设计规范" : "PPT Template Design Guides"}`);
  lines.push("icon: 📐");
  lines.push(`description: ${zh ? "18 套开源演示模板的配色、字体、版式与替换规则" : "Palette, typography, layout and replacement rules for the open-source presentation templates"}`);
  lines.push(`tags: [ppt, template, design${zh ? "" : ", en"}]`);
  lines.push("---");
  lines.push("");
  lines.push(zh ? "# PPT 模板设计规范" : "# PPT Template Design Guides");
  lines.push("");
  lines.push(zh
    ? "本页及各模板设计规范页面由构建插件直接读取 `ppt-templates/<id>/design.md` 编译生成（不复制原文到 docs 源目录）。在线逐页播放见 [模板库](/ppt-templates/)；需要离线使用时可在各页下载原始 `design.md` 与模板 HTML。"
    : "These pages are compiled at build time by a VuePress plugin directly from each template's `design.md` / `design.en.md` (no duplicated Markdown in the docs source tree). Play the decks slide by slide in the [template library](/ppt-templates/?lang=en); each page also keeps the original `design.md` and template HTML available for download.");
  lines.push("");
  lines.push(zh ? "| 模板 | 说明 | 标签 | 设计规范 |" : "| Template | Description | Tags | Design guide |");
  lines.push("|---|---|---|---|");
  for (const t of templates) {
    const name = zh ? t.name : (t.nameEn || t.name);
    const desc = zh ? (t.description || "") : (t.descriptionEn || t.description || "");
    const tags = (zh ? (t.tags || []) : (t.tagsEn || t.tags || [])).join(" / ");
    const linkBase = zh ? `/guide/ppt-templates/${t.id}.html` : `/en/guide/ppt-templates/${t.id}.html`;
    const dl = zh ? `https://aiti.pw/ppt-templates/${t.id}/design.md` : `https://aiti.pw/ppt-templates/${t.id}/design.en.md`;
    lines.push(`| **${esc(name)}** | ${esc(desc)} | ${esc(tags)} | [查看](${linkBase}) · [下载](${dl}) |`);
  }
  lines.push("");
  return lines.join("\n");
}

const pptTemplateDocs = (): PluginObject => ({
  name: "aiti-ppt-template-docs",

  onInitialized: async (app: App) => {
    const publicRoot = join(app.dir.public(), "ppt-templates");
    const indexPath = join(publicRoot, "index.json");
    if (!existsSync(indexPath)) return;
    let templates: TemplateMeta[] = [];
    try {
      const parsed = JSON.parse(readFileSync(indexPath, "utf8")) as { templates?: TemplateMeta[] };
      templates = Array.isArray(parsed.templates) ? parsed.templates : [];
    } catch {
      return;
    }
    if (!templates.length) return;

    const existing = new Set(app.pages.map((p) => p.path));
    const addPage = async (path: string, content: string) => {
      if (existing.has(path)) return;
      const page = await createPage(app, { path, content });
      app.pages.push(page);
      existing.add(path);
    };

    for (const meta of templates) {
      const zhPath = join(publicRoot, meta.id, "design.md");
      const enPath = join(publicRoot, meta.id, "design.en.md");
      if (existsSync(zhPath)) {
        await addPage(`/guide/ppt-templates/${meta.id}.html`, renderGuide(meta, "zh", readFileSync(zhPath, "utf8")));
      }
      if (existsSync(enPath)) {
        await addPage(`/en/guide/ppt-templates/${meta.id}.html`, renderGuide(meta, "en", readFileSync(enPath, "utf8")));
      }
    }
    await addPage("/guide/ppt-templates/", renderIndex(templates, "zh"));
    await addPage("/en/guide/ppt-templates/", renderIndex(templates, "en"));
  },
});

export default pptTemplateDocs;
