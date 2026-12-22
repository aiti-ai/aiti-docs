---
title: Excel 编辑器（aiti-sheet-univer）
icon: 📊
ext:
  id: aiti-sheet-univer
  name: Excel 表格编辑器
  nameEn: "Excel Editor"
  description: .xlsx/.xlsm 在线预览+编辑（exceljs 数据面 + Univer 视图面）；.xls/.ods 只读预览与一键转 .xlsx
  descriptionEn: "In-browser preview + editing for .xlsx/.xlsm (exceljs data layer + Univer view layer); read-only preview and one-click convert to .xlsx for .xls/.ods"
  iconUrl: "/ext-icons/aiti-sheet-univer.svg"
  soul: 老格式不挡路——转换、派生、编辑各归其位。
  type: aiti-ext
  category: 开发工具
  version: "0.1.20"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-sheet-univer"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-sheet-univer/ 后 reload
    # 依赖：aiti-editor（多编辑器仲裁宿主）；服务器端转换需 LibreOffice (soffice)
  license: MIT（本扩展；exceljs MIT + Univer Apache-2.0 + @e965/xlsx Apache-2.0）
  tags: [excel, xlsx, spreadsheet, univer, editor, file-viewer]
---

# aiti-sheet-univer

> ❝ 老格式不挡路——转换、派生、编辑各归其位。 ❞

![不离开工作台：文档、表格与邮件面板](/images/zh/extensions/aiti-sheet-univer.png)


多编辑器机制（aiti-editor M0）的 Excel 实现扩展，命名规范 `aiti-<filetype>-<impl>`。

## 能力

- **.xlsx / .xlsm**：Univer 预览 + 编辑（样式 / 公式 / 合并 / 冻结 / 行高列宽 / 多 sheet / 隐藏 sheet / tab 色），Ctrl+S 保存（409 冲突确认覆盖），保存前明示剥离项（图表 / 透视表 / 条件格式 / 富文本等）
- **.xls / .ods**：只读表格预览 + 一键「转为 .xlsx 并打开」（`-fromxls` / `-fromods` 命名派生，重名 `(1)/(2)` 递增，绝不覆盖原文件）
- **「关于编辑器」**：⋯ 菜单查看能力 / 限制 / 依赖 / 许可
- 转换（.xls/.ods → .xlsx）依赖 LibreOffice (soffice)——预览为纯 JS 零安装解析（@e965/xlsx）；soffice 缺失时给出安装 / 配置（aiti-editor 功能 `soffice.path`）/ 下载本机编辑 / 虚拟环境打开（aiti-ui-env）降级选项

## 功能开关

- `sheet.edit`：关闭后 .xlsx/.xlsm 仅预览（编辑能力整体关闭）

## 限制

- 图表 / 透视表 / 条件格式 / 数据验证不支持（保存剥离）；富文本并纯文本；超链接留文本
- 保存经 exceljs 重写整个工作簿：.xlsm 宏保留不保证
- 大表截断：5 万行 / 2000 列

## 上游与许可

- [Univer](https://github.com/dream-num/univer)（Apache-2.0）——表格视图层
- [exceljs](https://github.com/exceljs/exceljs)（MIT）——读写数据面；[@e965/xlsx](https://github.com/SheetJS/sheetjs)（Apache-2.0）——`.xls` / `.ods` 只读解析
