---
title: pi 会话后端（aiti-pi-agent）
icon: 🥧
ext:
  id: aiti-pi-agent
  name: pi 会话后端
  nameEn: "pi Session Backend"
  description: spawn pi --mode rpc 子进程作为会话 —— 多 agent 前端主路径
  descriptionEn: "Spawns a pi --mode rpc child process as a session — the main path of the multi-agent frontend"
  iconUrl: "/ext-icons/aiti-pi-agent.svg"
  soulEn: "The most orthodox path in All Sessions — pi drives itself."
  soul: All Sessions 里最正统的一条路——pi 自己驱动自己。
  type: aiti-ext
  category: 多 agent 后端
  version: "0.1.29"
  status: active
  author: aiti-ai
  publisher: aiti-ai
  website: https://aiti.pw
  repo: ""
  npm: "@aiti-ai/aiti-pi-agent"
  install: |
    # 部署到 ~/.pi/web/extensions/aiti-pi-agent/ 后 reload
  license: MIT
  tags: [pi, rpc, session, multi-agent]
---

# aiti-pi-agent

> ❝ **All Sessions 里最正统的一条路——pi 自己驱动自己。** ❞

![New pi subprocess (--mode rpc)：新建会话里选中该后端，并展开它的模型目录](/images/zh/extensions/aiti-pi-agent.png)


多 agent 前端的 pi 会话后端：spawn `pi --mode rpc` 子进程作为会话，实现 session-provider 契约接入 All Sessions 面板。是多 agent 前端的主路径（其他 `aiti-*-agent` 后端与它同构）。

