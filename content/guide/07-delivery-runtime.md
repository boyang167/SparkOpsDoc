---
number: 7
title: "交付与运行"
slug: "07-delivery-runtime"
icon: "⬢"
description: "构建中心、定时构建、运行实例与 Kubernetes 插件页面。"
---

## 7.1 构建中心

地址：`/delivery/builds`（标题「构建中心」）。

> 该页面没有固定侧边栏入口，通常从部署记录、站内信通知或直接输入 URL 进入。

- 工具栏：项目下拉、分支输入（默认 `main`）、按钮「触发构建」
- 列表为卡片形式，展示 `#构建号 · 分支`、时间、Jenkins Job、状态
- 点卡片进入详情 `/delivery/builds/<构建ID>`

详情页：

- 概要：状态胶囊（成功 / 失败 / 运行中 / 已中止 / 排队中）、开始时间、耗时、结束时间、回滚来源
- 「控制台日志」实时流式输出，运行中显示「实时输出」，可「复制」或「下载完整日志」
- 运行中可「中止构建」；成功后可见「回滚到此版本」

> 本地演示环境若设置 `DELIVERY_DRIVER=mock`，构建日志是模拟的 6 行输出，属于预期行为。

## 7.2 定时构建

地址：`/cronjobs`（标题「定时构建」）。

- 顶部选择项目，点「新建 CronJob」
- 弹窗「新建定时构建」：`名称`（必填）、`Cron 表达式`（默认 `0 * * * *`）、`分支`（默认 `main`）
- 列表列：名称 / Schedule / 分支 / 操作（删除），删除有确认弹窗

## 7.3 运行实例

地址：`/runtime/pods`（标题「K8s Pod」）。

- 选择项目后展示该项目的 Pod 表格：名称 / 命名空间 / 状态 / 节点 / 镜像 / 重启
- 点行打开 Pod 详情弹窗，三个 Tab：
  - **概览**：名称、命名空间、状态、节点、容器、镜像、重启次数、启动时间
  - **日志**：每 3 秒自动轮询，可「暂停刷新」「清空」「下载」
  - **控制台**：交互式终端，状态显示 连接中… / 已连接 / 连接失败 / 会话已结束

> 本地演示环境若设置 `RUNTIME_DRIVER=mock`，会固定出现 `<项目>-api-0` 与 `<项目>-worker-0` 两个 Pod，日志与终端内容为模拟数据。

## 7.4 Kubernetes 插件页面

这些页面通过 BFF 代理到真实集群，需要先选择集群（右上「集群」下拉 + 「刷新集群」）。无集群时统一显示「请先选择集群」。

![Kubernetes 工作负载 · 已接入集群](/guide-images/guide-k8s-workloads.png)

上图是已接入集群的实际形态，可对照理解页面结构：

- **集群选择器**显示集群名 `dev` 与 `{集群ID} · {API Server}`，例如 `074ac7da-… · https://192.168.5.21:6443`
- **命名空间**下拉默认 `All Namespaces`，可切到单个命名空间
- **类型 Tab** 依次为 Pods / Deployments / DaemonSets / StatefulSets / Jobs / CronJobs
- 表格的「容器组数量」列显示 `就绪/期望`，如 `1/1` 为全部就绪；非全就绪时该值标红
- 未接入集群时，集群下拉显示「暂无可用集群」并禁用，页面提示「在上方选择或接入一个 Kubernetes 集群后，即可管理资源。」

| 路径 | 标题 | 主要操作 |
| --- | --- | --- |
| `/plugins/kubernetes/clusters` | 集群管理 | 新增/变更/删除集群，授权（连接信息、用户凭据、角色）、Velaux 关联 |
| `/plugins/kubernetes/namespaces` | 命名空间 | 新建、编辑 YAML、删除 |
| `/plugins/kubernetes/nodes` | 节点管理 | 详情、YAML 编辑、调度设置、排空、Shell、监控、标签与污点 || `/plugins/kubernetes/workloads` | 工作负载 | Pods / Deployments / DaemonSets / StatefulSets / Jobs / CronJobs；YAML、编辑、删除；Pod 更多操作含文件浏览、终端、日志、监控 |
| `/plugins/kubernetes/configs` | 配置管理 | ConfigMaps / Secrets / ResourceQuotas / LimitRanges / HPA / PDB |
| `/plugins/kubernetes/storages` | 存储管理 | PVC / PV / StorageClass |
| `/plugins/kubernetes/networks` | 网络管理 | Services / Ingress / Endpoints / NetworkPolicies |
| `/plugins/kubernetes/gateway` | Gateway API | GatewayClass、Gateway、HTTPRoute、GRPCRoute、TCPRoute、TLSRoute、UDPRoute |
| `/plugins/kubernetes/access-controls` | 访问控制 | ServiceAccount、Role、RoleBinding、ClusterRole、ClusterRoleBinding |
| `/plugins/kubernetes/backup` | Velero 备份 | Backup / Restore / Schedule |
| `/plugins/kubernetes/records` | 终端审计 | 回放、删除终端录制 |
| `/plugins/kubernetes/diagnosis` | 应用诊断 | 安装 Arthas，查看线程、JVM、火焰图等 |
| `/plugins/kubernetes/cloudtty` | CloudTTY | 创建 CloudTTY 会话 |
| `/plugins/kubernetes/chat` | AI Chat | 就当前集群流式问答 |
| `/plugins/kubernetes/velaux` | Velaux | 内嵌 VelaUX 控制台 |
| `/plugins/kubernetes/openkruise`、`kruise-rollouts`、`kubeblocks`、`kubevela` | 各 CRD 视图 | 通过通用资源表查看 YAML 与删除 |

通用规则：

- 写操作（新增、编辑、删除、终端）需要 `governance:admin` 权限；无权限时按钮禁用或显示只读提示
- 删除类操作统一弹窗确认，危险按钮为红色
- Secrets 类型页面对非管理员隐藏
- 「终端审计」记录可回放，用于事后核对

![节点管理](/guide-images/guide-k8s-nodes.png)

上图为节点管理页。注意它与工作负载页的差别：顶部集群选择器固定在页头，工具栏多出「标签与污点」按钮，表格列包含 CPU 用量、内存用量、版本与角色。

> 如果节点列表为空并提示「当前集群中没有可显示的节点」，通常是当前账号在该集群缺少 `nodes` 的 list 权限，或集群确实没有工作节点。节点级写操作（排空、调度设置）额外需要 `governance:admin`。

## 7.5 交付相关的实验页面

以下页面使用前端 Mock 数据，标注「（Mock 数据）」，用于演示 Pipeline / Fleet / Profile 概念。保存只在当前浏览器生效，刷新页面即恢复初始值：

| 路径 | 作用 |
| --- | --- |
| `/delivery/pipelines` | Pipeline 模板列表 |
| `/delivery/pipelines/<ID>/studio` | 拖拽编排 DAG，含 Step 库与 YAML 编辑 |
| `/delivery/profiles`、`/delivery/profiles/<ID>` | 各环境差异参数（副本数、Ingress、资源） |
| `/delivery/fleets`、`/delivery/fleets/<ID>` | 目标集群与分波（Wave）拓扑 |
| `/delivery/runs/<ID>` | 发布执行观测，数据保存在会话存储，换浏览器后不可见 |

日常交付请使用「项目 → 发布」或「产品 → 发布计划」。

---
