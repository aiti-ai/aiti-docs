---
title: aiti-hotkeys
icon: ⌨️
description: Default keymap pack plus a shortcut manager — declares bindings in package.json (dispatched by the host registry), ships the rebind/record/conflict/enable panel, a mod+/ cheat sheet, and keeps every control's tooltip showing the live chord
---

# aiti-hotkeys · Keyboard Shortcuts

> ❝ **A shortcut should live on the keyboard, not in the docs.** ❞

![The keyboard shortcuts panel: bindings grouped by area, with conflicts and enable state](/images/en/extensions/aiti-hotkeys.png)

The keymap pack **and** the shortcut manager for Pi Web. The bindings themselves are declared in the
extension's `package.json` (`piWeb.keybindings`), travel with the client manifest and are dispatched
by the **host registry**; this extension owns the shipped defaults and the editing UI. Disabling it
removes the defaults it declares; the user's own overrides stay in the host's binding file.

## Shipped keys

| Key (macOS / Windows·Linux) | Action | Declared by | Scope |
|---|---|---|---|
| `⇧⌘M` / `Ctrl+Shift+M` | Open the model selector | this extension | not in the terminal, not under a modal |
| `⌥⌘C` / `Ctrl+Alt+C` | Compact the context | this extension | same |
| `⌘/` / `Ctrl+/`, or `?` when no text field has focus | Shortcut cheat sheet | this extension | not under a modal |
| `⌃⌥N` / `Ctrl+Alt+N` | New session | host defaults | global |
| `Esc` | Stop the running agent | host defaults | not inside a text field (the composer handles its own) |

`/model` in the composer still works — the key is the same action without typing.

## The manager

Open it from the **App Center** (the command catalog's “Keyboard shortcuts”) or the top-bar button
(when the bar has room, otherwise it sits in the overflow). What it does:

- **Action tree**: every bindable action, including the ones with no key yet; each row shows its
  chords, where they come from (default / extension / mine) and both the action's and the binding's
  `when` clause
- **Gesture hints**: modifier-only gestures (like Search Everywhere's double `Shift`) cannot be
  expressed in the chord grammar and never enter the registry; the manager shows `Shift Shift` as a
  dashed read-only pill on that action's row — not recordable, not rebindable
- **Record**: one combo applies at once; a second combo within 1.2 s makes a two-stroke chord
  (`⌘K ⌘J`); combinations the browser owns (`⌘W`, `⌘T`, …) are refused outright
- **Keymap style presets**: VS Code / IDEA / both (the default), aligning the common actions in one go
  (actions whose chord is the same in both styles are left alone)
- **Preview before applying**: a preset or an imported JSON first shows a per-action `old → new` diff,
  with “merge into mine” or “replace mine”, and Cancel changes nothing
- **Conflicts**: the same chord claimed by several rules is listed as a group with `wins` /
  `shadowed`
- **Enable/disable**: a master switch, per-action disable (the extension's declaration stays), reset
  to the shipped default
- **Import/export**: the user layer as JSON, portable between machines

## The cheat sheet

`⌘/` (or `?` when focus is not in a text field) lists the bindings that are **live right now** — the
host evaluates `when` first, so `Esc` correctly disappears while the composer has focus.

## Tooltips follow the registry

Any element carrying `data-aiti-shortkey="<action id>"` gets the current chord appended to its
`title`, and it follows a rebind, a disable or an extension reload:

```html
<button data-aiti-shortkey="composer.openModelSelector" title="Change model">
<!-- → Change model (⇧⌘M), and (⌥⌘M) right after a rebind -->
```

Wired for the model trigger, stop, compact, the sidebar's “+” and a project row's “+”. Extension DOM
works the same way (that is how session-manager's drawer and phone top-bar “+” got theirs).

## For extension authors

**Declarative (recommended — live on the first frame, removed with the extension)** in `package.json`:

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

- `key` applies everywhere; `mac` / `win` / `linux` override it; `mod` is ⌘ on macOS and Ctrl
  elsewhere; `[KeyM]` names a physical key; two strokes separated by a space make a chord
- `command` is a host action (`composer.*` / `core.*`) or the extension's own `ext.<id>.*`; binding
  another extension's private action is refused
- `when` is a boolean expression over context keys with comparisons (`platform == mac`,
  `dialogOpen > 0`); an unknown identifier is false

**At runtime**: `ctx.keybindings.register({ command, key, when })` (returns a disposer) and
`ctx.actions.define({ id, title, category, run })`.

**Read/manage**: the `pi-web.keybindings` client service (`label`, `active`, `snapshot`, `document`,
`save`, `defaults`, `removalFor`) and `pi-web.actions` (`list` / `run` / `subscribe`).

## Registry semantics (host-provided)

- **Four layers**: core defaults → extension manifests → runtime registrations → user overrides,
  evaluated bottom-up and stopping at the first match (the user layer always wins)
- **User layer**: `{command, key}` rebinds; `{command: "-x"}` removes a default; `{command: "", key}`
  swallows a chord; `enabled: false` disables without deleting the declaration
- **Rebinding moves the action**: the manager also writes a removal for the old chord, on mac, win
  and linux alike
- **Storage**: `~/.pi/agent/pi-web-bindings.json` (atomic write, cross-process lock, a corrupt file
  set aside); tabs of the same browser sync over a `BroadcastChannel`
- **Platform traps**: macOS Option turns the key into `µ` or a dead key (the physical key decides);
  Windows AltGr is Ctrl+Alt and only the character decides, so real text is never swallowed
- **Debugging**: `localStorage["pi-web:keybindings-debug"] = "1"` logs every press with the candidates,
  the winner and why the others lost

## Install

Bundled with **aiti-agent** (`@aiti-ai/pi-web`) — enable it in the extension manager. Manual install:
place the package at `~/.pi/web/extensions/aiti-hotkeys/` and reload pi-web.

## License

MIT