<!-- canonical: https://aiti.pw/extensions/content-share.html -->

# content-share

> ❝ **一套 provider 引擎，所有应用共享同一份"从内容到 URL"。** ❞

## 它是什么

把文本、图片或文件上传到 paste 站、图床、对象存储或笔记库，拿回一个可分享 URL 的基础能力包。**包到 URL 为止**——二维码、剪贴板、系统分享面板归调用方。

被 [aiti-msg-share](/extensions/aiti-msg-share) 用作分享引擎。

## 为什么是它

- **161 个内置目标**：[ShareX CustomUploaders](https://github.com/ShareX/CustomUploaders) 全量 148 份 `.sxcu`（脚本同步上游）+ 国内直连 7 家 + 笔记库 5 家 + 2 个代码 provider。
- **数据驱动**：`.sxcu` 配置**就是** provider——不写代码就能加一个目标，统一引擎执行（4 种 body、ShareX 语法解析移植、JSONPath/regex 取 URL）。
- **运行时注册**：`registry.register()` / `addEntry()`，支持用户自定义与远端下发。
- **远端目录 overlay**：推荐集、死站标注、新条目可在中心 JSON URL 维护（磁盘缓存 + TTL + 过期兜底）。
- **脱敏 hook**：`share()` 接受 `hooks.transformText`，调用方可注入密钥扫描（如 `@aiti-ai/secret-mask-core`）。包本身不干涉内容。
- **零运行时依赖**，Node ≥ 22.18。

## 用法

```ts
import { Registry, share } from "@aiti-ai/content-share";

const registry = new Registry();
await registry.init();                       // 载入 161 条目录

const result = await share(
  registry.get("gitee-gist")!,
  { text: "# 你好" },
  { provider: "gitee-gist", values: { token: process.env.GITEE_TOKEN! } },
);
console.log(result.url);                     // 终态
```

CLI：

```bash
content-share list [text|image|file]            # 按类型列目标
content-share share --provider <id> --text hi   # 上传并打印 URL
content-share import-sxcu <file.sxcu>           # 校验配置兼容性
content-share mock paste-demo --port 8931       # 起演示 paste 服务
```

## 类别

`publish`（公网 URL）· `archive`（Joplin/Obsidian 等深链）· `bookmark` · `local`（本机会话链接）。

## 目标可用性实测（2026-11）

161 个目标逐一实测（真实上传探针：直连 → VPN 策略路由 → 复测，多轮证据并集）的结论：**免 setup 目标中开箱即用且验证通过的只有 11 个**（国内直连 paste.rs / dpaste.com / p.ip.fi / f.blicky.net，翻墙后 rentry / gofile.io / write.as 等）；ShareX `.sxcu` 目录大量过时（服务迁移/API 变更/关站），目录 `status` 字段与实测严重不符。下表可筛选、可搜索，每行附注册入口与说明；机器可读数据源：[`/share-targets.json`](/share-targets.json)（可直接用作远端 overlay 目录 URL）。

<ClientOnly>
<ShareTargetStatus />
</ClientOnly>

## 许可

MIT。`.sxcu` 语法语义由 ShareX（GPL v3）独立重实现推导，未包含其源码。
