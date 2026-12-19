#!/usr/bin/env node
/**
 * Documentation image gate.
 *
 * Every markdown image reference in docs/ must:
 *   1. point at a file that exists under .vuepress/public/;
 *   2. live in the language directory of its page (zh page -> /images/zh/…,
 *      en page -> /images/en/…; /images/shared/… is allowed from both);
 *   3. be paired: /images/zh/x.png requires /images/en/x.png and vice versa.
 *
 *   node tools/check-doc-images.mjs [--root docs] [--max-bytes 1572864] [--json]
 *
 * External URLs (http/https/data:) and anchors are ignored.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : fallback;
};
const root = resolve(arg("root", "docs"));
const publicDir = join(root, ".vuepress", "public");
const maxBytes = Number(arg("max-bytes", String(1536 * 1024)));
const asJson = args.includes("--json");

const IMAGE_RE = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".vuepress" || entry.name === ".git") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const errors = [];
const warnings = [];
const pairs = new Map(); // public-relative path -> Set of referencing pages
let checked = 0;

for (const file of walk(root)) {
  const rel = relative(root, file);
  const lang = rel.startsWith(`en${sep}`) ? "en" : "zh";
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(IMAGE_RE)) {
    const ref = match[1];
    if (/^(https?:|data:|mailto:|#)/.test(ref)) continue;
    checked++;
    if (!ref.startsWith("/")) {
      errors.push(`${rel}: relative image path "${ref}" (use /images/<lang>/… absolute paths)`);
      continue;
    }
    const publicPath = ref.replace(/^\//, "").split("?")[0];
    const diskPath = join(publicDir, publicPath);
    if (!existsSync(diskPath)) {
      errors.push(`${rel}: missing file ${ref}`);
      continue;
    }
    if (publicPath.startsWith("images/")) {
      const [, langDir, ...rest] = publicPath.split("/");
      const relImage = rest.join("/");
      if (langDir === "zh" || langDir === "en") {
        if (langDir !== lang) errors.push(`${rel}: ${lang} page references /images/${langDir}/… (${ref})`);
        const key = relImage;
        if (!pairs.has(key)) pairs.set(key, new Set());
        pairs.get(key).add(rel);
      } else if (langDir !== "shared") {
        errors.push(`${rel}: ${ref} is not under images/zh|en|shared`);
      }
      const stat = statSync(diskPath);
      if (stat.size > maxBytes) warnings.push(`${rel}: ${ref} is ${Math.round(stat.size / 1024)}KB (> ${Math.round(maxBytes / 1024)}KB)`);
    }
  }
}

for (const [key, pages] of pairs) {
  for (const lang of ["zh", "en"]) {
    const file = join(publicDir, "images", lang, key);
    if (!existsSync(file)) errors.push(`unpaired image: images/${lang}/${key} missing (referenced by ${[...pages].join(", ")})`);
  }
}

if (asJson) {
  console.log(JSON.stringify({ checked, errors, warnings }, null, 2));
} else {
  for (const warning of warnings) console.log(`WARN ${warning}`);
  for (const error of errors) console.log(`FAIL ${error}`);
  console.log(errors.length === 0 ? `check-doc-images ok: ${checked} reference(s), ${pairs.size} pair(s)` : `check-doc-images failed: ${errors.length} error(s)`);
}
process.exit(errors.length === 0 ? 0 : 1);
