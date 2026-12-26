---
title: service-tunnels
icon: 🌐
ext:
  id: service-tunnels
  name: Service Tunnels
  nameEn: "Service Tunnels"
  description: 本机服务一键公网可达 —— 端口发现（服务识别/自定义名）/ 五种暴露模式（隧道·vhost·混合·路由器映射·IPv6 直连）/ 认证网关（portal·TOTP·人脸声纹）/ DDNS 自动解析 / 网络体检 doctor
  descriptionEn: "One-click public reachability for local services — port discovery (service identification/custom names) / five exposure modes (tunnel·vhost·hybrid·router portmap·IPv6 direct) / auth gateway (portal·TOTP·face and voiceprint) / DDNS auto resolution / network health doctor"
  iconUrl: "/ext-icons/service-tunnels.svg"
  soulEn: "Local services should not be locked behind a firewall — they should be safely reachable from anywhere."
  soul: 本地服务不该被防火墙关起来——在哪都应该可以安全访问。
  type: aiti-ext
  category: 服务隧道
  version: "0.4.7"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-service-tunnels"
  install: |
    # 源码：the internal dev repo
    # 部署：node tools/deploy.mjs（构建客户端 + 拷贝 + 目标内 npm install --omit=dev）
    # 生效：POST /api/extensions/reload
  license: MIT
  tags: [tunnels, ports, expose, portmap, ipv6, ddns, auth, totp, biometric, doctor, inject]
---

# service-tunnels

![服务端口 功能面板（真实界面）](/images/zh/extensions/service-tunnels.png)


服务端口发现与隧道（**完整实现随扩展自包含**，2026-08 从 pi-web core 剥离）。**在哪都该能安全访问自己的本地服务**——这正是它的来源。

## 能力

### 1. 服务端口发现（Ports）

- 自动发现宿主进程树（含 pi agent 及其 spawn 的进程）当前监听的 TCP 端口（`GET /api/extensions/service-tunnels/services?refresh=1`）
- 端口列表即 proxy 的 allow-list：只有 enrolled 的端口可经 vhost（`<port><suffix>`）代理访问（默认零转发）
- 附带隧道信息与平台信息

### 2. 暴露与隧道（Expose / Tunnels）

- **expose**：把本地端口暴露为 http / https / tcp 隧道（schema 驱动参数，如 provider / site / host 后缀）
- **tunnel-start / tunnel-stop / tunnel-stop-all**：隧道启停管理
- 暴露入口绑定（addBinding）由扩展 middleware 统一代理（vhost 直通）
- **与 aiti-msg-smart 的链接集成（msg-url-action）**：本扩展注册 `msg-url-action` 主题条目「公开」（仅本机/内网链接出现）；点击后由本扩展打开自己的 URL 公开弹窗（复用「服务端口」页同一 `AuthExposeSection`：五种模式、认证/隧道/参数、方案上次使用/另存/删除、结果 URL 拼回原链接 path/query/hash）；msg-smart 不依赖本扩展

### 3. 自暴露（Self）

- **exposeSelf / stopSelf**：把宿主自身暴露为可访问站点（`PI_WEB_EXPOSE` 启动配置）
- **allowlocal 两阶段门禁**：自暴露直连需显式允许（本地访问控制）
- **allowhosts**：自暴露 host 白名单管理
- 自暴露访问地址查询（getSelfAccessUrls）

### 3.5 手机访问（Mobile，2026-11-15）

