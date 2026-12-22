---
title: Demo Extension（demo）
icon: 🧪
ext:
  id: demo
  name: Demo Extension
  nameEn: "Demo"
  description: 扩展体系样板间 —— 一个包两个扩展（demo 全插槽自检 + 能力矩阵 + feature 开关 / demo-lazy 按需加载）
  descriptionEn: "The extension showcase: two extensions in one package (demo: full-slot self-check + capability matrix + feature flags; demo-lazy: on-demand loading), two client styles side by side (plain hyperscript and JSX with npm dependencies), config files, skills and server-side hooks. The canonical example of how an aiti extension is put together."
  iconUrl: "/ext-icons/demo.svg"
  soulEn: "The framework needs examples before people have a model to follow."
  soul: 框架先有例子，人才有样子。
  type: aiti-ext
  category: 示例
  version: "0.3.7"
  status: experimental
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/demo"
  install: |
    # 整个目录复制到 <pi-web>/extensions/ 下（目录名任意，身份来自 package.json 的 piWeb），然后 reload
    cp -r demo ~/.pi/web/extensions/aiti-demo
  license: MIT
  tags: [demo, framework, lazy, capability-matrix]
---

# demo

> ❝ **框架先有例子，人才有样子。** ❞

![框架自检面板：逐个扩展点运行检查并显示 ✓ 与延迟（API、core、计数器、middleware、client、agent 工具）](/images/zh/extensions/demo.png)

扩展体系样板间：**一个包内两个扩展条目**（平台 `piWeb.extensions` 多条目能力）：

- `demo` —— 全插槽自检面板 + **能力矩阵**（覆盖 37/40 扩展点；插槽行按 live manifest 解析）+ feature 开关（布尔 / 文本）+ agent hooks / skills / 配置文件；
- `demo-lazy` —— 按需加载样板（`clientImmediately:false`，首次点击才拉 bundle）。

客户端同时演示两种写法：手写 hyperscript（`client/demo-client.mjs`）与 JSX + npm 依赖（`client/src/*.tsx` → `dist/demo-jsx.mjs`）。写扩展时可参考它（见 [aiti-agent 扩展点](/devtools/extension-points.md)）。

## 能力矩阵

自检面板中的「能力矩阵」由 `GET /api/extensions/demo/coverage` 提供：UI 插槽、server hooks、client API、数据分层与打包能力逐项列出 ✓/—；接管类插槽（modelSelector / pathPicker / fileViewer 等）只列出、不计入。新增的五个非接管插槽：`commands` / `sessionRowMeta` / `sessionStatsInline` / `workspacePickerActions` / `sessionInfoPanel`。

## feature 开关

| id | 类型 | 默认 | 作用 |
|---|---|---|---|
| `sessionRowMark` | boolean | 开 | 会话行 meta 芯片 |
| `statsChip` | boolean | 关 | 统计栏芯片 |
| `greeting` | string | hello from the demo extension | 会话信息面板文案 |

在扩展管理器里改名/开关即时生效（client 用 `getFeatures` + `onFeatureChange`，零轮询）。
