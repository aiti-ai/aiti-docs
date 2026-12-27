---
title: draw.io Diagrams (aiti-drawio-selfhost)
icon: 📐
description: "Self-hosted .drawio support for aiti-editor: read-only preview (draw.io viewer) + visual editing (self-hosted draw.io embed editor), fully offline without Docker"
---

# aiti-drawio-selfhost

> ❝ **Diagrams live in the file — preview and edit are self-hosted, nothing leaves the intranet.** ❞

The `.drawio` (draw.io / diagrams.net) support extension for [aiti-editor](/en/extensions/aiti-editor.html), following the `aiti-<filetype>-<impl>` naming convention.
Opening a `.drawio` file starts in **read-only preview**; switch to the full draw.io editor for **visual editing** and save back to the file.
The official draw.io static runtime is served by this extension on the same origin — **no Docker, no Java, no desktop app and no third-party online service**, with zero external requests at runtime.

## Capabilities

- **Read-only preview (default)**: draw.io viewer renders SVG with pages, zoom, layers and lightbox; both compressed and uncompressed `<mxfile>` work
- **Visual editing**: switch to Edit for the official draw.io editor (embed-mode iframe) — drag-and-drop shapes, styles, connectors and multiple pages
- **Save and conflict handling**: persists through aiti-editor's existing `/save` endpoint (optimistic mtime lock); when the file changed on disk a 409 shows an in-panel conflict bar — **overwrite disk / reload from disk / cancel**
- **Live refresh**: follows external changes through aiti-editor's `onFileChanged` (ed-watch event stream, no polling); a dirty editor is never overwritten — it shows a notice instead
- **Preview / edit handoff**: switching to Preview shows unsaved edits with a "reload from disk" action; switching back to Edit keeps the unsaved buffer
- **Open With**: the built-in Text Editor remains available for raw XML editing (XML highlighting) and both editors can be switched from the toolbar ▦ menu
- **Fully self-hosted**: the draw.io 33.0.9 static runtime (Apache-2.0, ~49MB, SHA-256 pinned) ships in the npm package and is served by the extension's own `/api/extensions/aiti-drawio-selfhost/drawio/*` route; `offline=1&pwa=0` disables cloud storage, plugins and the Service Worker; PreConfig/PostConfig point exported links and resources at this instance

## Feature switch

- `drawio.edit`: when off, `.drawio` keeps read-only preview only (editing capability disabled)

## Install

This package is **standalone by default**: it is not bundled in the `@aiti-ai/pi-web` main package, Docker images or release archives. Install it on demand from the in-app extension manager (ExtMan / App Center), or manually place it at `~/.pi/web/extensions/aiti-drawio-selfhost/` and reload.

- Requires [aiti-editor](/en/extensions/aiti-editor.html) (the multi-editor arbitration host)
- The npm tarball ships `vendor/drawio/` (~49MB unpacked); in a source checkout run `node tools/vendor-drawio.mjs` once (pinned download + SHA-256 verification + runtime subset materialization)
- Release / upgrade: published independently; upgrading draw.io means updating `vendor/drawio.lock.json`, re-running the materializer and re-testing

## Limitations

- No real-time multi-user collaboration (draw.io open source ships no RT service)
- Saving expands compressed XML into an uncompressed `<mxfile>` (the file can grow)
- Saving inherits aiti-editor `/save`'s 1MB limit (413 above it; the UI reports a save failure)
- Save As is not supported yet (the UI suggests copying the file and editing the copy)
- `.drawio.png` / `.drawio.svg` embedded diagrams are not taken over (they stay with the image viewer)
- The same-origin iframe trusts the pinned official draw.io static build (version + SHA-256 locked)

## Technical notes

- Multi-editor provider: `selector: { extensions: [".drawio"] }`, `priority: "preferred"` (ahead of the Monaco text provider), `capabilities: ["preview","edit"]`, `defaultCapability: "preview"`
- Preview page `web/preview.html` loads local `viewer-static.min.js` + `stencils.min.js`; the parent sends XML via `postMessage`, with pages / zoom / layers / lightbox
- Edit iframe uses the draw.io embed protocol (`embed=1&proto=json&offline=1&pwa=0`): `init → load(xml, autosave:1)`, `autosave`/`save` return the full `<mxfile>`; the parent tracks its own save baseline mtime so external changes surface as 409
- Static route: `/drawio/status`, `/drawio/preview.html`, `/drawio/<rel>`; rejects path traversal / backslashes / drive letters / NUL, with MIME, ETag/304, `frame-ancestors 'self'` and `nosniff`
- Materializer: `tools/vendor-drawio.mjs` pins tag v33.0.9 and the archive SHA-256 from `vendor/drawio.lock.json` and extracts only the browser runtime subset; `vendor/drawio/` is not tracked in git and ships with the npm package / deployment

## Upstream and licenses

- [draw.io / diagrams.net](https://github.com/jgraph/drawio) (Apache-2.0) — editor and read-only viewer runtime; pinned to v33.0.9 (commit `cdf72adc…`), license text shipped with the package
- This extension: MIT
