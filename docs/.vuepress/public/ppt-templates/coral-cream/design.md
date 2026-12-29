# 珊瑚黑（Coral Cream）模板设计规范

> 模板 ID：`coral-cream` · 来源：https://github.com/zarazhangrui/beautiful-html-templates（MIT）· 已为 aiti-ppt 预转换为 1920×1080 固定像素版式库。

## 设计语气

近黑封面 + 奶油纸内页 + 珊瑚红强调色，杂志感强的大标题风格。

适合：创意 / 杂志 / 高对比 / 混合 等主题。可直接替换占位文案与页数，但请保持下面的视觉系统一致。

## 颜色角色

| 角色 | 色值 | 用途 |
|---|---|---|
| 背景 | `#F5F0E8` | 内容页底色 |
| 卡片 / 面板 | `#FFFFFF` | 卡片、表格行、对比面板 |
| 主文字 | `#1A1A1A` | 标题与正文 |
| 次要文字 | `#6B6B6B` | 说明、页脚、占位数据注释 |
| 强调色 | `#E85D5D` | 编号、强调文字、表头、强调条 |
| 次强调色 | `#1A1A1A` | 辅助点缀，不要大面积使用 |
| 分隔线 | `#DCD4C6` | 边框、分割线 |
| 浅色块 | `#EFE7DB` | 结论卡、交替行 |

章节页使用 `#1A1A1A` 背景与 `#F5F0E8` 文字；深色与强调色不要随意新增。

## 字体与层级

- 标题字体：`"Arial Narrow", "Helvetica Neue", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif`
- 正文字体：`"Noto Sans CJK SC", "Microsoft YaHei", "PingFang SC", Arial, sans-serif`
- 等宽 / 编号：`Consolas, Menlo, "Noto Sans CJK SC", monospace`
- 标题：68px（封面 100–142px）；正文 30–36px；页脚 / 注释不小于 24px
- 统一使用固定 px 布局；不要使用 vw/vh、transform 动画、clip-path、backdrop-filter、mix-blend-mode、conic-gradient 或内阴影（导出会丢失）。

## 版式库（10 页）

| data-layout | 版式 | 适用内容 |
|---|---|---|
| `cover` | 封面 | 主题、副标题、演讲者与日期 |
| `agenda` | 目录 | 3–4 个章节及其关注点 |
| `section` | 章节页 | 编号 + 章节标题 + 一句话引导 |
| `bullets` | 要点页 | 最多 4 个要点 + 右侧结论卡 |
| `cards` | 卡片页 | 3 个并列模块 / 能力 / 策略 |
| `compare` | 对比页 | 左右两栏按同一维度比较 |
| `metrics` | 数据页 | 3 个关键指标 + 口径说明 |
| `table` | 表格页 | 最多 5 行 × 4 列的原生表格 |
| `timeline` | 时间线页 | 4 个阶段的路线图 / 流程 |
| `closing` | 结束页 | 感谢、联系方式、下一步 |

## 替换规则

1. 先读本文件与同目录下的 `template.ppt.html`，保持配色、字体角色、圆角、卡片样式与装饰语言。
   模板内标记为 `data-aiti-player` 的播放器块（style / div / script）由构建脚本生成，直接打开模板即可播放；请保留该块不要修改，只编辑 `.slide` 与主题样式。
2. 替换每页占位文本；按主题增减页数时复制/删除已有 `.slide`，并保持 `data-layout` 语义。
3. 保持每个 `.slide` 为 1920×1080、`position: relative; overflow: hidden`；只使用固定 px。
4. 一页只讲一件事；每页正文不超过 4 个要点；表格不超过 5 行 × 4 列。
5. 图片使用 https 可跨域地址或 data URL；不要引用本地相对路径。
6. 不要引入模板之外的新字体、新强调色或复杂 CSS；需要新页面时沿用同一套颜色、字号和间距。
7. 修改后运行 `validate.mjs` 与 `preview.mjs`，确认无溢出、无越界、字号达标。

## 来源与许可

- 上游：https://github.com/zarazhangrui/beautiful-html-templates
- 路径：`templates/coral`
- 版本：`e5e204fb1f3b`
- 许可证：MIT（全文见同目录 `LICENSE.txt`）
- 修改说明：为 aiti-ai / aiti-ppt 预转换为固定 1920×1080、转换友好的 HTML 版式模板，重排版式与占位内容。
