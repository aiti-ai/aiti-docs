---
title: File Editor (aiti-editor)
icon: ✍️
description: Extensible editor — Monaco editing take over + save (mtime conflict 409 + whitelist/size checks) + archive extraction + unified image viewer (message images and file images unified, zoom · pinch · info panel)
---

# aiti-editor

> ❝ **See wrong code, fix it on the spot — no switching out to open an IDE.** ❞

![Right file panel: Markdown preview with a table of contents](/images/en/extensions/aiti-editor.png)


pi-web file editor extension (extensible editor architecture):

- **fileViewer slot take over**: text-like files are rendered by the extension component (Monaco editing); non-text goes to the core's legacy viewer
- **Unified image preview hosting (2026-09-17)**: images popped from the message list/input box/markdown (base64/API URLs, no disk path) share the same full-featured viewer with on-disk image files (zoom · pinch · pan · rotate · info panel · copy · download). The host invokes it via `__aitiEditor.openImagePreview(src,{alt})` (the host side has no image container/image tab; lazy extensions are materialized idempotently by the entry bridge); the extension presents it as a floating window — dialogs slot + aiti-float contract (drag / small-screen fullscreen); without aiti-float installed, its own fixed positioning serves as the fallback; when the extension is unavailable on the host side it falls back to the upstream native lightbox. On small screens the toolbar wraps with bounded width and no overflow; the checkerboard background follows the host theme.
- **Save**: `POST /save` fs write + baseMtime conflict detection (409) + whitelist/size checks
- **Read/watch**: goes through its own ticketed endpoints (paths never appear in URLs, preventing access-log leaks) — `POST /ticket` (TTL 1h sliding renewal) exchanges for a ticket → `/t/<ticket>/raw|stat|file` (provider delegation + Range streaming); watch is its own fs.watch (300ms debounce) → pushed via the event-bus topic `ed-watch`, auto-stops after 30min idle
- **Archive extraction**: 7-Zip chain — use the system install when present; otherwise justget races multiple sources to download a portable 7za, cached locally
- **Delivered** (formerly the M2+ roadmap): the `window.__aitiEditor` registry is open; file provider registration (registerFileProvider + `/file` delegation); Markdown smart preview (editor.mdPreviewSmart); TS sibling-file extraLib (/ts-siblings)
- **Document preview**: ticketed `/preview` (CSP sandbox + opaque origin + `noscript=1` can strip author scripts); soffice-to-PDF conversion (doc-pdf, feature `soffice.path`); convert to an editable format and save-as (`POST /convert-saveas`: .doc→.docx / .ppt→.pptx); AI self-management skill install-soffice
- **HTML preview trust model (2026-12)**: previews run sandboxed by default, with images/media replaced by placeholders. Before loading, the buffered HTML is audited inertly with the browser's own DOMParser (script surface, nested documents, external fetches, CSS vectors): a clean document is trusted automatically but carries a tight CSP (`connect/form/frame/object/worker none`; media only from the namespace origin plus `data:`/`blob:`). The user can also trust explicitly to run same-origin with full access (this time only, not persisted); a manual revoke is never overridden by the audit. The decision is stored on the path ticket (`POST /t/<ticket>/preview-trust`), so URLs carry no `trusted`/`tight` parameters.
- **Namespace-aware preview resources (2026-12)**: relative and `/`-rooted references resolve against the document directory, and `..` stops at the ticket namespace root; root-absolute HTML attributes and CSS `url()` are rewritten with an injected `<base>`, and expired tickets are re-issued when the window regains focus; broken images become labelled placeholders. Image tabs are listed from the image's own directory, so prev/next is not lost to the project-wide scan cap.
- **Downloading original bytes**: `/file?download=1` serves an RFC 6266 attachment (UTF-8 `filename*`, so mobile browsers that ignore `<a download>` still save it); the download action forces a fresh ticket (the in-memory ticket map is dropped on extension reload, which made stale tickets 403) and a failed ticket issuance surfaces a notice instead of failing silently.
- **Editor surroundings**: file rename/move (`/rename` `/move`); unsaved edit cache (cache-write/read/delete, survives reopen); git change markers (git-changes/git-base); session-files session file aggregation; `GET/PUT /prefs` preferences (editor-prefs.json covered by the aiti-configs backup)

Depends on js-yaml / sql-formatter / tar-stream / yauzl / exifr / @aiti-ai/ext-shared.

## Upstream and licenses

- [Monaco Editor](https://github.com/microsoft/monaco-editor) (MIT) — the editing view; the `monaco/vs` AMD assets ship with the package and the license text (`monaco/LICENSE`, `monaco/ThirdPartyNotices.txt`) travels with them