- **侧栏底行「手机」按钮**（模型/技能/设置/扩展 右侧，`sidebarFooter` slot）→ 一张简单卡：探测可用暴露方案（`GET self-reco` 只读端点：vhost 域名 / cloudflared 隧道 / 局域网直连 TCP 探测；portmap/ipv6 仅展开清单时探测）→ 首次填用户名+密码（登录方式三档：仅密码 / 密码+刷脸【仅 https 候选】/ 密码+TOTP）→ 出大二维码手机扫码直达；把 7 步自暴露压到 3 步
- **fail-closed**：无安全候选不出码；无认证直连必弹确认且永不推荐；已暴露多通道不新开不停旧只挑一条出码；记住的方案失效自动回落推荐并 toast
- **二维码来源切换（2026-11-16，v3）**：卡顶部分段切换 **服务入口 / 当前页 / 已暴露**（默认服务入口 + 记忆上次 tab）——服务入口 = 原暴露流程完整保留（用户名密码建号 + 暴露方案 + 就绪大码）；当前页 = 浏览器地址栏 URL 直接出码（回环/私网地址带可达性提示，不可达时一键切服务入口）；已暴露 = 端口里导出的所有已暴露服务地址（`GET status?exposes-only=1` 轻量清单；noAuth 带 ⚠ 徽标 + 显式点选才出码；`loginUrl` 不出码）；上次选择记忆在 localStorage（失效回落第一条并提示）
- **参数化弹出服务 `service-tunnels.mobile`（2026-11-16）**：其他扩展经 `ctx.getExtService("service-tunnels.mobile")` 弹卡或带参弹入——无参 = 现状；`{ url, title? }` 直出任意链接的二维码（协议限 http/https）；`{ query, title? }` 在当前页 URL 上附加查询参数（深链分享，如 `{ query: "pair=1" }` → `https://…/?pair=1`）；消费方需判空降级（本扩展为懒扩展，client 未物化时服务不存在）
- **Bot Channels 右栏（aiti-channels 联动，2026-11-30）**：卡右栏列出已绑定机器人（平台 / 名称 / 绑定态）与全部平台 chip——点平台直接打开 aiti-channels 面板的机器人 tab 并预选该平台。它读 `aiti-channels` 的 `/bots` + `/bot-meta`；扩展缺失或实例未运行 → 整栏隐藏，卡片仍为原来的单列出码布局
- 端口页结果块 / 暴露详情弹窗每条链接配迷你二维码（点击才生成；登录中间页不出码）

### 3.6 Bot Channels（cc-connect 引导与绑定，2026-12-03）

- **面板右栏 v2（原位闭环）**：相位机（absent / disabled / failed / needBin / needConfig / stopped / ready）不再跳面板——needBin 原位安装受管二进制（GitHub+Gitee 双源）；needConfig 一键 bootstrap（bin 版本门控，微信占位需 ≥ v1.5.4-aiti.3；当前 pi-web 工作区作为项目 work_dir、目录名作项目名）；stopped 启动（服务端确认存活后才回 ok）；ready 出项目卡（改名 / 换工作区 / 重启）+ 渠道凭据管理（config 脱敏读、platform-save 合并写）+ 微信扫码绑定（独立 setup 命令轮询）+ 解绑危险区；原位调用失败自动回落面板跳转
- **IM 输出显示设置**：quiet/compact/full + 工具/思考消息开关（全局 display-save；保存经 aiti-channels 实例 mgmt reload 热生效，实例未运行时默认自动拉起、容错可关）
- **平台 picker**：按 cc-connect config.example 区分扫码/表单——仅微信是扫码；QQ 填 NapCat ws_url 等表单字段（字段与文档链接已对齐官方示例）
- **入口**：卡片 ⋯ 菜单直达 aiti-channels 面板（IM Channels 管理）；平台 chip 点击直接打开 aiti-channels 项目 tab 并预选该平台

### 4. 认证（Users / TOTP）

- **用户管理**：user-add / remove / list / set-password / managers / summary（Basic 认证）
- **TOTP 两因素**：enroll / activate / status / disable / default-label（生产站点强制 two_factor 策略）
- 未认证请求 401/302 到登录（Authelia 或内置用户）

### 5. 注入联动（Inject）

- middleware 在认证决策后的 HTML 响应上注入 aiti-devtools launcher（`globalThis.__aitiInject` 判定的注入端口白名单）
- 被注入页面与隧道同源，注入/调试桥/隧道共用同一套 vhost 门禁

### 6. 路由器映射 / IPv6 直连 / DDNS（0.4.0）

- **portmap 模式**：UPnP/NAT-PMP/PCP/ssh-router 路由器映射；表单「探测路由器」判定（CGNAT→建议隧道、公网直连→免映射）；详情含外部 ip:port 与租约剩余
- **ipv6 模式**：直连暴露（候选地址下拉 + 公网出口标注 + 手动输入）
- **DDNS tab**：provider 凭据（120 家下拉）/ profile / 注册条目三层——portmap/tunnel 暴露自动更新 A/AAAA/CNAME/TXT；与库 CLI/自带 UI 同一 registry 文件双开互查

