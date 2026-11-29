#!/usr/bin/env node
// sync-releases.mjs — 从 aiti-ai 仓 GitHub Releases 拉取英文 release notes → releases/en/*.md
//
// 数据契约：aiti-ai 仓的 file-based release notes（scripts/draft-release-notes.mjs 起草、
// assemble-release-notes.mjs 装配为 Release body，Highlights 中英双语）。英文原件落
// releases/en/<tag>.md；默认中文摘要在 releases/<tag>.md，由本脚本从 body 的「### 中文」
// 段自动抽取 —— 没有中文段的旧版本保留现有中文文件不动。
// 旧版本（file-based 管线之前）body 只有 compare 链接 → 也落盘（substantive:false，
// 文档站展示为"见 GitHub"），保证时间线完整。
//
// 用法：
//   node tools/sync-releases.mjs                # 拉取全部 release，跳过本地已有的 tag
//   node tools/sync-releases.mjs --force        # 覆盖本地已有文件
//   node tools/sync-releases.mjs --tag v0.x.y   # 只拉一个
//
// 幂等：文件内容与远端一致时跳过；GITHUB_TOKEN 可选（提额）。
import { writeFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "releases", "en");
const REPO = "aiti-ai/aiti-ai";
const TOKEN = process.env.GITHUB_TOKEN || "";
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const onlyTag = args.includes("--tag") ? args[args.indexOf("--tag") + 1] : null;

/** Pull the Chinese Highlights bullets out of a bilingual release body. */
export function extractZhHighlights(body) {
  const out = [];
  let inZh = false;
  for (const line of String(body || "").split("\n")) {
    if (/^###\s+(?:中文|中文（简体）|Chinese)\s*$/.test(line)) { inZh = true; continue; }
    if (/^#{2,3}\s+/.test(line)) { if (inZh) break; continue; }
    if (inZh && /^[-*]\s+/.test(line)) out.push(line.trim());
  }
  return out;
}

const api = async (path) => {
  const headers = { Accept: "application/vnd.github+json" };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${path} → ${res.status}`);
  return res.json();
};

async function main() {
mkdirSync(OUT, { recursive: true });
const releases = await api(`/repos/${REPO}/releases?per_page=100`);
const remoteTags = new Set(releases.filter((r) => !r.draft).map((r) => r.tag_name));
let added = 0, skipped = 0, updated = 0, pruned = 0;
for (const r of releases) {
  if (r.draft) continue;
  const tag = r.tag_name;
  if (onlyTag && tag !== onlyTag) continue;
  const file = join(OUT, `${tag}.md`);
  // 在 body 顶部补一行 frontmatter 式元信息（日期），便于时间线展示；其余原样
  const date = (r.published_at || r.created_at || "").slice(0, 10);
  const body = `<!-- release-date: ${date} -->\n${r.body || ""}\n`;
  if (existsSync(file) && !FORCE) { skipped++; continue; }
  if (existsSync(file) && readFileSync(file, "utf8") === body) { skipped++; continue; }
  writeFileSync(file, body);
  if (existsSync(file) && FORCE) updated++; else added++;
  // Default-locale summary: the bilingual Highlights carry the Chinese bullets.
  // Absent (older releases) → leave any hand-written zh file alone.
  const zhPath = join(ROOT, "releases", `${tag}.md`);
  const zhBullets = extractZhHighlights(r.body || "");
  if (zhBullets.length) {
    const zhBody = `<!-- release-date: ${date} -->\n## Highlights\n\n${zhBullets.join("\n")}\n`;
    if (!existsSync(zhPath) || readFileSync(zhPath, "utf8") !== zhBody) {
      writeFileSync(zhPath, zhBody);
      console.log(`  ↳ zh summary: ${zhBullets.length} highlight(s)`);
    }
  }
  console.log(`+ ${tag} (${date})`);
}
// Prune: a release deleted upstream must not linger in the docs timeline —
// delete the local file the remote no longer has.
for (const name of readdirSync(OUT)) {
  const m = name.match(/^(v.+)\.md$/);
  if (!m || remoteTags.has(m[1])) continue;
  const file = join(OUT, name);
  const body = readFileSync(file, "utf8");
  if (!FORCE && !body.includes("release-date:")) continue; // un-synced stray file — leave it alone
  rmSync(file);
  pruned++;
  console.log(`- ${name} (gone upstream)`);
}
console.log(`[sync-releases] added=${added} updated=${updated} skipped=${skipped} pruned=${pruned} → ${OUT}`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) await main();
