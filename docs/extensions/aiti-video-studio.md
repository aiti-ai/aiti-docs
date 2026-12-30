---
title: aiti-video-studio（视频工作室）
icon: 🎬
ext:
  id: aiti-video-studio
  name: aiti-video-studio 视频工作室
  nameEn: "Video Studio"
  description: 把 scene.json 脚本确定性回放成演示视频——浏览器/桌面录制、TTS 旁白、光标与覆盖层、转场、字幕、软字幕轨与元数据内嵌、多格式导出
  descriptionEn: "Video Studio — deterministic replay recording (CDP jpeg-stitch), cursor/overlays/effects/camera/transitions/speed-ramp/frame polish, edge-tts or OpenAI-compatible narration, ffmpeg subtitles/chapters/formats, embedded soft-subtitle tracks (mov_text) and MP4 metadata atoms, generative media with dependency scheduling, subtitle review; produces demo videos (mp4/srt/vtt/report)"
  soul: 写好脚本，一键出片。
  iconUrl: "/ext-icons/aiti-video-studio.svg"
  soulEn: "Write the script, get the film in one click."
  type: extension
  category: 媒体
  version: "0.18.7"
  status: beta
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  npm: "@aiti-ai/aiti-video-studio"
  license: MIT
  tags: [video, demo, recording, playwright, tts, desktop, overlay, ffmpeg, transcribe, asr, subtitles, speech, ai]
---

# aiti-video-studio（视频工作室）

> ❝ **写好脚本，一键出片。** ❞

> 🟡 **内测中**：尚未随发行版分发、未上架 npm；当前仅在实验区源码部署（建议 dev 实例），接口与行为可能变化，生产使用请等正式发布。

用 `scene.json` 描述操作 → 确定性录制 → TTS 旁白 → 合成 `final.mp4`。AI 参与创作期与运行时的两个显式触发点（ai-decide / ai-fix）；
录制和合成阶段本身零 AI，可重复回放。

