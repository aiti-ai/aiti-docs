---
title: aiti-hotkeys
icon: ⌨️
ext:
  id: aiti-hotkeys
  name: 快捷键
  nameEn: "Keyboard Shortcuts"
  description: 默认键位包 + 快捷键管理器——在 package.json 里声明键位（由宿主注册表分发），提供改键、录制、冲突分组、启停与导入导出面板，mod+/ 速查浮层，并让控件 tooltip 实时显示当前键位
  descriptionEn: "Default keymap pack plus a shortcut manager — declares bindings in package.json (dispatched by the host registry), ships the rebind, record, conflict and enable panel, a mod+/ cheat sheet, and keeps every control's tooltip showing the live chord"
  iconUrl: "/ext-icons/aiti-hotkeys.svg"
  soulEn: "A shortcut should live on the keyboard, not in the docs."
  soul: 快捷键应当长在键盘上，而不是文档里。
  type: aiti-ext
  category: 系统工具
  version: "0.1.5"
  status: experimental
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-hotkeys"
  install: |
    # 随 aiti-agent 内置，扩展管理里启用即生效；手动安装：放到 ~/.pi/web/extensions/aiti-hotkeys/ 后 reload。
    # 用户改键存在宿主文件 ~/.pi/agent/pi-web-bindings.json——停用本扩展不会丢改键。
  license: MIT
  tags: [shortcuts, keybindings, hotkeys, registry, chord, manager, tooltip]
---

# aiti-hotkeys · 快捷键

> ❝ **快捷键应当长在键盘上，而不是文档里。** ❞

![快捷键面板：按分组列出的按键绑定、冲突与启用状态](/images/zh/extensions/aiti-hotkeys.png)

Pi Web 的**键位包 + 快捷键管理器**。键位本身写在扩展的 `package.json`（`piWeb.keybindings`），随客户端清单下发，由**宿主注册表**统一分发；本扩展负责"默认键位"和"管理界面"这两件事，因此停用扩展只会撤掉它声明的默认键位，用户自己的改键仍留在宿主文件里。

## 内置键位

| 键位（macOS / Windows·Linux） | 动作 | 来源 | 作用域 |
|---|---|---|---|
| `⇧⌘M` / `Ctrl+Shift+M` | 打开模型选择器 | 本扩展声明 | 不在终端、不在模态层之上 |
| `⌥⌘C` / `Ctrl+Alt+C` | 压缩上下文 | 本扩展声明 | 同上 |
| `⌘/` / `Ctrl+/`，或 `?`（无文本焦点时） | 快捷键速查浮层 | 本扩展声明 | 不在模态层之上 |
| `⌃⌥N` / `Ctrl+Alt+N` | 新建会话 | 宿主默认层 | 全局 |
| `Esc` | 停止当前运行 | 宿主默认层 | 不在输入框内（输入框自己处理） |

输入框里打 `/model` 仍然可用——键位只是同一个动作的免打字入口。

## 快捷键管理器

入口：**App Center**（命令目录里的「快捷键」），以及顶部工具条按钮（栏位排得下时直接显示，否则并入溢出菜单）。面板能力：

- **动作树**：按分类聚合全部可绑动作（包括当前没有键位的），行内显示键位、来源（默认 / 扩展 / 我的）、动作级与键位级 `when`
- **手势提示**：纯修饰键手势（如 Search Everywhere 的双击 `Shift`）无法用键位语法表达，也不进注册表；管理器在对应动作行上用虚线胶囊只读展示 `Shift Shift`，不可录制、不可改键
- **录制**：按一次组合键即生效；1.2 秒内再按一段即成为两段 chord（`⌘K ⌘J`）；被浏览器占用的组合（`⌘W`/`⌘T`…）直接拒绝
- **键位风格预设**：VS Code / IDEA / 两者（默认）三种风格，一次对齐常用动作的键位（模型选择、压缩、帮助等两种风格相同的动作不动）
- **改动即预览**：应用预设或导入 JSON 前先显示逐动作 `旧键 → 新键` 差异，可"合并到我的键位"或"整个替换"，取消则一字不改
- **冲突**：同一键位被多条规则占用时按组列出参与者与 `生效` / `被覆盖`
- **启停**：全局总开关、单条停用（等价"这个动作不响应键位"，不删扩展声明）、恢复默认
- **导入导出**：用户层 JSON，可跨机器搬运

