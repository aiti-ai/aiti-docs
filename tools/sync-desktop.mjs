#!/usr/bin/env node
// Keep docs/.vuepress/public/desktop.json in sync with the latest
// pi-web-desktop release. aiti.pw serves this file, and the pi-web host reads
// it (lib/desktop-update.ts) for the update center's desktop section.
//
// Usage:
//   node tools/sync-desktop.mjs --manifest <desktop.json>   # from a local build
//   node tools/sync-desktop.mjs --latest                     # latest GitHub release
//   node tools/sync-desktop.mjs --tag pi-web-desktop-v0.1.0  # a specific release
//   node tools/sync-desktop.mjs --latest --out /tmp/desktop.json --dist
//   node tools/sync-desktop.mjs --latest --check   # exit 1 when the public copy is stale
//
// Env: GITHUB_TOKEN (optional, raises GitHub API limits),
//      AITI_RELEASE_REPO (default aiti-ai/aiti-ai).
// An empty {"channels": {}} manifest is valid: no desktop release published yet.

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = join(ROOT, "docs", ".vuepress", "public");
const DIST_DIR = join(ROOT, "docs", ".vuepress", "dist");
const REPO = process.env.AITI_RELEASE_REPO || "aiti-ai/aiti-ai";

const args = process.argv.slice(2);
const opt = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);
const has = (flag) => args.includes(flag);

/** Defensive shape check shared with the host's parser expectations. */
function validateManifest(raw) {
  if (!raw || typeof raw !== "object" || !raw.channels || typeof raw.channels !== "object") {
    throw new Error("desktop.json: channels must be an object");
  }
  for (const [name, channel] of Object.entries(raw.channels)) {
    if (!channel || typeof channel !== "object") throw new Error(`desktop.json: channel ${name} is not an object`);
    if (channel.assets !== undefined) {
      if (!channel.assets || typeof channel.assets !== "object") throw new Error(`desktop.json: ${name}.assets must be an object`);
      for (const [key, asset] of Object.entries(channel.assets)) {
        if (typeof asset?.url !== "string" || typeof asset?.sha256 !== "string") {
          throw new Error(`desktop.json: ${name}.assets.${key} needs url and sha256`);
        }
      }
    }
  }
  return raw;
}

async function fetchReleaseManifest({ tag = null } = {}) {
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const url = tag
    ? `https://api.github.com/repos/${REPO}/releases/tags/${tag}`
    : `https://api.github.com/repos/${REPO}/releases?per_page=30`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status} for ${url}`);
  const body = await response.json();
  const releases = Array.isArray(body) ? body : [body];
  const release = releases.find((entry) => entry.tag_name?.startsWith("pi-web-desktop-v"));
  if (!release) throw new Error("no pi-web-desktop release found");
  const asset = release.assets?.find((entry) => entry.name === "desktop.json");
  if (!asset) throw new Error(`${release.tag_name} has no desktop.json asset`);
  const download = await fetch(asset.browser_download_url, { headers });
  if (!download.ok) throw new Error(`desktop.json download failed: HTTP ${download.status}`);
  return { manifest: validateManifest(await download.json()), tag: release.tag_name };
}

async function main() {
  let manifest;
  let source;
  if (opt("--manifest")) {
    const path = opt("--manifest");
    manifest = validateManifest(JSON.parse(readFileSync(path, "utf8")));
    source = path;
  } else if (has("--latest") || opt("--tag")) {
    const fetched = await fetchReleaseManifest({ tag: opt("--tag") });
    manifest = fetched.manifest;
    source = `${REPO}@${fetched.tag}`;
  } else {
    console.error("usage: sync-desktop.mjs --manifest <file> | --latest | --tag <tag> [--out <file>] [--dist]");
    process.exit(1);
  }

  const out = opt("--out") || join(PUBLIC_DIR, "desktop.json");
  if (has("--check")) {
    // Same document, any key order: this guards against a release whose
    // assets were re-uploaded (same tag, new sha256) while aiti.pw kept the
    // old copy - the update center then rejects every download.
    const stable = (value) => {
      if (Array.isArray(value)) return value.map(stable);
      if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
      return value;
    };
    let current = null;
    try { current = JSON.parse(readFileSync(out, "utf8")); } catch { /* missing counts as stale */ }
    if (JSON.stringify(stable(current)) !== JSON.stringify(stable(manifest))) {
      console.error(`desktop.json is stale: ${out} does not match ${source}`);
      console.error("run: node tools/sync-desktop.mjs " + args.filter((arg) => arg !== "--check").join(" "));
      process.exit(1);
    }
    console.log(`desktop.json is in sync with ${source}`);
    return;
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`desktop.json <- ${source} (${Object.keys(manifest.channels).length} channel(s))`);

  if (has("--dist")) {
    mkdirSync(DIST_DIR, { recursive: true });
    cpSync(out, join(DIST_DIR, "desktop.json"));
    console.log(`copied to ${join(DIST_DIR, "desktop.json")}`);
  }
}

main().catch((error) => {
  console.error(`sync-desktop: ${error.message}`);
  process.exit(1);
});
