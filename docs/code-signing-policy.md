---
title: 代码签名政策
icon: 🔏
description: pi-web 桌面版安装包与二进制的代码签名政策——SignPath Foundation 证书、发布流程与校验方式
tags: [policy, desktop, signing]
---

# 代码签名政策

本页说明 pi-web 桌面版（Windows 安装包与原生二进制）的代码签名实践，以满足
[SignPath Foundation](https://signpath.org) 开源代码签名计划的要求，并帮助用户验证
所下载产物的来源与完整性。

## 我们签名什么

- Windows 安装器（`pi-web-desktop-<版本>-x64/arm64-setup.exe`）
- 原生 shell 可执行文件（`aiti-desktop-widget-win32-x64/arm64.exe`，作为平台包
  `@aiti-ai/aiti-desktop-widget-win32-*` 分发）

Linux（deb/rpm/AppImage/tar.gz/zip）与 macOS（dmg）暂不在本签名范围：Linux 包依赖
发行版/仓库自身的完整性机制；macOS 的 Developer ID 签名与公证另行处理。

## 证书与流程

- 代码签名证书由 **SignPath Foundation** 提供（Sectigo 签发，aiti-ai 项目名义），
  面向合格开源项目的免费计划；私钥托管在 Foundation 的 HSM 中，任何团队成员都
  无法直接导出。
- 签名在 **GitHub Actions**（SignPath 认可的受信任构建系统）中完成：编译产物在
  发布前通过官方 GitHub Action 提交签名请求。
- **每次发布需要一次人工审批**：签名请求在 SignPath 控制台由项目维护者人工批准
  后才会签名。这是该计划防供应链滥用的核心机制。
- 团队成员的 GitHub 账号均启用多因素认证（MFA）。

## 如何验证

- 每个 Release 提供 `checksums.txt`（sha256）。下载产物后请核对校验和。
- 已签名的 Windows 产物可在文件属性 → 数字签名中查看签名者
  （SignPath Foundation / aiti-ai 项目）。
- 请仅从官方渠道下载：
  [GitHub Releases](https://github.com/aiti-ai/aiti-ai/releases)（及
  [Gitee 镜像](https://gitee.com/aiti-ai/aiti-ai/releases)）、npm（`@aiti-ai/*`）、
  [aiti.pw](https://aiti.pw)。

## 许可与构建

- 项目使用 MIT 许可证（单一许可，无商业双许可）。
- 签名版本的 Windows 二进制由 GitHub Actions（受信任构建系统）构建；奇数 patch
  版本为未签名的过渡构建，偶数 patch 版本为签名构建。

## 联系与报告

发现签名异常或怀疑供应链问题：请在
[aiti-ai 仓库 Issues](https://github.com/aiti-ai/aiti-ai/issues) 报告。
