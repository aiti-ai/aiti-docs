---
title: image-audit（图片规范审核与标注）
icon: 🖼️
ext:
  id: image-audit
  name: image-audit 图片审核与标注
  nameEn: "Image spec review & annotation"
  description: 对照任意书面规范审核图片，并把结论标注回原图（框/徽标/图例/结论卡）的 agent skill + npx CLI
  descriptionEn: "Agent skill + npx CLI that reviews an image against any written spec and annotates the findings back onto it."
  soul: 结论要画在问题所在的位置。
  soulEn: "Put the conclusion where the problem is."
  type: pi-plugin
  category: pi 插件
  version: "0.1.0"
  status: beta
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/image-audit"
  install: |
    # pi package（skill + CLI 一起装进 ~/.pi/agent）
    pi install npm:@aiti-ai/image-audit
    # 或者只装 skill
    npx skills add aiti-ai/image-audit -a pi
    # 只用 CLI
    npx @aiti-ai/image-audit --help
  license: MIT
  tags: [image, annotation, review, audit, skill, cli, canvas, typescript]
  installable: false  # pi 插件/技能包——不进 aiti-agent/pi-web 扩展体系：extman 不列出、extensions.json 归 integrations
---

# image-audit（图片规范审核与标注）

> ❝ **结论要画在问题所在的位置。** ❞

把图片对照任意书面规范逐项核对，并把结论直接画回原图：彩色框、编号徽标、逐项图例、底部结论卡。规范可以是法规、国标/行标、设计规范、品牌规范、铭牌/说明书要求、截图或 UI 稿；工具本身不绑定任何行业。

一个包同时提供两样东西：

- **agent skill**（`skills/image-audit/SKILL.md`）：审核流程、证据纪律、输出契约。
- **CLI**（`npx @aiti-ai/image-audit`）：渲染标注图、坐标校准、放大裁剪、规格校验。

## 安装

这是一个 **pi 插件/技能包**，不是 pi-web 扩展——它装进 `~/.pi/agent`，不会出现在 extman 的扩展列表里。

```sh
# pi package（推荐：skill 与 CLI 一次装好）
pi install npm:@aiti-ai/image-audit

# skills.sh 生态，只装 skill
npx skills add aiti-ai/image-audit -a pi

# 不安装，直接用 CLI
npx @aiti-ai/image-audit --help
npm i -g @aiti-ai/image-audit
```

## 命令

```sh
image-audit annotate spec.json                 # 渲染标注图（spec.out 或 <image>-annotated.png）
image-audit annotate spec.json --out r.png --scale 2
image-audit annotate spec.json --format webp --quality 90
image-audit inspect original.png --axis both --step 4   # 行列暗像素剖面（坐标校准）
image-audit crop original.png --rect 577,19,96,91 --scale 3 --nearest -o /tmp/zoom.png
image-audit validate spec.json --strict        # 有错误 / strict 警告时退出 2
image-audit init -o spec.json                  # 生成规格模板
```

退出码：`0` 成功 · `1` 用法/IO/渲染错误 · `2` 规格校验失败。
相对的 `image`/`out` 路径按 spec 文件所在目录解析。

## 规格 JSON

坐标均为原图像素：

```json
{
  "image": "./original.png",
  "out": "./annotated.png",
  "title": "界面规范核查",
  "boxes": [{ "n": 1, "rect": [120, 64, 360, 120], "color": "red", "width": 3 }],
  "items": [{ "n": 1, "color": "red", "title": "按钮：文字对比度", "detail": "设计规范 §3.2 要求 ≥ 4.5:1，实测约 3.1:1。" }],
  "summary": [{ "text": "1. 先改对比度。", "color": "red" }]
}
```

常用字段：`boxes`（实线/虚线框、徽标、图上短文字）、`checks`（绿色对勾）、`items`（侧栏图例）、`summary`（底部结论卡）、`panel_width`。颜色支持 `red` / `orange` / `blue` / `green` / `dark` / `grey`、`#rrggbb`、`rgb(r,g,b)`、`[r,g,b]`。完整字段说明随包分发：`skills/image-audit/references/spec-schema.md`。

## Skill 工作流

1. 读图并记录像素尺寸。
2. 从规范建立清单：每条要求记录条款号和原文。
3. 逐项审核：结论 + 依据 + 整改动作。
4. 用 `inspect` / `crop` 校准坐标，不靠目测。
5. 写 spec JSON 并 `annotate`。
6. 自检输出图（密集区域裁剪放大）。
7. 回复输出路径与摘要。

结论分四级：**红（不符合）** 仅用于明确要求的清晰违反；**橙（需核对）** 用于歧义、待实测阈值或表述不精确；**蓝（额外信息）** 用于非强制但值得说明；**绿勾（已到位）** 用于可验证满足。没有依据来源的条目最多标橙，绝不标红。

## 环境与字体

- Node ≥ 18，`npx`。
- 中文字体自动发现（Windows `msyh.ttc`、macOS `PingFang.ttc`、Linux Noto CJK / WQY）；可用 `--font <path>` 或 `IMAGE_AUDIT_FONT` 覆盖。精简容器里安装 `fonts-noto-cjk`。
- 全部在本地运行，不上传图片、不联网。

## 相关

- 规范驱动的扩展开发：[扩展开发](/ext-dev/)
- 其他 pi 插件：[pi-subagents](/extensions/pi-subagents.html)、[pi-session-search](/extensions/pi-session-search.html)
