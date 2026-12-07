#!/usr/bin/env node
/**
 * build-demo-zips — package the two built-in demo projects into the docs site.
 *
 * Sources live in the aiti-ai checkout (sibling by default, or --src / AITI_AI_DIR):
 *   examples/aiti-vue-demo   → gomoku-vue-demo.zip   (Vue 3 + aiti-devtools game)
 *   extensions/demo          → aiti-extension-demo.zip (demo + demo-lazy package)
 *
 * Output (not committed, .gitignore'd): docs/.vuepress/public/demos/
 *   gomoku-vue-demo.zip, aiti-extension-demo.zip, manifest.json
 *
 * The quickstart extension downloads manifest.json + the zips from the deployed site,
 * verifies sha256 and extracts them into ~/Documents/aiti-projects. CI clones aiti-ai
 * before running this; a local run without the checkout warns and skips (--optional),
 * so docs builds never depend on a sibling checkout existing.
 *
 * Usage:
 *   node tools/build-demo-zips.mjs [--src <aiti-ai dir>] [--out <dir>] [--optional] [--force]
 *   node tools/build-demo-zips.mjs --check      # exit 1 when the built zips are stale
 */
import { createHash } from "node:crypto";
import { createWriteStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const require_ = createRequire(import.meta.url);
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const opt = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};
const FLAGS = ["--optional", "--force", "--check"];
const VALUE_FLAGS = ["--src", "--out"];
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (VALUE_FLAGS.includes(arg)) { i += 1; continue; }
  if (FLAGS.includes(arg)) continue;
  console.error(`[demos] unexpected argument: ${arg}`);
  process.exit(2);
}

const SRC = resolve(opt("--src") || process.env.AITI_AI_DIR || join(REPO, "..", "aiti-ai"));
const OUT = resolve(opt("--out") || join(REPO, "docs", ".vuepress", "public", "demos"));
const OPTIONAL = has("--optional");
const FORCE = has("--force");
const CHECK = has("--check");

const FIXED_MTIME = new Date("1980-01-01T00:00:00Z");
const COMMON_EXCLUDE = new Set([".git", ".DS_Store", "node_modules", "package-lock.json"]);

const DEMOS = [
  {
    id: "gomoku-vue-demo",
    root: "gomoku-vue-demo",
    name: "五子棋 · aiti-devtools 演示",
    nameEn: "Gomoku · aiti-devtools demo",
    src: "examples/aiti-vue-demo",
    exclude: new Set([...COMMON_EXCLUDE, "dist"]),
  },
  {
    id: "aiti-extension-demo",
    root: "aiti-extension-demo",
    name: "扩展样板间 · aiti-ai 扩展体系",
    nameEn: "Extension showcase · aiti-ai extensions",
    src: "extensions/demo",
    exclude: new Set([...COMMON_EXCLUDE, "AGENTS.md", ".npmignore"]),
    skipFiles: (rel) => rel.endsWith(".test.mjs") || rel === "tools/deploy.mjs",
  },
];

function log(line) { console.log(`[demos] ${line}`); }

function run(cmd, cmdArgs, cwd, timeout = 240_000) {
  const res = spawnSync(cmd, cmdArgs, { cwd, stdio: "inherit", shell: false, timeout });
  if (res.status !== 0) throw new Error(`${cmd} ${cmdArgs.join(" ")} failed (exit ${res.status ?? res.signal})`);
}

function listFiles(root, exclude, skipFiles) {
  const out = [];
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const abs = join(dir, entry.name);
      const rel = relative(root, abs).replaceAll("\\", "/");
      if (entry.isDirectory()) {
        if (exclude.has(entry.name)) continue;
        walk(abs);
      } else if (entry.isFile()) {
        if (exclude.has(entry.name) || skipFiles?.(rel)) continue;
        out.push(rel);
      }
    }
  };
  walk(root);
  return out.sort();
}

function sha256OfFile(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

function hashSourceTree() {
  const hash = createHash("sha256");
  for (const demo of DEMOS) {
    const dir = join(SRC, demo.src);
    for (const rel of listFiles(dir, demo.exclude, demo.skipFiles)) {
      hash.update(`${demo.id}/${rel}\0`);
      hash.update(readFileSync(join(dir, rel)));
      hash.update("\0");
    }
  }
  return hash.digest("hex");
}

function newestMtime(dir, skip = new Set(["node_modules", ".git"])) {
  let newest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) newest = Math.max(newest, newestMtime(abs, skip));
    else newest = Math.max(newest, statSync(abs).mtimeMs);
  }
  return newest;
}

