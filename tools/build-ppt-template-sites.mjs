#!/usr/bin/env node
/**
 * Embed the self-contained presentation player into every template HTML and
 * generate the per-template redirect page at <id>/index.html.
 *
 * - template.ppt.html / template.en.ppt.html stay the single canonical deck
 *   (all 10 .slide sections + theme CSS); the marked `data-aiti-player` block
 *   is appended and activates only in normal browser viewing. Tools that run
 *   the page headlessly open it with `?static=1` and see the plain stacked
 *   slides exactly as before.
 * - <id>/index.html redirects to the language-appropriate template file so
 *   /ppt-templates/<id>/ remains a playable site URL.
 *
 * Marker block carries a content hash (data-aiti-player-hash) verified by
 * tools/validate-ppt-templates.mjs.
 *
 * Usage:
 *   node tools/build-ppt-template-sites.mjs [--root <dir>]
 */
import { createHash } from "node:crypto";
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
const PLAYER_DIR = path.join(HERE, "ppt-template-player");

const PLAYER_CSS = readFileSync(path.join(PLAYER_DIR, "player.css"), "utf8").trim();
const PLAYER_JS = readFileSync(path.join(PLAYER_DIR, "player.js"), "utf8").trim();
const PLAYER_HASH = createHash("sha256").update(PLAYER_CSS + "\n" + PLAYER_JS).digest("hex");
const TRUST_FILE = path.join(PLAYER_DIR, "trusted-hashes.json");
function loadTrustedHashes() {
  try {
    const parsed = JSON.parse(readFileSync(TRUST_FILE, "utf8"));
    return Array.isArray(parsed.hashes) ? parsed.hashes : [];
  } catch { return []; }
}

const MARKER_RE = /\n?<!-- aiti-ppt-player:start -->[\s\S]*?<!-- aiti-ppt-player:end -->\n?/g;

function escAttr(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function playerBlock() {
  return `<!-- aiti-ppt-player:start -->
<style data-aiti-player-style="1" data-aiti-player-version="1" data-aiti-player-hash="${PLAYER_HASH}">
${PLAYER_CSS}
</style>
<div id="aiti-player-top" data-aiti-player="1">
  <a id="aiti-player-home" href="../">←</a>
  <b id="aiti-player-name"></b>
  <span id="aiti-player-meta"></span>
  <span class="aiti-player-spacer"></span>
  <span class="aiti-player-lang"><a id="aiti-player-lang-zh" href="./template.ppt.html">中文</a><a id="aiti-player-lang-en" href="./template.en.ppt.html?lang=en">English</a></span>
  <a id="aiti-player-guide" href="#">设计规范</a>
  <button id="aiti-player-full" type="button">⛶</button>
</div>
<div id="aiti-player-bar" data-aiti-player="1">
  <button id="aiti-player-prev" type="button">‹</button>
  <button id="aiti-player-auto" type="button">▶</button>
  <button id="aiti-player-voice" type="button" style="display:none">🔊</button>
  <span id="aiti-player-count">– / –</span>
  <div class="aiti-player-progress"><div id="aiti-player-progress"></div></div>
  <span id="aiti-player-layout"></span>
  <button id="aiti-player-next" type="button">›</button>
</div>
<script data-aiti-player-script="1" data-aiti-player-version="1" data-aiti-player-hash="${PLAYER_HASH}">
${PLAYER_JS}
</script>
<!-- aiti-ppt-player:end -->
`;
}

function injectPlayer(html, id, lang) {
  let out = html.replace(MARKER_RE, "");
  const htmlMatch = /<html\b([^>]*)>/i.exec(out);
  if (!htmlMatch) throw new Error("missing <html> tag");
  let attrs = htmlMatch[1]
    .replace(/\sdata-aiti-template-id="[^"]*"/g, "")
    .replace(/\sdata-aiti-template-lang="[^"]*"/g, "");
  const tag = `<html${attrs} data-aiti-template-id="${escAttr(id)}" data-aiti-template-lang="${lang}">`;
  out = out.slice(0, htmlMatch.index) + tag + out.slice(htmlMatch.index + htmlMatch[0].length);
  const closeIdx = out.lastIndexOf("</body>");
  if (closeIdx < 0) throw new Error("missing </body>");
  out = out.slice(0, closeIdx) + "\n" + playerBlock() + out.slice(closeIdx);
  return out;
}

function redirectPage(meta) {
  const zhTitle = `${meta.name} · aiti PPT 模板`;
  const enTitle = `${meta.nameEn || meta.name} · aiti PPT template`;
  const desc = meta.description || "";
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escAttr(zhTitle)}</title>
<meta name="description" content="${escAttr(meta.descriptionEn || desc)}" />
<meta http-equiv="refresh" content="0; url=./template.ppt.html" />
<script>
(function () {
  var p = new URLSearchParams(location.search);
  var en = p.get("lang") === "en" || (!p.has("lang") && navigator.language && !String(navigator.language).toLowerCase().startsWith("zh"));
  location.replace(en ? "./template.en.ppt.html?lang=en" : "./template.ppt.html");
})();
</script>
</head>
<body>
<p><a href="./template.ppt.html">中文演示站</a> · <a href="./template.en.ppt.html?lang=en">English presentation</a></p>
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
    for (const [file, lang] of [["template.ppt.html", "zh"], ["template.en.ppt.html", "en"]]) {
      const p = path.join(dir, file);
      if (!existsSync(p)) throw new Error(`missing ${p}`);
      const out = injectPlayer(readFileSync(p, "utf8"), meta.id, lang);
      writeFileSync(p, out);
      if (meta.sha256) meta.sha256[lang === "en" ? "htmlEn" : "html"] = createHash("sha256").update(out).digest("hex");
    }
    writeFileSync(path.join(dir, "index.html"), redirectPage(meta));
    const mp = path.join(dir, "meta.json");
    if (existsSync(mp)) {
      const m = JSON.parse(readFileSync(mp, "utf8"));
      m.sha256 = { ...(m.sha256 || {}), html: meta.sha256?.html, htmlEn: meta.sha256?.htmlEn };
      writeFileSync(mp, JSON.stringify(m, null, 2) + "\n");
    }
    console.log(`site: ${meta.id}/ (template player embedded, index redirect)`);
  }
  index.generated_at = new Date().toISOString();
  writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
  if (!loadTrustedHashes().includes(PLAYER_HASH)) {
    console.log(`[ppt-template-sites] note: new player hash ${PLAYER_HASH} is not in tools/ppt-template-player/trusted-hashes.json — review the script and run the validator to accept it`);
  }
  console.log(`[ppt-template-sites] updated ${index.templates.length} templates with player hash ${PLAYER_HASH.slice(0, 12)} -> ${ROOT}`);
}

main();
