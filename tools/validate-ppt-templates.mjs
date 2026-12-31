#!/usr/bin/env node
/**
 * Validate the bilingual PPT template catalog under docs/.vuepress/public/ppt-templates.
 *
 * Checks index schema, required zh/en files, sha256 hashes, license whitelist,
 * BASIC HTML constraints (1920x1080 .slide blocks, readable text, banned CSS)
 * and preview images. No external dependencies.
 *
 * Player script trust: each template embeds a marked data-aiti-player block.
 * Its computed content hash must be listed in tools/ppt-template-player/trusted-hashes.json.
 * Unknown hashes are NOT silently rejected: in an interactive terminal the validator
 * asks whether to accept the new hash; if accepted it is appended to the trust file.
 * Non-interactive runs fail with the exact --trust-player-hash <hash> command, so an
 * agent can ask the user and then record acceptance.
 *
 * Usage:
 *   node tools/validate-ppt-templates.mjs [--root <dir>] [--json]
 *        [--trust-file <path>] [--trust-player-hash <sha256>]...
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const rootArg = args.indexOf("--root");
const trustFileArg = args.indexOf("--trust-file");
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = rootArg >= 0 && args[rootArg + 1]
  ? path.resolve(args[rootArg + 1])
  : path.join(REPO, "docs", ".vuepress", "public", "ppt-templates");
const JSON_OUT = args.includes("--json");
const TRUST_FILE = trustFileArg >= 0 && args[trustFileArg + 1]
  ? path.resolve(args[trustFileArg + 1])
  : path.join(REPO, "tools", "ppt-template-player", "trusted-hashes.json");
const EXPLICIT_TRUST_HASHES = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--trust-player-hash" && args[i + 1]) EXPLICIT_TRUST_HASHES.push(String(args[++i]).toLowerCase());
}
for (const h of EXPLICIT_TRUST_HASHES) {
  if (!/^[0-9a-f]{64}$/.test(h)) {
    console.error(`[ppt-templates] invalid --trust-player-hash: ${h}`);
    process.exit(2);
  }
}

const ALLOWED_LICENSES = new Set(["MIT", "Apache-2.0", "CC0-1.0", "CC-BY-4.0"]);
const ID_RE = /^[a-z0-9][a-z0-9-]{1,48}$/;

const PLAYER_START = "<!-- aiti-ppt-player:start -->";
const PLAYER_END = "<!-- aiti-ppt-player:end -->";

// Remove the embedded player block (markers included) with index scanning, so
// no partial comment marker can be left behind by a nested comment opener.
function stripPlayerBlock(html) {
  const start = html.indexOf(PLAYER_START);
  if (start === -1) return html;
  const end = html.indexOf(PLAYER_END, start + PLAYER_START.length);
  if (end === -1) return html;
  return html.slice(0, start) + html.slice(end + PLAYER_END.length);
}

// Strip HTML comments with index scanning: unlike a single regex replace pass,
// this cannot leave a half-consumed `<!--` sequence behind.
function stripHtmlComments(html) {
  let out = "";
  let pos = 0;
  for (;;) {
    const open = html.indexOf("<!--", pos);
    if (open === -1) return out + html.slice(pos);
    const close = html.indexOf("-->", open + 4);
    if (close === -1) return out + html.slice(pos);
    out += html.slice(pos, open);
    pos = close + 3;
  }
}
const BANNED_HTML = [
  [/<script\b/i, "script element"],
  [/backdrop-filter/i, "backdrop-filter"],
  [/clip-path/i, "clip-path"],
  [/mix-blend-mode/i, "mix-blend-mode"],
  [/conic-gradient/i, "conic-gradient"],
  [/position\s*:\s*(fixed|sticky)/i, "position fixed/sticky"],
];
const BANNED_CSS = [
  [/\b\d+(?:\.\d+)?vw\b/i, "vw unit"],
  [/\b\d+(?:\.\d+)?vh\b/i, "vh unit"],
  [/transform\s*:\s*(?:translate|scale|skew|matrix)/i, "transform translate/scale"],
  [/inset\s+-?[\d.]+(?:px|em|rem)?\s+-?[\d.]+(?:px|em|rem)?\s+-?[\d.]+(?:px|em|rem)?\s+[^;]*\binset\b/i, "inset box-shadow"],
];
const errors = [];
const warnings = [];
const info = { root: ROOT, templates: 0, ids: [] };
const untrustedPlayerHashes = new Map(); // hash -> Set<template label>

function loadTrustFile() {
  try {
    const parsed = JSON.parse(readFileSync(TRUST_FILE, "utf8"));
    const hashes = Array.isArray(parsed) ? parsed : parsed.hashes;
    return { version: 1, hashes: Array.isArray(hashes) ? hashes.filter((h) => typeof h === "string" && /^[0-9a-f]{64}$/.test(h)) : [] };
  } catch {
    return { version: 1, hashes: [] };
  }
}

function saveTrustFile(trust) {
  const unique = [...new Set(trust.hashes)];
  writeFileSync(TRUST_FILE, JSON.stringify({ version: trust.version || 1, hashes: unique }, null, 2) + "\n");
  return unique;
}

function err(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }
function sha256File(file) { return createHash("sha256").update(readFileSync(file)).digest("hex"); }

let trustedHashes = loadTrustFile();
if (EXPLICIT_TRUST_HASHES.length) {
  const next = new Set(trustedHashes.hashes);
  for (const h of EXPLICIT_TRUST_HASHES) next.add(h);
  trustedHashes = { version: 1, hashes: saveTrustFile({ version: 1, hashes: [...next] }) };
  for (const h of EXPLICIT_TRUST_HASHES) console.log(`[ppt-templates] recorded trusted player hash ${h} -> ${TRUST_FILE}`);
}

function checkHtmlVariant(id, label, file, expectLang) {
  if (!existsSync(file)) { err(`${id}: missing ${label}`); return; }
  const st = statSync(file);
  if (st.size < 2000) { err(`${id}: ${label} too small (${st.size} bytes)`); return; }
  const fullHtml = readFileSync(file, "utf8");
  if (!fullHtml.startsWith("<!-- aiti-ppt-deck:1 -->")) err(`${id}: ${label} must start with the aiti-ppt-deck:1 byte-0 marker`);
  const hintMatch = /<!-- aiti-ppt-deck-ai:\d+\b[\s\S]*?-->/.exec(fullHtml);
  if (!hintMatch) {
    err(`${id}: ${label} missing the AI authoring note (<!-- aiti-ppt-deck-ai:N ... -->)`);
  } else {
    if (!hintMatch[0].includes("https://aiti.pw/guide/ppt-html-spec.html")) err(`${id}: ${label} AI hint missing the full spec link`);
    const doctypeAt = fullHtml.search(/<!doctype\s+html/i);
    if (doctypeAt < 0 || hintMatch.index < doctypeAt) err(`${id}: ${label} AI hint must follow <!DOCTYPE html>`);
  }
  if (!new RegExp(`<html\\s+lang="${expectLang}"`).test(fullHtml)) err(`${id}: ${label} must declare lang="${expectLang}"`);
  if (!fullHtml.includes(`data-aiti-template-id="${id}"`)) err(`${id}: ${label} missing data-aiti-template-id="${id}"`);
  if (!fullHtml.includes(`data-aiti-template-lang="${expectLang === "en" ? "en" : "zh"}"`)) err(`${id}: ${label} missing data-aiti-template-lang`);

  const markers = fullHtml.match(/<!-- aiti-ppt-player:start -->[\s\S]*?<!-- aiti-ppt-player:end -->/g) || [];
  if (markers.length !== 1) { err(`${id}: ${label} must contain exactly one embedded player block`); return; }
  const block = markers[0];
  const styleMatch = /<style\b[^>]*data-aiti-player-style="1"[^>]*>([\s\S]*?)<\/style>/i.exec(block);
  const scriptMatch = /<script\b[^>]*data-aiti-player-script="1"[^>]*>([\s\S]*?)<\/script>/i.exec(block);
  if (!styleMatch || !scriptMatch) { err(`${id}: ${label} player block missing marked style/script`); return; }
  const hashMatch = /data-aiti-player-hash="([0-9a-f]{64})"/i.exec(block);
  if (!hashMatch) err(`${id}: ${label} player block missing data-aiti-player-hash`);
  const actualHash = createHash("sha256").update(styleMatch[1].trim() + "\n" + scriptMatch[1].trim()).digest("hex");
  if (hashMatch && hashMatch[1] !== actualHash && !trustedHashes.hashes.includes(actualHash)) {
    warn(`${id}: ${label} declared data-aiti-player-hash is stale (declared ${hashMatch[1].slice(0, 12)}…, actual ${actualHash.slice(0, 12)}…)`);
  }
  if (!trustedHashes.hashes.includes(actualHash)) {
    if (!untrustedPlayerHashes.has(actualHash)) untrustedPlayerHashes.set(actualHash, new Set());
    untrustedPlayerHashes.get(actualHash).add(`${id}/${label}`);
  }
  const html = stripPlayerBlock(fullHtml);
  // HTML comments (AI hint, player markers) are not rendered/exported: strip them before content checks.
  const clean = stripHtmlComments(html);

  const slideCount = (clean.match(/<section\b[^>]*class="[^"]*\bslide\b/g) || []).length;
  if (slideCount < 8) err(`${id}: ${label} expected at least 8 .slide sections, got ${slideCount}`);
  if (!/\.slide\s*\{[^}]*width:\s*1920px/s.test(clean) || !/\.slide\s*\{[^}]*height:\s*1080px/s.test(clean)) {
    err(`${id}: ${label} .slide must declare 1920px x 1080px`);
  }
  if (!/position:\s*relative/.test(clean) || !/overflow:\s*hidden/.test(clean)) err(`${id}: ${label} needs position:relative and overflow:hidden`);
  if (!/data-layout="/.test(clean)) err(`${id}: ${label} missing data-layout attributes`);
  if (!/data-pptx-notes="/.test(clean)) warn(`${id}: ${label} has no data-pptx-notes speaker notes`);
  for (const [re, banned] of BANNED_HTML) if (re.test(clean)) err(`${id}: ${label} banned HTML/CSS: ${banned}`);
  for (const [re, banned] of BANNED_CSS) if (re.test(clean)) err(`${id}: ${label} banned CSS: ${banned}`);
  if (/https?:\/\//.test(clean)) err(`${id}: ${label} must not reference external URLs`);
  if (!/(Microsoft YaHei|Noto Sans CJK SC|PingFang SC|Noto Serif CJK SC|Songti SC)/.test(clean)) warn(`${id}: ${label} has no CJK font fallback`);
  if (expectLang === "en" && /[\u4e00-\u9fff]{8,}/.test(clean)) {
    warn(`${id}: ${label} contains long Chinese text (not fully localized?)`);
  }
}

function checkPng(id, label, file) {
  if (!existsSync(file)) { err(`${id}: missing ${label}`); return; }
  const st = statSync(file);
  if (st.size < 1000) { err(`${id}: ${label} too small (${st.size} bytes)`); return; }
  const b = readFileSync(file);
  if (!(b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47)) err(`${id}: ${label} is not a PNG`);
}

function checkTemplate(meta, indexIds) {
  const id = meta.id;
  if (!ID_RE.test(id || "")) { err(`bad template id: ${id}`); return; }
  if (!indexIds.delete(id)) err(`${id}: duplicate or missing in index`);
  for (const key of ["name", "nameEn", "description", "descriptionEn"]) {
    if (typeof meta[key] !== "string" || !meta[key].trim()) err(`${id}: missing ${key}`);
  }
  for (const key of ["tags", "tagsEn"]) {
    if (!Array.isArray(meta[key]) || !meta[key].length) err(`${id}: ${key} must be a non-empty array`);
  }
  if (!meta.palette || !meta.palette.bg || !meta.palette.accent || !meta.palette.ink) err(`${id}: palette incomplete`);
  if (!meta.source || !meta.source.repo || !meta.source.license) { err(`${id}: source.repo/license missing`); return; }
  if (!ALLOWED_LICENSES.has(meta.source.license)) err(`${id}: license not allowed: ${meta.source.license}`);
  if (!meta.source.commit || !meta.source.upstreamPath) warn(`${id}: source commit/upstreamPath not recorded`);

  const dir = path.join(ROOT, id);
  const files = {
    html: path.join(dir, "template.ppt.html"),
    htmlEn: path.join(dir, "template.en.ppt.html"),
    design: path.join(dir, "design.md"),
    designEn: path.join(dir, "design.en.md"),
    preview: path.join(dir, "preview.png"),
    previewEn: path.join(dir, "preview.en.png"),
    license: path.join(dir, "LICENSE.txt"),
  };
  if (meta.html !== `${id}/template.ppt.html`) err(`${id}: meta.html must be ${id}/template.ppt.html`);
  if (meta.htmlEn !== `${id}/template.en.ppt.html`) err(`${id}: meta.htmlEn must be ${id}/template.en.ppt.html`);
  if (meta.design !== `${id}/design.md`) err(`${id}: meta.design must be ${id}/design.md`);
  if (meta.designEn !== `${id}/design.en.md`) err(`${id}: meta.designEn must be ${id}/design.en.md`);
  if (meta.preview !== `${id}/preview.png`) err(`${id}: meta.preview must be ${id}/preview.png`);
  if (meta.previewEn !== `${id}/preview.en.png`) err(`${id}: meta.previewEn must be ${id}/preview.en.png`);
  const sitePage = path.join(dir, "index.html");
  if (!existsSync(sitePage)) err(`${id}: missing redirect site index.html`);
  else {
    const site = readFileSync(sitePage, "utf8");
    if (statSync(sitePage).size < 200 || !site.includes("template.ppt.html") || !site.includes("template.en.ppt.html")) {
      err(`${id}: index.html must redirect to the template*.ppt.html files`);
    }
  }

  checkHtmlVariant(id, "template.ppt.html", files.html, "zh-CN");
  checkHtmlVariant(id, "template.en.ppt.html", files.htmlEn, "en");
  checkPng(id, "preview.png", files.preview);
  checkPng(id, "preview.en.png", files.previewEn);

  const designs = [
    ["design.md", files.design, ["## 颜色角色", "## 来源与许可", "template.ppt.html"]],
    ["design.en.md", files.designEn, ["## Color roles", "## Source and license", "template.en.ppt.html"]],
  ];
  for (const [label, file, needles] of designs) {
    if (!existsSync(file)) { err(`${id}: missing ${label}`); continue; }
    if (statSync(file).size < 200) err(`${id}: ${label} too small`);
    const text = readFileSync(file, "utf8");
    for (const n of needles) if (!text.includes(n)) err(`${id}: ${label} missing section/text: ${n}`);
  }
  if (existsSync(files.designEn) && /[\u4e00-\u9fff]{8,}/.test(readFileSync(files.designEn, "utf8"))) {
    warn(`${id}: design.en.md contains long Chinese text`);
  }

  if (!existsSync(files.license)) err(`${id}: missing LICENSE.txt`);
  else {
    const lic = readFileSync(files.license, "utf8");
    if (statSync(files.license).size < 200) err(`${id}: LICENSE.txt too small`);
    if (!/MIT License|Apache License/i.test(lic)) err(`${id}: LICENSE.txt does not contain a recognized license text`);
    if (meta.source.license === "Apache-2.0" && !/NOTICE/i.test(lic)) err(`${id}: Apache-2.0 template must include NOTICE attribution`);
  }

  if (!meta.sha256) warn(`${id}: no sha256 block in meta.json`);
  else {
    const expected = {
      html: files.html, htmlEn: files.htmlEn, design: files.design, designEn: files.designEn,
      preview: files.preview, previewEn: files.previewEn,
    };
    for (const [key, file] of Object.entries(expected)) {
      if (!meta.sha256[key]) { err(`${id}: sha256.${key} missing`); continue; }
      if (existsSync(file) && meta.sha256[key] !== sha256File(file)) err(`${id}: sha256.${key} mismatch`);
    }
  }
}

async function resolveUntrustedHashes() {
  if (!untrustedPlayerHashes.size) return;
  const interactive = process.stdin.isTTY && process.stdout.isTTY && !JSON_OUT && !process.env.CI;
  if (interactive) {
    const { createInterface } = await import("node:readline/promises");
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      for (const [hash, refs] of untrustedPlayerHashes) {
        const list = [...refs].slice(0, 4).join(", ") + (refs.size > 4 ? `, … (${refs.size} files)` : "");
        const answer = await rl.question(`New embedded player script hash ${hash}\n  used by: ${list}\nAccept this new script and record it as trusted? [y/N] `);
        if (/^y(es)?$/i.test(answer.trim())) {
          const next = [...new Set([...trustedHashes.hashes, hash])];
          trustedHashes = { version: 1, hashes: saveTrustFile({ version: 1, hashes: next }) };
          console.log(`[ppt-templates] recorded trusted player hash ${hash}`);
        } else {
          err(`untrusted player script hash ${hash} rejected by user (used by ${list})`);
        }
      }
    } finally {
      rl.close();
    }
    for (const hash of [...untrustedPlayerHashes.keys()]) if (trustedHashes.hashes.includes(hash)) untrustedPlayerHashes.delete(hash);
    return;
  }
  for (const [hash, refs] of untrustedPlayerHashes) {
    const list = [...refs].slice(0, 4).join(", ") + (refs.size > 4 ? `, … (${refs.size} files)` : "");
    err(`untrusted player script hash ${hash} (used by ${list}); review it and, if acceptable, run: node tools/validate-ppt-templates.mjs --trust-player-hash ${hash}`);
  }
}

async function main() {
  const indexPath = path.join(ROOT, "index.json");
  if (!existsSync(indexPath)) { err(`missing ${indexPath}`); return; }
  let index;
  try { index = JSON.parse(readFileSync(indexPath, "utf8")); }
  catch (e) { err(`index.json parse failed: ${e.message}`); return; }
  if (index.schema_version !== 1) err(`index.schema_version must be 1`);
  if (index.default_locale !== "zh") err(`index.default_locale must be "zh"`);
  if (!Array.isArray(index.locales) || !index.locales.includes("zh") || !index.locales.includes("en")) {
    err(`index.locales must include zh and en`);
  }
  if (!Array.isArray(index.templates) || !index.templates.length) { err(`index.templates empty`); return; }
  if (index.template_count !== index.templates.length) err(`index.template_count=${index.template_count} but templates.length=${index.templates.length}`);
  info.templates = index.templates.length;
  info.ids = index.templates.map((t) => t.id);
  const indexIds = new Set(index.templates.map((t) => t.id));
  index.templates.forEach((t) => checkTemplate(t, indexIds));
  if (indexIds.size) err(`index has entries without meta validation: ${[...indexIds].join(", ")}`);

  for (const name of ["index.html", "README.md", "README.en.md", "SOURCES.md", "SOURCES.en.md"]) {
    if (!existsSync(path.join(ROOT, name))) err(`missing ${name}`);
  }
  const docsRoot = path.resolve(ROOT, "..", "..", "..");
  const docsPlugin = path.join(docsRoot, ".vuepress", "plugins", "ppt-template-docs.ts");
  if (!existsSync(docsPlugin)) err("missing docs/.vuepress/plugins/ppt-template-docs.ts");
  const gallery = path.join(ROOT, "index.html");
  if (existsSync(gallery) && statSync(gallery).size < 2000) err("index.html gallery page is too small");
  const sources = existsSync(path.join(ROOT, "SOURCES.md")) ? readFileSync(path.join(ROOT, "SOURCES.md"), "utf8") : "";
  const sourcesEn = existsSync(path.join(ROOT, "SOURCES.en.md")) ? readFileSync(path.join(ROOT, "SOURCES.en.md"), "utf8") : "";
  for (const repo of new Set(index.templates.map((t) => t.source.repo))) {
    if (!sources.includes(repo)) err(`SOURCES.md does not mention ${repo}`);
    if (!sourcesEn.includes(repo)) err(`SOURCES.en.md does not mention ${repo}`);
  }
  const diskDirs = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const d of diskDirs) if (!index.templates.some((t) => t.id === d)) warn(`directory not in index: ${d}`);

  for (const t of index.templates) {
    const mp = path.join(ROOT, t.id, "meta.json");
    if (!existsSync(mp)) { err(`${t.id}: missing meta.json`); continue; }
    try {
      const m = JSON.parse(readFileSync(mp, "utf8"));
      if (m.id !== t.id || m.name !== t.name || m.nameEn !== t.nameEn) err(`${t.id}: meta.json differs from index.json`);
    } catch (e) { err(`${t.id}: meta.json parse failed: ${e.message}`); }
  }
  await resolveUntrustedHashes();
}

main().then(() => {
  const result = { ok: errors.length === 0, ...info, errors, warnings };
  if (JSON_OUT) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(`[ppt-templates] root: ${ROOT}`);
    console.log(`[ppt-templates] templates: ${info.templates}`);
    for (const w of warnings) console.log("  warn: " + w);
    for (const e of errors) console.log("  error: " + e);
    console.log(result.ok ? "OK" : `FAILED (${errors.length} error(s))`);
  }
  process.exit(result.ok ? 0 : 1);
}).catch((e) => { console.error("[ppt-templates] fatal:", e); process.exit(2); });
