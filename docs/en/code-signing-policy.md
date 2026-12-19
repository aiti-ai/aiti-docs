---
title: Code Signing Policy
icon: 🔏
description: Code signing policy for the pi-web desktop installer and native binaries — SignPath Foundation certificate, release process and verification
tags: [policy, desktop, signing]
---

# Code Signing Policy

This page documents the code signing practice for the pi-web desktop app
(Windows installer and native binaries) to satisfy the requirements of the
[SignPath Foundation](https://signpath.org) free code signing program for open
source projects, and to help users verify the origin and integrity of
downloaded artifacts.

## What we sign

- Windows installers (`pi-web-desktop-<version>-x64/arm64-setup.exe`)
- Native shell executables (`aiti-desktop-widget-win32-x64/arm64.exe`, shipped
  as the platform packages `@aiti-ai/aiti-desktop-widget-win32-*`)

Linux (deb/rpm/AppImage/tar.gz/zip) and macOS (dmg) are not covered by this
signature: Linux packages rely on their distribution/repository integrity
mechanisms; macOS Developer ID signing and notarization are handled separately.

## Certificate and process

- The code signing certificate is provided by the **SignPath Foundation**
  (issued by Sectigo under the aiti-ai project identity) through its free
  program for qualifying open source projects. The private key lives in the
  Foundation's HSM and cannot be exported by any team member.
- Signing happens in **GitHub Actions**, a Trusted Build System recognized by
  SignPath: build artifacts are submitted for signing through the official
  GitHub Action before release.
- **Every release requires a manual approval step**: the signing request must be
  approved by a project maintainer in the SignPath console before it is signed.
  This is the program's core safeguard against supply chain abuse.
- All team members' GitHub accounts have multi-factor authentication (MFA)
  enabled.

## How to verify

- Every release ships a `checksums.txt` (sha256). Verify your download against it.
- Signed Windows artifacts show the signer (SignPath Foundation / aiti-ai
  project) under file properties → Digital Signatures.
- Download only from official channels:
  [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases) (and the
  [Gitee mirror](https://gitee.com/aiti-ai/aiti-ai/releases)), npm (`@aiti-ai/*`),
  and [aiti.pw](https://aiti.pw).

## License and builds

- The project is MIT licensed (single license, no commercial dual-licensing).
- Signed windows binaries are built on GitHub Actions (a trusted build system);
  odd patch versions are unsigned transitional builds, even patch versions are
  signed builds.

## Contact and reporting

To report a signing anomaly or a suspected supply chain issue, open an issue on
the [aiti-ai repository](https://github.com/aiti-ai/aiti-ai/issues).