## 速查浮层

`⌘/`（或焦点不在文本框时的 `?`）弹出当前**真正可用**的键位——宿主按 `when` 求值后只返回此刻会触发的条目，所以焦点在输入框时 `Esc` 会正确地不出现在列表里。

## 控件 tooltip 跟着键位走

任何元素加上 `data-aiti-shortkey="<动作 id>"`，宿主的 binder 就会把当前键位拼进它的 `title`，并在改键 / 停用 / 扩展卸载后立即更新：

```html
<button data-aiti-shortkey="composer.openModelSelector" title="更换模型">
<!-- → 更换模型 (⇧⌘M)，改键后立刻变成 (⌥⌘M) -->
```

模型、停止、压缩、侧栏"+"、会话树项目"+" 都已接入；扩展自己渲染的按钮加同一个属性即可生效（`session-manager` 的抽屉"+"与手机顶栏"+"就是这样接的）。

## 给扩展作者：怎么声明自己的键位

**声明式（推荐，首帧生效、随扩展启停）**——写在 `package.json`：

```json
"piWeb": {
  "protocol": "1.0",
  "extensions": [{ "id": "my-ext", "entry": "./index.ts" }],
  "keybindings": [
    { "command": "composer.openModelSelector", "key": "mod+shift+m",
      "when": "!terminalFocus && !dialogOpen", "title": "i18n:kb.selectModel" }
  ]
}
```

- `key` 全平台，`mac` / `win` / `linux` 覆盖；`mod` = macOS 上 ⌘、其余 Ctrl；`[KeyM]` 是物理键（布局无关）；两段键用空格分隔
- `command` 是宿主动作（`composer.*` / `core.*`）或本扩展自己的 `ext.<id>.*`；绑别人的私有动作会被拒绝
- `when` 是上下文布尔表达式，支持比较（`platform == mac`、`dialogOpen > 0`）；未知标识符按 false 处理

**运行时**：`ctx.keybindings.register({ command, key, when })`（返回 disposer）、`ctx.actions.define({ id, title, category, run })`。

**读状态 / 管理**：客户端服务 `pi-web.keybindings`（`label(command)`、`active()`、`snapshot()`、`document()`、`save()`、`defaults()`、`removalFor()`）与 `pi-web.actions`（`list/run/subscribe`）。

## 注册表语义（宿主提供）

- **四层**：核心默认 → 扩展清单 → 运行时注册 → 用户覆盖；从后往前求值，命中即止（用户层永远赢）
- **用户层三态**：`{command, key}` 改键；`{command: "-x"}` 删默认；`{command: "", key}` 吃掉某个键；`enabled: false` 停用而不删声明
- **改键即移动**：把动作改到新键时，管理器写一条"撤销旧键"的条目，且同时覆盖 mac/win/linux 三个平台
- **存储**：`~/.pi/agent/pi-web-bindings.json`（原子写 + 跨进程锁 + 损坏文件隔离），同浏览器多标签通过 `BroadcastChannel` 即时同步
- **跨平台坑**：macOS 的 Option 会把字符变成 `µ`/死键（此时按物理键判定）；Windows 的 AltGr 等同 Ctrl+Alt，只按字符判定，绝不吞掉真实输入
- **排障**：`localStorage["pi-web:keybindings-debug"] = "1"` 后每次按键都会打印候选、命中的规则与落选原因

## 与其它能力的关系

- 输入框的 `/命令`、`@文件`、`#会话` 菜单键仍归输入框自己，不进注册表
- `Esc` 的分层语义（更近的弹窗先关、扩展在等人时交给扩展）由注册表动作保留，未改动既有行为

## 安装

随 **aiti-agent**（`@aiti-ai/pi-web`）内置，在扩展管理里启用即可。手动安装：把包放到 `~/.pi/web/extensions/aiti-hotkeys/` 后 reload。

## 许可

MIT