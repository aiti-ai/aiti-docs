---
title: 右键菜单契约（context menu）
icon: 🖱️
description: 扩展接入 pi-web 统一右键菜单：宿主服务 pi-web.contextmenu、ext-shared helper、enrich 事件的追加与接管
tags: [guide, ext, context-menu, right-click, extension]
---

# 右键菜单契约（context menu）

> ❝ 右键只是换了一个锚点：条目定义和 `⋯` 菜单是同一份。 ❞

pi-web 的右键菜单是宿主的一套基础设施（渲染、定位、键盘、焦点归还、移动端底部弹层都由宿主负责）。扩展有两种接入方式：

- **在自己的元素上装右键**：`attachContextMenu`（`@aiti-ai/ext-shared/context-menu`）。
- **往宿主已有的右键面里加条目或整体接管**：监听 `pi-web:contextmenu` 富集事件。

## 1. 条目类型

```ts
type ExtMenuItem =
  | { type?: "item"; id: string; label: string; danger?: boolean; disabled?: boolean;
      disabledReason?: string; shortcut?: string; onSelect: () => void }
  | { type: "separator"; id: string }
  | { type: "header"; id: string; label: string };
```

- 扁平模型：没有子菜单（与宿主的 `⋯` 菜单一致）。
- `disabled` 必须配 `disabledReason`（右侧说明为什么不可用），不要只置灰。
- `shortcut` 是单个字母：菜单聚焦时按该字母可直接激活。
- 条目 id 在同一菜单内唯一；分隔符/标题也要 id。

## 2. 在自己的元素上装右键

```ts
import { attachContextMenu } from "@aiti-ai/ext-shared/context-menu";

const uninstall = attachContextMenu(rowElement, (event) => {
  const file = rowElement.getAttribute("data-file");
  if (!file) return null; // 不拦截：浏览器默认菜单照旧
  return {
    ariaLabel: t("文件操作"),
    items: [
      { id: "open", label: t("打开"), onSelect: () => open(file) },
      { id: "copy", label: t("复制路径"), onSelect: () => copy(file) },
      { type: "separator", id: "sep" },
      { id: "delete", label: t("删除"), danger: true, onSelect: () => remove(file) },
    ],
  };
});
// 卸载：uninstall()
```

- 返回 `null` = 不拦截（浏览器默认菜单原样保留）；返回条目才 `preventDefault`。
- 有宿主服务 `pi-web.contextmenu` 时用宿主菜单；旧宿主/独立页面自动退回轻量裸 DOM 菜单（定位复用 `popup-anchor`）。
- 服务通过 `ctx.getExtService("pi-web.contextmenu")` 获取：

```ts
open({ x, y, items, ariaLabel }): void;
openAtElement(element, { items, ariaLabel }): void;
close(): void;
```

## 3. 往宿主的右键面里加条目 / 接管

宿主在打开自己的菜单前，会同步派发 `pi-web:contextmenu`（`document` 上的 `CustomEvent`，`cancelable`）：

```ts
interface ContextMenuDetail {
  surface: string;          // "message" | "file-chip" | "file-row" | "session-row" |
                            // "project-group" | "codeblock" | "terminal" | "topbar-item" |
                            // "composer-image" | "composer-file" | "tab" | "extension"
  items: ExtMenuItem[];     // 宿主已组好的条目（可 push / splice）
  subject: HTMLElement | null; // 被右键的宿主元素
  add(items: ExtMenuItem[]): void;  // 追加到宿主条目之后
}
```

```ts
import { CONTEXT_MENU_EVENT, collectMenuItems, type ContextMenuEnrichment } from "@aiti-ai/ext-shared/context-menu";

document.addEventListener(CONTEXT_MENU_EVENT, (event) => {
  const detail = (event as CustomEvent<ContextMenuEnrichment>).detail;
  // 只关心文件 chip；subject 不命中选择器就返回
  if (!collectMenuItems(detail, "file-chip", "[data-file-path]")) return;
  detail.add([
    { id: "my-action", label: t("用我的扩展打开"), onSelect: () => open(detail.subject) },
  ]);
});
```

- **追加**：调用 `detail.add([...])`（或直接改 `detail.items`），宿主菜单照常弹出，条目排在宿主条目之后。
- **接管**：`event.preventDefault()`。宿主不再弹自己的菜单；扩展自己渲染 UI（例如 aiti-editor 的「打开方式」）。接管时请自己负责定位/关闭/焦点归还。
- 同一个面可能有多个扩展监听：谁先 `preventDefault` 谁接管；追加型的监听互不影响。

会话行（侧栏与 All Sessions 面板）在打开自己的行菜单前还会先派发 `pi-web:session-row-contextmenu`（`window` 上的 `CustomEvent`，`cancelable`，detail = `{ id, path, cwd, name?, clientX, clientY, refresh }`）：同步监听者 `preventDefault()` 即接管该行的右键菜单；没人接管时才轮到 session-manager 的行菜单。

## 4. 与 `⋯` 共存

规范：**同一份条目定义，右键只换锚点**。把条目组装抽成纯函数，`⋯` 按钮和右键都调用它，不要维护两套业务逻辑（宿主自己的各个面就是这样做的）。

## 5. 移动端与键盘

- 触屏长按 500ms 等价于右键；移动超过 8px、滚动、松手都会取消，触发后随后的 click 被吞掉一次。
- 文本输入框、`contenteditable` 或已有文本选区时不触发长按（保护系统选择/放大镜）。
- `Shift+F10` / 菜单键：浏览器发出坐标为 0,0 的 `contextmenu` 事件，宿主自动改用聚焦元素的矩形锚点。
- 宿主菜单自带 `role=menu`、方向键、Escape、Tab 逃逸与关闭后的焦点归还；扩展只需提供正确的 `ariaLabel`。