### 7. 体验与治理（0.4.0）

- capabilities 能力协商：库版本能力探测式门控，tab/表单项缺能力自动隐藏（0.3.66 部署面优雅降级）
- 服务识别：端口卡主行 favicon/探测标题/用户自定义名（label > title 单源规则）+ ✎ 重命名
- 公开方案（加密存储 + 上次使用回填 + 一键动作）、注入源勾选、Base Path 端口属性

### 8. 安全与记录

- **DNS-rebinding 门禁**（宿主 proxy.ts）：所有 API 请求先过门禁（fail-closed）
- **allow-tool-download**：工具下载许可开关
- **隧道日志**：暴露/隧道启停与自暴露状态记录

## 架构（2026-08 从 pi-web core 剥离后）

```
pi-web core（只留通用门禁）
  ├─ proxy.ts：扩展 middleware 钩子（fail-closed）→ DNS-rebinding + PI_WEB_PASSWORD
  ├─ instrumentation.ts：ext registry 加载/启动（service-tunnels 由 startAll 启动）
  └─ app/api/extensions/[...path]/route.ts：/api/extensions/<id>/<action> 分发（含门禁）

service-tunnels 扩展（~/.pi/web/extensions/service-tunnels/，完全自包含）
  ├─ server.startup    → createServiceTunnels 单例（globalThis.__piServiceTunnels）+ PI_WEB_EXPOSE
  ├─ server.middleware → 服务 vhost 分支（st.proxy.parseHost/resolve）+ allowlocal 门禁
  ├─ server.api        → /api/extensions/service-tunnels/<action>（发现/暴露/隧道/用户/TOTP/自暴露）
  ├─ ui.toolbar/dialogs/banners + client bundle → ServicesDialog（五 tab：端口/Pi-web/用户/DDNS/体检，capabilities 门控）+ 🔴 自暴露告警
  └─ node_modules/service-tunnels/ —— 标准 npm 依赖（私有 npm 源，deploy 时
     `npm install --omit=dev` 安装；加载器按扩展目录解析裸说明符）
```

- **URL 变更**：旧 `/api/services`、`/api/service-tunnels` 已随剥离移除；统一走
  `/api/extensions/service-tunnels/services` 与 `/api/extensions/service-tunnels/status`
- **middleware 兼容**：宿主 proxy.ts 在核心门禁前调用扩展 middleware 钩子——vhost
  决策、allowlocal 门禁、自暴露隧道域名映射全部在扩展内（与迁移前同进程、同
  globalThis 单例）
- **aiti-devtools 联动**：DI 方案 P1 起新通道 = `ctx.services.get("service-tunnels.api")`；`globalThis.__piServiceTunnels` 双轨保留（宿主 middleware 独立 bundle 仍走它）。读库实例做
  注入端口 enroll；middleware 的 aiti 注入经 `globalThis.__aitiInject` 读取
- **无扩展时**：无 vhost/自暴露功能，`/api/extensions/service-tunnels/*` 404，
  核心门禁不受影响

## 开发与部署

```bash
node tools/build-client.mjs   # 客户端 bundle（esbuild，react→host-shim 外部化）
npm install                  # 开发依赖（esbuild）
node tools/deploy.mjs         # 构建客户端 + 拷贝源码 + 目标内 npm install --omit=dev
# 生效：POST /api/extensions/reload；测试：node --test server/*.test.mjs
```

> 依赖说明：`service-tunnels` 0.3.39+ 已把 justget 打包进自身 dist（零运行时依赖），
> 扩展经标准 npm 依赖引入；pi-web 扩展加载器按扩展目录解析裸说明符（`lib/ext/loader.ts`
> jiti id = 扩展入口），扩展可带标准 node_modules。

## 双端单源与设计全文

展示语义（modeOf/identityView/ddnsBadge/netcheckEventView/portmapProbeView）与 doctor 事件契约键（`ui.doctor.ev.*`）由库 `src/ui-shared.ts` 单源承载——库自带 `st ui` 面板与 pi-web 弹窗行为必然一致（漂移由测试钉死）。

真机验收覆盖 UPnP portmap / ipv6 失败路径 / DDNS 双端互查闭环。
