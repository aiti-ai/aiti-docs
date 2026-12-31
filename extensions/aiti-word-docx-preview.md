<!-- canonical: https://aiti.pw/extensions/aiti-word-docx-preview.html -->

# aiti-word-docx-preview

> ❝ 只读档零依赖——MIT 本扩展 + Apache 的 docx-preview，编辑交给 SuperDoc / OnlyOffice。 ❞

![Word 预览：.docx 分页渲染，含标题、表格与项目符号列表](/images/zh/extensions/aiti-word-docx-preview.png)


多编辑器机制（aiti-editor M0）的 Word 纯预览实现扩展，命名规范 `aiti-<filetype>-<impl>`。

## 能力

- **.docx 高保真分页渲染**：比核心 mammoth 纯 HTML 转换显著还原（页面 / 页眉页脚 / 脚注尾注）
- 表格 / 图片 / 超链接 / 列表样式还原；零安装纯 JS 解析（文件不落第三方服务）
- 文件变化实时跟随（watch）；「关于编辑器」菜单查看能力 / 限制 / 依赖 / 许可

## 设计要点

- **纯 client 扩展**：无编辑（不注册 ContentProvider.write）、无 save-blob、服务端零数据面依赖
- vendor UMD 懒加载（docx-preview 75K + jszip 97K），打开 .docx 才拉取
- 只装本扩展时点「编辑」→ 能力联动提示/路由（aiti-word-superdoc / aiti-onlyoffice 承接编辑）
- 停用本扩展 → docx 预览回核心 mammoth（零回归）
- 许可注记：本扩展为 MIT（package.json 与 LICENSE 一致）；vendor 内的 docx-preview 为 Apache-2.0、JSZip 为 MIT/GPLv3 双许可，见文末「上游与许可」

## 上游与许可

- [docx-preview](https://github.com/VolodymyrBaydalka/docxjs)（Apache-2.0）——docx 渲染；[JSZip](https://github.com/Stuk/jszip)（MIT / GPLv3 双许可）——解包
