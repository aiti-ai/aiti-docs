---
title: aiti-codehub (R&D hub)
icon: 🗂️
description: One hub for work items and repositories across Yunxiao, GitHub, Gitee, GitLab, CODING, AtomGit|GitCode, CNB, Gitea/Forgejo and Bitbucket — work item search/detail/comments, repositories and branches, clone into a workspace, merge requests; multiple accounts; AI tools and skills.
---

# aiti-codehub (R&D hub)

> **Requirements, branches and sessions in one place.**

![Work items panel (real UI)](/images/en/extensions/aiti-codehub.png)


Brings work items and repositories from your R&D platforms into the workbench, so you stop hunting across a browser, an IDE and a chat for "which branch belongs to this requirement, and which conversation produced it".

## Two surfaces

- **Work items**: Yunxiao projects / work items (search, filters, detail, comments, custom fields); CODING project collaboration (requirements / defects / tasks / epics, project-scoped); GitHub / Gitee / AtomGit|GitCode / CNB / Gitea|Forgejo / Bitbucket issues (repo-scoped list / detail / comments). Rich text and Markdown descriptions render properly; images and attachments inside Yunxiao work items are proxied by the extension, and the PAT never reaches the browser.
- **Repositories**: namespace / group → repository → branches; favorites and clone URLs; clone straight from *Get a workspace* (through the `aiti-quickstart` clone engine); create merge requests on Yunxiao and CODING.

Both surfaces dock in the right panel by default and can float or move to the left sidebar; *Recent* belongs to the work-items surface and *Settings* is shared.

## Multiple accounts

A platform can hold several accounts (personal + work + bot): the default account keeps the platform id, extra ones use a stable id such as `github~work`; each has its own credentials, favorites, recents and cache, with an editable alias. GitHub can also reuse the local `gh` CLI login.

## AI and workspace

- `aiti_codehub_*` tools: query work items, read repositories / branches, create a branch from a template; write operations such as creating merge requests are off by default and must be enabled explicitly.
- Three skills let the AI read the details on demand; a work item can be copied as a template, written into the commit box, or sent to the current or a new session.
- Clones appear as a *Code hosting* source tab in *Get a workspace*; start a new session right after cloning.

## Platforms and auth

| Platform | Auth | Work items | Code | Merge requests |
|---|---|---|---|---|
| Yunxiao | PAT + OAuth (DCR + PKCE, zero setup) | projects / work items | groups / repositories / branches | create |
| GitHub | PAT + device code + local `gh` | issues | orgs / repositories / branches | read-only |
| Gitee | PAT | issues | orgs / repositories / branches | read-only |
| GitLab | PAT + device code (17.1+) | issues | groups / repositories / branches | read-only |
| CODING | PAT | projects / requirements / defects / tasks / epics | projects / repositories / branches | create |
| AtomGit\|GitCode | PAT | issues | orgs / repositories / branches | read-only |
| CNB | PAT | issues | orgs / repositories / branches | read-only |
| Gitea / Forgejo | PAT (self-hosted) | issues | orgs / repositories / branches | read-only |
| Bitbucket | PAT (account + API token) | issues | workspaces / repositories / branches | read-only |

Self-hosted GitLab, GitHub Enterprise, Gitea and Forgejo are supported through `baseUrl`; AtomGit and GitCode share one API (merged in late 2025, accounts carry over — api.atomgit.com by default, api.gitcode.com as an override).

## Install

Bundled with **aiti-agent** (`@aiti-ai/pi-web`) releases (npm package, release archive and docker images all carry it) — enable it from the in-app extension manager (ExtMan / App Center). A standalone npm package is not published yet.

Manual install: place this package at `~/.pi/web/extensions/aiti-codehub/` and reload. Credentials are stored server-side under `config/providers/<id>.json` (mode 0600) and are never echoed by the API.