**AI 集成（@ 场景直发）**：面板三档 `@ AI` 入口（顶部动作条 = 整个工程、Step Inspector = 单个步骤、
编辑器选区 = 精确行）把场景上下文（工程名、scene.json 绝对路径、磁盘行号、播放状态）+ 你的说明
发送到**按工程钉住的 AI 会话**——首用弹会话选择器（可搜索、可新建、可一键沿用同 workspace 的
钉住会话），钉住跨刷新持久，会话失效自动标 stale 重选。消息末尾固定附带相关 skills 的绝对路径；
agent 改完 `scene.json`，面板通过场景监听自动平滑跟随。详见 [AI 集成](#ai-集成-场景直发-·-钉住会话-·-场景跟随)。

**中文旁白自带多音字消歧**：旁白合成前经 [tts-polyphone](tts-polyphone.md) 改写为同音同调替身字（`一行代码` 读 háng、`行数` 读 háng、`第一百行` 读 háng），字幕与屏幕文字保持原文——详见[旁白多音字消歧](#旁白多音字消歧-pronounce)。

## 功能导览视频

<video controls preload="metadata" playsinline poster="https://video.aiti.pw/feature-tour-showcase/poster.jpg" style="width:100%;border-radius:12px">
  <source src="https://video.aiti.pw/feature-tour-showcase/video.mp4" type="video/mp4">
  <track kind="captions" src="https://video.aiti.pw/feature-tour-showcase/subtitles.zh-CN.vtt" srclang="zh-CN" label="中文" default>
</video>

[视频页](https://video.aiti.pw/feature-tour-showcase/) · [英文版](https://video.aiti.pw/en/feature-tour-showcase/) · [源素材与 scene.json](https://video.aiti.pw/feature-tour-showcase/?source=1)

### 3D 代码影片与在线交互示例

`surface: "film"` + Three.js 纯代码渲染的紫禁城中轴线——同一套场景源码同时产出确定性录制的影片与可自由浏览的在线版本：

- 黄昏版影片：[video.aiti.pw/forbidden-city-3d/](https://video.aiti.pw/forbidden-city-3d/) · [English](https://video.aiti.pw/en/forbidden-city-3d/)
- 雪景版影片：[video.aiti.pw/forbidden-city-snow/](https://video.aiti.pw/forbidden-city-snow/) · [English](https://video.aiti.pw/en/forbidden-city-snow/)
- 在线 3D 探索（自由视角、地标信息、黄昏/雪景切换）：[demo.aiti.pw/forbidden-city-3d/](https://demo.aiti.pw/forbidden-city-3d/)
- 全部演示视频与源素材：[video.aiti.pw](https://video.aiti.pw/)

## 安装

🟡 内测中，暂不提供 npm 包，也不随发行版预装。当前从实验区源码部署到 **dev 实例** 后 reload 生效；生产实例需显式确认。

首次使用需要：

- `ffmpeg` / `ffprobe`：优先使用系统 PATH；缺少时可走扩展内的便携下载（Linux/Windows）。
- Chromium：Playwright 浏览器（桌面录制可选）。浏览器来源按「显式 job 指定 → 会话浏览器设置（`AITI_BROWSER` / `AITI_BROWSER_EXECUTABLE`，即 [aiti-ui-env](aiti-ui-env.md) 的会话环境选择器 → Browser，可选系统 Edge/Chrome、Playwright Chromium/Firefox 或自定义浏览器）→ Playwright 默认」解析；headed/headless 跟随 `AITI_BROWSER_HEADLESS`（会话环境选择器 → Browser window，默认无头）。
- TTS：`edge-tts`、本地 OpenAI-compatible 服务，或 OpenSSL/厂商 key。

## 系统音频（应用声音 / 系统声音）

默认 `system.audio.system: false`，只录画面 + 后期 TTS，不需要系统回环设备。

需要录制真实应用声音时，先准备虚拟音频设备：

### Windows：VoiceMeeter（已实测安装路径）

**2026-11-22 实测（Windows 11 26200 x64）**：VoiceMeeter 1.1.3.0 安装成功，音频驱动注册为 `VB-Audio Voicemeeter VAIO`，ffmpeg 可枚举 `Voicemeeter Out 1..8`；dshow 实采 44.1kHz stereo WAV 正常。默认输出/B1 路由仍需按下面步骤配置，安装驱动后需重启。

> **SSH-only 主机注意**：Windows OpenSSH 会话运行在 session 0，没有登录桌面；VoiceMeeter 应用与默认输出/B1 路由都需要交互桌面会话。若机器无人值守，需先 RDP/本地登录一次再配置路由。

官方安装包：`VoicemeeterSetup_v1130.zip`（VB-Audio 官网下载）。

1. 解压后以管理员身份运行 `voicemeetersetup.exe`。
2. 安装完成后重启 Windows（音频驱动需要重启生效）。
3. 启动 **VoiceMeeter x64**。
4. Windows 设置 → 系统 → 声音 → 输出：
   - 选择 **VoiceMeeter Input (VB-Audio VoiceMeeter VAIO)**
5. VoiceMeeter 内：
   - **A1** 选择真实扬声器/耳机（用于监听）
   - 虚拟输入条（VoiceMeeter Input）打开 **B1**
   - 确认该条未静音、Gain 正常
6. 验证 ffmpeg 能枚举设备：

```powershell
ffmpeg -hide_banner -list_devices true -f dshow -i dummy
```

应看到：

```text
"Voicemeeter Out 1 (VB-Audio Voicemeeter VAIO)" (audio)
```

7. scene 配置：

```json
"system": {
  "audio": {
    "system": true,
    "device": "Voicemeeter Out 1 (VB-Audio Voicemeeter VAIO)"
  }
}
```

8. CLI 可先用：

```bash
pi-web vs audio-devices --json
```

确认设备名后再录制。

#### 排查

- 只有麦克风、没有 `Voicemeeter Out`：VoiceMeeter 驱动未安装成功/未重启。
- 有设备但录到静音：检查默认输出是否为 `VoiceMeeter Input`，虚拟输入条 B1 是否打开，VoiceMeeter 是否正在运行。
- 声音有回声：VoiceMeeter 的 A1 监听和 B1 录制同时开启时，避免再把系统输出接到其他虚拟设备。

#### 更简单的替代：VB-CABLE

只想要一条虚拟线时，可安装 **VB-CABLE**：

- 播放默认设备设为 `CABLE Input`
- ffmpeg 捕获 `CABLE Output`
- scene 使用 `system.audio.device: "CABLE Output (VB-Audio Virtual Cable)"`

VoiceMeeter 适合需要同时监听、调音、多路输入的场景；VB-CABLE 适合单路系统声音采集。

### macOS：BlackHole 2ch

1. 安装：

```bash
brew install blackhole-2ch
```

2. 打开 **Audio MIDI Setup**，创建 **Multi-Output Device**：
   - 勾选 `Built-in Output`
   - 勾选 `BlackHole 2ch`
3. 系统声音输出切到该 Multi-Output Device。
4. scene：

```json
"system": {
  "audio": {
    "system": true,
    "device": "BlackHole 2ch"
  }
}
```

macOS 11 上不要用 AVFoundation 直接抓屏幕音频；使用虚拟声卡 + screencapture/ffmpeg 组合。

### Linux

PulseAudio/PipeWire：

```json
"system": {
  "audio": {
    "system": true,
    "device": "auto"
  }
}
```

`auto` 会优先选择 `.monitor` source；也可用 `audio-devices` 查看后手填。

## AI 工具（ai-decide / ai-fix）

两个运行时 AI 介入点都能**先查现场再回答**：

```text
ai-decide → {"tool":"page.snapshot"} → tool-result → {"tool":"page.click",...} → {"value":"..."}
ai-fix    → {"tool":"page.snapshot"} → tool-result → {"patch":{"selector":"#real"}}
```

- 协议：JSON-in-text（宿主通道只有文本），pi-web / 导出端点 / CLI `--ai-url` 三入口一致。
- 工具在 runner 内执行（它持有 live page）；server 驱动循环：总预算 90s、最多 8 轮、单工具 10s、连续 2 次工具错误熔断。
- 浏览器工具：`page.info/snapshot/screenshot/assert/console/network/click/dblclick/hover/type/press/scroll/waitFor`、`cdp.snapshot`、`cdp.send`。
- 桌面工具：`desktop.windows/screenshot/assert/click/dblclick/type/key/scroll/focus/window`。
- CDP 默认白名单（`DOM.*`、`Page.getLayoutMetrics`、`Page.captureScreenshot`、`Runtime.getProperties`）；`Browser/Target/Network/Storage/Fetch/Debugger/Profiler/Security/Emulation` 与 `Page.navigate`、`Runtime.evaluate` 永禁。
- 隐私打码生效：scene `redact` 命中的元素文本在进入模型前被掩码（初始证据与 `page.snapshot` 都处理）。
- 诊断：console / pageerror 与失败请求（HTTP ≥400）进环形缓冲，**并进入决策/修复的初始证据**；也可用 `page.console` / `page.network` 主动查。
- 审计：`status.json` 的 `toolCalls`（名称/参数摘要/耗时/错误）+ `<runDir>/ai-tools.jsonl`（完整 args/result，可复盘）；面板概览有可折叠列表。
- 开关：`ai.tools.enabled`、`ai.tools.mutations`（默认开）、`ai.tools.vision`（默认关）、`ai.tools.maxCalls`、`ai.tools.allowAnyCdp`（默认关）。

### Vision（看图）

`ai.tools.vision: true` 时，决策/修复的截图作为图片附加给模型，模型自己 `page.screenshot` 截的图
也会在下一轮附上（单图 ≤2MB）。需要支持视觉的模型（实测 `zai-coding-cn/glm-5.3-flash`、
`opencode-go/hy4-flash-free`）。scene `redact` 打码在截图上天然生效（CSS filter 作用在渲染结果上），
所以开图不会绕过隐私规则。

### 结果校验回环（`until`）

```jsonc
{ "action": "ai-decide", "id": "fill", "output": "var:name",
  "prompt": "填表并提交",
  "until": { "selector": "#created", "state": "visible", "timeoutMs": 2000, "retries": 3 } }
```

AI 回答后 runner 会校验目标状态；不满足则把失败原因 + 重读的现场回灌，让模型继续操作，
默认最多重试 3 次（`retries: 0` 直接失败）。

- 浏览器：`{ selector, state: visible|hidden|attached|detached|text }`（`page.assert`）
- 桌面：`{ window: "标题", state: exists|absent|focused|title }`（`desktop.assert`，无 DOM）
- **可写数组**：`until: [{…}, {…}]` 全部成立才通过，失败会指明第几条（`#2/3`）

### 修复前验证（ai-fix）

模型提出的 patch 在**应用前**先用 `page.assert` 验证（`selector` 与 `fx[].selector` 是否存在），
不存在就回灌「patch rejected」+ 重读 DOM 让它在同一轮改——不会白耗一次 `heal.maxFixes`。

## 环境准备与 Playwright 验证（`scene.setup`）

很多演示的目标是一个**还没启动的本地应用**。语法参照 VS Code `launch.json`：`scene.setup` 让扩展
在开录前自己把环境准备好（起服务 → 等就绪 → Playwright 预检），录制结束后再自动清理：

```jsonc
"setup": {
  "cleanup": "default",
  "launch": [
    { "name": "app", "type": "npx", "package": "serve", "args": ["-l", "3000", "site/"],
      "cwd": "${projectDir}", "ready": { "url": "http://127.0.0.1:3000/", "status": 200 } },
    { "name": "db", "type": "docker", "image": "postgres:16-alpine",
      "ports": ["55432:5432"], "env": { "POSTGRES_PASSWORD": "demo" },
      "ready": { "port": 55432 }, "cleanPaths": ["${projectDir}/.pgdata"] }
  ],
  "clean": ["${projectDir}/.demo-tmp"],
  "postComplete": { "module": "scripts/cleanup.mjs", "entry": "cleanup" },
  "verify": [ { "name": "home", "url": "http://127.0.0.1:3000/",
               "asserts": [ { "kind": "title", "value": "Demo" }, { "kind": "visible", "selector": "#app" } ] } ]
}
```

- **启动器**：`npx`（package+args）/ `docker`（image+ports+env）/ `node`（program）/ `command`；无 shell，
  Windows `npx.cmd` 已处理。就绪探测：`{port}` TCP / `{url, status}` HTTP / `{pattern}` stdout 正则。
- **复用**：就绪探测已通过则直接复用现有服务（`reused`），不重复启动、永不误杀——`never` 策略录完
  保留服务供人工检查，下次 dryrun/record 自动复用不撞端口。
- **`setup.verify[]` 预检**：开录前在废弃 context 里断言（不进成片），失败即中止并列出全部断言结果。
- **`verify` 步骤动作**：同一断言引擎进 steps（title/url/visible/hidden/text/count/attribute/status），
  可配旁白/覆盖层，进时间轴与成片。
- **清理阶段固定顺序**：① `postComplete` 脚本（`postDebugTask` 对应物，服务仍在运行时先跑，可优雅关停）
  → ② 停进程 → ③ 删垃圾文件（`cleanPaths` + `clean`；仅限工程/运行目录内，结构性路径拒删）。
- **清理策略三层**：scene `setup.cleanup`（default/always/never）→ 逐服务 `stop`（auto/keep）→
  运行覆盖（`POST /record` 的 `setupCleanup` 或 CLI `--setup-cleanup`）。`never` = 录完什么都不杀不删，
  自己打开浏览器接着看。
- 信任面与 `script` 动作同门（项目 scripts trust）；日志落 `<runDir>/setup/`，report.md 附 Environment 节。
- `envFile`（dotenv 风格 KEY=VALUE，相对工程根）可给服务注入环境变量；显式 `env` 优先。
- **浏览器与桌面录制都支持**（`surface` 不设 = 浏览器；`surface: "desktop"` = 桌面）：
  launch/clean/postComplete/清理策略在两端语义完全一致，桌面录制会在开录前（以及等待 `capture.window` 之前）
  把服务拉起，所以 `os-launch` 与窗口锁定录制可以直接依赖它。差异只在验证入口：桌面上没有 DOM，
  `setup.verify[]` 的 title/visible/text/count/attribute 等页面断言跑在**临时无头浏览器**里（不进成片），
  因此必须写绝对 `url`；纯 `status` 断言直接 node fetch，不启浏览器。
  `verify` 步骤动作在桌面场景里断言 **hybrid 可见浏览器窗口**，需配 `scene.browser` 或绝对 `url`，
  且不支持 `{{模板}}`（桌面 runner 不做变量插值）。
- 面板场景页提供「⚙ 环境准备 setup」结构化编辑区，步骤检查器有 verify 断言行编辑器。
- 遗留服务可用 `aiti-video-studio setup-stop <project>` 一键停止（含 docker 容器）。

## 桌面捕获

```json
{
  "surface": "desktop",
  "system": {
    "capture": { "fps": 30 },
    "audio": { "system": true, "device": "auto" }
  }
}
```

桌面录制依赖 X11/Wayland 会话；Windows 需要登录的交互会话，macOS 需要屏幕录制权限。

## 外部音视频转写与字幕（P2）

> 🟡 随本扩展内测。项目内生成素材（`ai-gen-video` 等）的字幕能力同样走这条 ASR 链路——本节覆盖其向「任意本地文件」的延伸。

任意本地音频/视频文件 → 带时间戳字幕与文本：视频自动抽音轨（无音轨明确报错），文件上限 500MB / 2h；产物为源文件旁的四件套——`<stem>.transcript.md`（全文 + 时间戳 cue 表）/ `.srt` / `.vtt` / `.segments.json`。

- **引擎链**（时间戳始终由本地 ffmpeg 锚定，引擎只出文本）：aiti-ai-input 的 ASR 门面（自建 8767 / 讯飞 / 百度 / 硅基流动 / Azure / OpenAI 兼容，见 [aiti-ai-input](/extensions/aiti-ai-input.html)）→ 本地离线 venv（SenseVoiceSmall + fsmn-vad）→ 云端 glm-asr 兜底；`mock` 仅显式指定（测试用）
- **chat 附件自动兜底**：📎 拖入音频/视频附件（落 `.pi-attachments/`，以 `@` 引用进消息）后**自动后台预转写**（composer 监听 + 发送时兜底，零轮询），完成 toast 提示；旁车 transcript 文件让**任何模型**（含纯文本模型）都能读到内容——pi 协议无音频/视频内容块，转文字是唯一通路
- **AI 工具 `video_transcribe`**：转写并返回全文（agent 的 read 读不了音视频，工具描述已引导）；配套 skill `media-transcribe`
- **HTTP API**：`POST transcribe/start`（后台任务，产物缓存秒回）/ `GET transcribe/task?id=` / `transcribe/tasks` / `transcribe/probe`
- **路径白名单**：仅 `.pi-attachments/` 目录与视频工作室工作区内；放开需 feature `transcribe.allowAnyPath`
- **桥 MCP 工具**：`aiti_video_transcribe` / `aiti_transcribe_status` 经 aiti-devtools 桥面暴露给所有连接桥的 agent（见 [aiti-devtools](/extensions/aiti-devtools.html)）
- **ffmpeg 自举**：PATH 无 ffmpeg 时经 justget 多源竞速自动下载 portable 套件（Linux/Windows；macOS 走平台原生路径）
- 开关：`transcribe.notify`（完成 toast，默认开）· `transcribe.allowAnyPath`（默认关）

## 成片内嵌字幕轨与元数据

成片不只是画面烧录：`final.mp4` 默认携带容器级元数据，后续工具（播放器 CC、剪辑软件、上传转码、AI 工具链）无需 sidecar 文件即可消费：

- **软字幕轨（mov_text）**：`final.srt` 的干净 cue 自动 mux 进 MP4（`output.embedSubtitles`，默认开），带 ISO 639-2 语言标签；QuickTime/VLC/mpv 显示为可开关 CC，与烧录字幕互不干扰（播放器 CC 默认关闭）。多语言：`narrationI18n` / `subtitle.segments[].textI18n` 覆盖的每个语言各嵌一条轨，播放器可切换字幕语言（旁白音频仍为录制语言；timeline 文本与 scene 原文对不上的 cue 自动跳过并记 warning）。9:16 / 1:1 派生成片同样嵌主语言轨。
- **描述性元数据**：`output.metadata` 显式配置才写（`title` / `artist` / `description` / `comment` / `copyright`，各 ≤512 字符，写入 MP4 iTunes-style atoms），无自动兑底。
- **章节**：`output.chapters`（默认开）把每段旁白写为 QuickTime chapter track，ffprobe 可读。
- sidecar `final.srt` / `final.vtt` 照常交付，与软轨互为备份；`output.embedSubtitles: false` 整体关闭软轨。
- CLI `doctor` 报告 `mov_text` 编码器可用性（缺失时自动降级为纯 sidecar 并记 warning）。

## 旁白多音字消歧（pronounce）

中文多音字（「一行代码」的行 = háng vs「一行人」的行 = xíng）在支持的 TTS 引擎里都没有读音标记通道，旁白合成前统一经 [@aiti-ai/tts-polyphone](../extensions/tts-polyphone.md) 改写为**同音同调替身字**：`一行代码` 读「一航代码」、`中标` 读 zhòng、`第3行` 读 háng——而屏幕文字、字幕、SRT/VTT、timeline 全部保持原文。

- **默认表已内置**（社区纠错词表转换 + 人工审核）：常见词无需逐条配置；`"useDefaults": false` 可整体关闭。
- 工程级 `scene.pronounce.rules` 全步骤生效，步级 `step.pronounce.rules` 追加其后；专有名词/领域词用 literal `{from,to}`，语境区分用 `{regex:true}`。
- 规则改了不影响旧音频：TTS 缓存 key 含替换后文本，改规则自动重新合成、不污染旧缓存。
- 保存时校验：坏规则报错；无效果规则、`to` 含句读符号（会干扰 tts-mode 字幕分段）给 warning。
- **演示**：[在线演示页](https://aiti.pw/demo/tts-polyphone/) · [演示视频（81s）](https://aiti.pw/demo/tts-polyphone/demo.mp4)——页面即录制用的演示稿，视频里的中文旁白朗读全部经默认表实时消歧。 详见 [tts-polyphone 演示视频制作说明](../extensions/tts-polyphone.md)。

## 生成式素材

- `ai-gen-image` / `ai-gen-video`
- `generation.provider`：`mock` / `zhipu` / `pollinations` / `cloudflare` / `openai`
- `generation.fallback` 可配置降级链
- provider key 支持 `generation.apiKeyVault` / `tts.apiKeyVault`（aiti-secret-vault alias，不落 scene）

## AI 集成（@ 场景直发 · 钉住会话 · 场景跟随）

面板三档 `@ AI` 入口层层递进，把「场景上下文 + 你的说明」直发到**按工程钉住的 AI 会话**：

| 入口 | 引用范围 |
|---|---|
| 顶部动作条行尾 `@ AI` | 整个工程（文件级） |
| Step Inspector 头部 `@ AI` | 当前选中步骤（带磁盘行号） |
| 编辑器头部 `@ AI` + 选区 `@ L42` chip | 编辑器选中行（带原文摘录） |
| 产物播放条 / live 控制卡 / user-confirm 卡 | 附加 run id 与播放/live 状态 |

- **钉住会话**：首用弹会话选择器——可按名字/首条消息搜索（含宿主全文搜索命中），可从列表
  选择，或「新建会话并发送」（在当前 workspace 新建并附首条消息）；同 workspace 其它工程的
  钉住会话会以「沿用」卡建议。pin 按工程持久化（跨刷新/重启）；钉住的会话被删后自动标
  stale 并引导重选；chip 上可换钉/解钉/在主界面打开。
- **发送行为**：经宿主 `POST /api/agent/<id>` 通道——冷会话自动拉起，忙时排队
  （`ai.sceneAsk.steer` 开启后改为立即打断注入，默认关）。
- **消息结构**：引用头（工程、scene.json 绝对路径、步骤/选区磁盘行号 + 摘录、run/live 状态）
  + 用户说明 + **固定的 Related skills 段**（三个 skill 的绝对路径，agent 可按需 read）。
- **场景跟随（scene watch）**：AI（`video_scene_save` / ai-fix 自愈写回）、CLI 或外部编辑器改了
  `scene.json`，打开中的编辑器事件驱动平滑跟随（保光标/滚动/步骤高亮，无整页刷新）；本地有
  未保存修改时不覆盖，出非阻塞提示条（加载新版 / 保留我的）。
- 开关：`ai.sceneAsk.pinned`（默认开；关 = 回退到发送到当前打开的会话）、`ai.sceneAsk.mode`
  (`send` / `draft` 填框不发送)、`ai.sceneAsk.steer`（默认关）。

## CLI

CLI 通过 pi-web 的扩展 CLI 机制注册为 `pi-web vs`（`piWeb.cli` → `cli/pi-web-cli.mjs`）：

```bash
pi-web vs check  ./demo
pi-web vs record ./demo
pi-web vs compose ./demo --run <runId>
pi-web vs doctor
pi-web vs audio-devices
pi-web vs vault-list
```

`--ai-url` 可直接指向 pi-web 导出的：

```text
/api/extensions/aiti-video-studio/ai/chat/completions
```

无需外部 OpenAI 网关。

需要绕过 pi-web 启动器时，可直接执行 CLI JS（`GET /api/extensions/aiti-video-studio/cli-info` 返回部署路径）：

```bash
node <extDir>/cli/aiti-video-studio.mjs check ./demo
```

## 数据

- scene/run/资产：`~/.pi/web/data/aiti-video-studio/state`
- TTS 缓存：`.../cache`
- 生成素材：工程内 `assets/gen/`
