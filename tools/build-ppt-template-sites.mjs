#!/usr/bin/env node
/**
 * Generate standalone playable template sites at <template-id>/index.html.
 *
 * Each page loads the shared ../player.css + ../player.js and the template's
 * own template*.ppt.html inside an iframe, with zh/en switching, prev/next,
 * autoplay, fullscreen, keyboard and touch navigation. The template files
 * themselves stay untouched (no scripts inside them).
 *
 * Usage:
 *   node tools/build-ppt-template-sites.mjs [--root <dir>]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const args = process.argv.slice(2);
const rootArg = args.indexOf("--root");
const ROOT = rootArg >= 0 && args[rootArg + 1]
  ? path.resolve(args[rootArg + 1])
  : path.join(REPO, "docs", ".vuepress", "public", "ppt-templates");

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function render(meta) {
  const id = esc(meta.id);
  const name = esc(meta.name);
  const nameEn = esc(meta.nameEn || meta.name);
  const desc = esc(meta.description || "");
  const descEn = esc(meta.descriptionEn || meta.description || "");
  const preview = esc(`../${meta.previewEn || meta.preview}`);
  const titleZh = esc(`${meta.name} · aiti PPT 模板`);
  const titleEn = esc(`${meta.nameEn || meta.name} · aiti PPT template`);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${titleZh}</title>
<meta name="description" content="${descEn || desc}" />
<meta property="og:title" content="${titleZh}" />
<meta property="og:description" content="${desc}" />
<meta property="og:image" content="${preview}" />
<link rel="icon" href="/favicon.svg" />
<link rel="stylesheet" href="../player.css" />
</head>
<body
  data-id="${id}"
  data-name="${name}"
  data-name-en="${nameEn}"
  data-html="template.ppt.html"
  data-html-en="template.en.ppt.html"
  data-title-zh="${titleZh}"
  data-title-en="${titleEn}">
<main class="pl-stage" id="plStage">
  <div class="pl-frame-wrap"><iframe id="plFrame" title="${name}"></iframe></div>
  <div class="pl-error" id="plError" hidden></div>
</main>

<header class="pl-top">
  <a class="pl-home" id="plHome" href="../">← 模板库</a>
  <div class="pl-title"><b id="plName">${name}</b><small id="plMeta">10 页 · 1920×1080 HTML 模板</small></div>
  <div class="pl-right">
    <div class="pl-lang" role="group" aria-label="Language">
      <button type="button" id="plLangZh">中文</button>
      <button type="button" id="plLangEn">English</button>
    </div>
    <a class="pl-link" id="plDesign" href="/guide/ppt-templates/${id}.html" target="_blank" rel="noreferrer">设计规范</a>
    <a class="pl-link" id="plDownload" href="./template.ppt.html" download>下载 HTML</a>
    <button type="button" class="pl-icon" id="plFull" title="全屏 (F)" aria-label="全屏 (F)">⛶</button>
  </div>
</header>

<footer class="pl-bar">
  <button type="button" id="plPrev" aria-label="上一页">‹</button>
  <button type="button" id="plAuto" aria-label="自动播放">▶</button>
  <span id="plCount">– / –</span>
  <div class="pl-progress"><div id="plProgress"></div></div>
  <span id="plLayout"></span>
  <button type="button" id="plNext" aria-label="下一页">›</button>
</footer>

<script src="../player.js"></script>
</body>
</html>
`;
}

function main() {
  const indexPath = path.join(ROOT, "index.json");
  if (!existsSync(indexPath)) throw new Error(`missing ${indexPath}`);
  const index = JSON.parse(readFileSync(indexPath, "utf8"));
  for (const meta of index.templates || []) {
    const dir = path.join(ROOT, meta.id);
    if (!existsSync(dir)) throw new Error(`template directory missing: ${dir}`);
    writeFileSync(path.join(dir, "index.html"), render(meta));
    console.log(`site: ${meta.id}/index.html`);
  }
  console.log(`[ppt-template-sites] wrote ${index.templates.length} site page(s) -> ${ROOT}`);
}

main();