/** Build the demo package's client bundles (JSX + lazy copy) when missing or stale. */
function ensureDemoClient() {
  const demoDir = join(SRC, "extensions/demo");
  const dist = join(demoDir, "dist", "demo-jsx.mjs");
  const lazyDist = join(demoDir, "lazy", "dist", "demo-lazy-client.mjs");
  const sources = [
    join(demoDir, "client"),
    join(demoDir, "lazy", "client"),
    join(demoDir, "index.ts"),
    join(demoDir, "lazy", "index.ts"),
  ].filter(existsSync);
  const newestSource = Math.max(...sources.map((p) => (statSync(p).isDirectory() ? newestMtime(p) : statSync(p).mtimeMs)));
  const builtAt = Math.min(
    existsSync(dist) ? statSync(dist).mtimeMs : 0,
    existsSync(lazyDist) ? statSync(lazyDist).mtimeMs : 0,
  );
  if (!FORCE && builtAt > newestSource) {
    log("demo client bundles are up to date");
    return;
  }
  if (!existsSync(join(demoDir, "node_modules"))) {
    log("installing demo package dependencies…");
    run("npm", ["install", "--no-audit", "--no-fund"], demoDir);
  }
  log("building demo client bundles…");
  run(process.execPath, ["tools/build-client.mjs"], demoDir, 180_000);
}

async function writeZip(sourceDir, rootName, outFile, exclude, skipFiles) {
  const yazl = require_("yazl");
  const zip = new yazl.ZipFile();
  for (const rel of listFiles(sourceDir, exclude, skipFiles)) {
    zip.addFile(join(sourceDir, rel), `${rootName}/${rel}`, { mtime: FIXED_MTIME, mode: 0o644, compress: true });
  }
  zip.end();
  const tmp = `${outFile}.tmp-${process.pid}`;
  await pipeline(zip.outputStream, createWriteStream(tmp));
  renameSync(tmp, outFile);
}

function readJson(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
}

function gitInfo() {
  try {
    const head = spawnSync("git", ["-C", SRC, "rev-parse", "HEAD"], { encoding: "utf8" });
    const dirty = spawnSync("git", ["-C", SRC, "status", "--porcelain"], { encoding: "utf8" });
    return {
      commit: head.status === 0 ? head.stdout.trim() : null,
      dirty: dirty.status === 0 ? dirty.stdout.trim().length > 0 : null,
    };
  } catch {
    return { commit: null, dirty: null };
  }
}

function versionOf(dir) {
  const pkg = readJson(join(dir, "package.json"));
  return typeof pkg?.version === "string" ? pkg.version : undefined;
}

async function main() {
  if (!existsSync(SRC) || !existsSync(join(SRC, "extensions", "demo"))) {
    const message = `aiti-ai checkout not found at ${SRC} (pass --src or set AITI_AI_DIR)`;
    if (OPTIONAL) {
      console.warn(`[demos] ${message} — skipping (docs build continues without zips)`);
      return;
    }
    throw new Error(message);
  }
  for (const demo of DEMOS) {
    if (!existsSync(join(SRC, demo.src))) throw new Error(`demo source missing: ${join(SRC, demo.src)}`);
  }

  ensureDemoClient();
  const sourceHash = hashSourceTree();
  const manifestFile = join(OUT, "manifest.json");
  const existing = readJson(manifestFile);

  if (CHECK) {
    if (!existing || existing.schema !== 1) throw new Error("manifest.json missing (run without --check first)");
    if (existing.source?.hash !== sourceHash) throw new Error("demo zips are stale: source hash changed (rebuild them)");
    for (const demo of DEMOS) {
      const file = join(OUT, demo.id + ".zip");
      if (!existsSync(file)) throw new Error(`missing zip: ${file}`);
      const item = existing.demos?.find((d) => d.id === demo.id);
      if (!item || item.sha256 !== sha256OfFile(file)) throw new Error(`zip hash mismatch: ${demo.id}`);
    }
    log("demo zips are up to date");
    return;
  }

  const unchanged = !FORCE && existing?.schema === 1 && existing.source?.hash === sourceHash
    && DEMOS.every((demo) => {
      const file = join(OUT, demo.id + ".zip");
      const item = existing.demos?.find((d) => d.id === demo.id);
      return existsSync(file) && item && item.sha256 === sha256OfFile(file);
    });
  if (unchanged) {
    log("demo zips already match the current sources — skipping rebuild");
    return;
  }

  mkdirSync(OUT, { recursive: true });
  const manifest = {
    schema: 1,
    generatedAt: new Date().toISOString(),
    source: { repo: "aiti-ai/aiti-ai", ...gitInfo(), hash: sourceHash },
    demos: [],
  };

  for (const demo of DEMOS) {
    const sourceDir = join(SRC, demo.src);
    const file = join(OUT, demo.id + ".zip");
    log(`packing ${demo.id} → ${relative(REPO, file)}`);
    await writeZip(sourceDir, demo.root, file, demo.exclude, demo.skipFiles);
    manifest.demos.push({
      id: demo.id,
      name: demo.name,
      nameEn: demo.nameEn,
      dir: demo.root,
      file: `${demo.id}.zip`,
      size: statSync(file).size,
      sha256: sha256OfFile(file),
      ...(versionOf(sourceDir) ? { version: versionOf(sourceDir) } : {}),
    });
  }

  const tmp = `${manifestFile}.tmp-${process.pid}`;
  writeFileSync(tmp, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  renameSync(tmp, manifestFile);
  log(`wrote ${relative(REPO, manifestFile)} (${manifest.demos.map((d) => `${d.id} ${d.size}B`).join(", ")})`);
}

main().catch((error) => {
  console.error(`[demos] ${error?.message ?? error}`);
  process.exit(1);
});
