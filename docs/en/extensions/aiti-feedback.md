---
title: aiti-feedback (Report a Problem)
icon: 💬
description: File feedback from inside the UI — the dialog previews the sanitized final text and opens a prefilled GitHub issue; zero tokens, zero server, session content never read automatically.
---

# Report a Problem (aiti-feedback)

> **Reporting a problem should not start with pasting logs and scrubbing them by hand.**

![Report an issue panel (real UI)](/images/en/extensions/aiti-feedback.png)


Toolbar "Report an issue" → a dialog (type / title / description / repro steps / an optional paste box) with a live **preview of the final, sanitized content** → one click opens a prefilled GitHub issue. You log into GitHub yourself and hit Submit.

## Privacy model

- **The preview is the final content**: internal domains, private IPs, internal repo names, paths and common token shapes are already placeholders — what you see is what gets filed.
- **Environment info is opt-in-complete, on by default**: UA / platform / language / page path (query stripped), never session content.
- **Session content is never read automatically**: only a voluntary paste box, which is sanitized too.
- **Overflow fallback**: when the GitHub prefill gets too long it is truncated, with the full text copied to the clipboard.
- **No backend**: a pure client extension — no tokens issued, nothing proxied through a server.

## Surface

| Area | Content |
|---|---|
| Type | Bug / suggestion / other |
| Required | Description (title optional, one-line summary) |
| Optional | Repro steps, session-context paste, contact (public) |
| Preview | Sanitized markdown + "copy all" |
| Action | Open GitHub with the issue prefilled |
