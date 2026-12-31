<!-- canonical: https://aiti.pw/extensions/aiti-pi-agent.html -->

# aiti-pi-agent

> ❝ **All Sessions 里最正统的一条路——pi 自己驱动自己。** ❞

![New pi subprocess (--mode rpc)：新建会话里选中该后端，并展开它的模型目录](/images/zh/extensions/aiti-pi-agent.png)


多 agent 前端的 pi 会话后端：spawn `pi --mode rpc` 子进程作为会话，实现 session-provider 契约接入 All Sessions 面板。是多 agent 前端的主路径（其他 `aiti-*-agent` 后端与它同构）。
