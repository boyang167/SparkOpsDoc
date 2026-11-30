---
number: 8
title: "Kubernetes 插件"
slug: "08-kubernetes-plugin"
icon: "⎈"
description: "Kubernetes 集群、工作负载、网络、存储、安全、运维与扩展能力。"
---

# Kubernetes 插件

Kubernetes 插件用于查看和管理当前工作区已获授权的 Kubernetes 集群。本章覆盖插件侧边栏中的全部功能，包括核心资源、终端与诊断工具，以及 OpenKruise、KubeBlocks、KubeVela 等扩展能力。

插件页面读取的是所选集群的实际资源，不是第 7 章「运行实例」中的 Mock 数据。资源是否可见、按钮是否可用，取决于当前账号权限、工作区授权、集群版本和已安装的 CRD 或控制器。

## 8.1 使用前准备与集群选择

使用插件前，需要完成以下准备：

1. 平台超级管理员在「平台运营中心 → 集群管理」接入集群。
2. 将集群授权给当前工作区。
3. 工作区管理员在「管理控制台 → 工作区插件」确认 Kubernetes 插件已启用。
4. 当前用户具备相应菜单和接口权限；AI Chat 等功能还要求 `governance:admin`。

大多数页面顶部都有集群选择器。切换集群后，页面中的命名空间和资源列表会重新加载；涉及命名空间资源时，还需要选择 Namespace。未选择集群或没有授权集群时，页面不会查询资源。

> 集群 ID、API Server、KubeConfig、Token、证书、Secret 内容和内部地址都属于敏感信息。不要把它们复制到文档、聊天记录或问题单；本章截图已遮盖相关值。

## 8.2 集群管理

地址：`/plugins/kubernetes/clusters`。

集群管理列出当前工作区登记的 Kubernetes 集群，显示名称、连接状态和 Prometheus 配置状态。可按名称查询，页面提供新增和批量删除入口；每个集群还可执行：

- **授权**：把集群使用权分配给用户或角色。
- **关联**：关联 KubeVela / Velaux 集群。
- **变更**：修改接入和扩展配置。
- **删除**：移除平台中的集群登记。

![Kubernetes 集群管理 · 列表与操作](/guide-images/guide-kubernetes-plugin-clusters.png)

新增或变更时可能涉及 KubeConfig、Token、API Server、Prometheus、Velaux 和 LLM 参数，应只在受控页面填写。删除前先确认工作区内没有发布计划、工作负载或运维流程继续依赖该集群。删除平台登记不等于安全地下线集群中的资源。

## 8.3 工作负载

地址：`/plugins/kubernetes/workloads`。

工作负载页面按 Namespace 查看：

- Deployments
- DaemonSets
- StatefulSets
- Jobs
- CronJobs
- Pods

页面支持名称查询、重置、查看 YAML 和新增资源。列表会显示名称、命名空间、副本或状态、存活时间以及可用操作；具备权限时可编辑或删除资源。

![Kubernetes 工作负载 · Deployment 列表](/guide-images/guide-kubernetes-plugin-workloads.png)

Pod 相关入口还可提供日志、文件浏览、终端和监控。页面顶部的 CloudShell 与 AI 助手会继承当前集群上下文。

编辑 YAML、缩放副本、删除控制器或进入 Pod 终端都可能影响线上服务。操作前应核对集群、Namespace 和资源名；Job、CronJob 与控制器创建的 Pod 不应只按 Pod 名单独判断业务状态。

## 8.4 节点管理

地址：`/plugins/kubernetes/nodes`。

节点管理展示节点 Ready 状态、角色、CPU / 内存用量、Kubernetes 版本、容器运行时、操作系统和存活时间。页面支持名称查询，并提供：

- 标签与污点管理
- 节点详情和编辑
- 调度、封锁或排空相关操作
- 节点 Shell / CloudShell
- 节点监控和 AI 助手

![Kubernetes 节点管理 · 状态与资源使用率](/guide-images/guide-kubernetes-plugin-nodes.png)

监控指标需要集群可访问 Metrics API 或已配置的监控能力。没有指标时不代表节点离线，应同时查看 Ready 状态和集群事件。

封锁或排空节点会改变工作负载调度，节点 Shell 可直接影响宿主机。这些操作只应由集群管理员在完成容量和 PodDisruptionBudget 评估后执行。

## 8.5 命名空间

地址：`/plugins/kubernetes/namespaces`。

命名空间页面显示 Namespace 名称、标签、状态和存活时间，支持查询、重置、新建、编辑和删除，也可从该页进入 CloudShell。

![Kubernetes 命名空间 · 列表与标签](/guide-images/guide-kubernetes-plugin-namespaces.png)

Namespace 是多数资源查询的范围边界。新建后是否可用还取决于 ResourceQuota、LimitRange、网络策略和 RBAC。删除 Namespace 会级联删除其中的工作负载、配置和存储声明，属于高风险操作；系统命名空间不应作为普通业务空间修改或删除。

## 8.6 网络资源与 Gateway

### 网络资源

地址：`/plugins/kubernetes/networks`。

网络资源页面包含以下标签：

| 资源 | 用途 |
| --- | --- |
| Services | 为 Pod 提供稳定访问入口和服务发现 |
| Ingress | 按域名或路径把 HTTP(S) 流量转发到 Service |
| Endpoints | 展示 Service 对应的实际后端端点 |
| Network Policies | 限制 Pod 的入站和出站网络流量 |

页面可按 Namespace 和名称筛选，并提供 YAML、新增、编辑和删除入口。Service 列表会展示类型、ClusterIP、ExternalIP、内部端点、外部端点和选择器。

![Kubernetes 网络资源 · Service 列表](/guide-images/guide-kubernetes-plugin-networks.png)

修改 Service 选择器、端口、Ingress 路由或 NetworkPolicy 可能立即中断流量。ClusterIP 和内部端点属于内部网络信息，本章截图已遮盖。

### Gateway

地址：`/plugins/kubernetes/gateway`。

Gateway 页面用于查询 Gateway API 资源：

- GatewayClass
- Gateway
- HTTPRoute
- GRPCRoute
- TCPRoute
- TLSRoute
- UDPRoute

可选择资源类型，并按名称、命名空间或 YAML / JSON 内容搜索。

![Kubernetes Gateway API · CRD 未安装状态](/guide-images/guide-kubernetes-plugin-gateway.png)

截至 2026-11-30，当前演示集群查询 GatewayClass 时返回 HTTP 404，页面提示 Gateway API CRD 不可用。这表示目标集群尚未安装相应 CRD，或控制器未正常提供资源接口。应由集群管理员安装与集群版本兼容的 Gateway API CRD 和控制器后再使用，不应把该空态当成“当前没有 Gateway 资源”。

## 8.7 配置与存储

### 配置管理

地址：`/plugins/kubernetes/configs`。

配置管理包含：

- ConfigMaps
- Secrets
- ResourceQuotas
- LimitRanges
- HPA
- Pod Disruption Budget

页面支持 Namespace、名称、YAML、新增、编辑和删除。ConfigMap 用于非敏感配置；Secret 用于敏感数据；ResourceQuota 和 LimitRange 控制命名空间资源配额；HPA 根据指标调整副本；PDB 约束自愿中断时允许不可用的 Pod 数量。

![Kubernetes 配置管理 · 资源标签与 ConfigMap](/guide-images/guide-kubernetes-plugin-configs.png)

查看或编辑 Secret 时不得在截图和日志中暴露解码后的值。HPA 依赖可用的指标源；配额、限制和 PDB 修改可能导致调度、扩缩容或节点维护失败。

### 存储管理

地址：`/plugins/kubernetes/storages`。

存储页面包含：

- PersistentVolumeClaims
- PersistentVolumes
- StorageClasses

PVC 列表展示状态、Namespace、绑定 Volume、容量、存储类型、VolumeMode 和存活时间。页面还提供查询、新增、编辑、删除、CloudShell 和 AI 助手。

![Kubernetes 存储管理 · PVC 状态列表](/guide-images/guide-kubernetes-plugin-storages.png)

当前页面存在多个 `Pending` PVC，表示声明尚未完成绑定；应检查 StorageClass、动态供应器、访问模式、容量和节点约束，不能仅通过反复创建 PVC 解决。

删除 PVC 或 PV 可能触发底层卷回收，实际结果由 StorageClass 的 reclaimPolicy 决定。操作前必须确认数据备份、挂载关系和回收策略。

## 8.8 访问控制与终端审计

### 访问控制

地址：`/plugins/kubernetes/access-controls`。

访问控制页面提供：

- ServiceAccounts
- Roles
- RoleBindings
- ClusterRoles
- ClusterRoleBindings
- Pod Security Policies

可按 Namespace 和名称查询，并在权限允许时新增、编辑或删除资源。

![Kubernetes 访问控制 · ServiceAccount 与 RBAC 标签](/guide-images/guide-kubernetes-plugin-access-controls.png)

Role 和 RoleBinding 只在 Namespace 内生效；ClusterRole 与 ClusterRoleBinding 可影响整个集群。授权时应遵循最小权限原则，避免通配资源、通配动作和不必要的集群级绑定。PodSecurityPolicy 在较新的 Kubernetes 版本中已移除，页面是否可用取决于集群版本。

### 终端审计

地址：`/plugins/kubernetes/records`。

终端审计记录通过 Pod 终端、节点终端等入口建立的会话。列表包含记录 ID、集群、Namespace、Pod、容器、会话类型和创建时间，可按 Pod 名查询、播放记录或删除审计记录。

![Kubernetes 终端审计 · 会话记录](/guide-images/guide-kubernetes-plugin-records.png)

回放用于追溯终端操作，不代表命令仍可安全重放。审计记录可能包含命令、路径和资源名称，导出或转发前应脱敏。删除审计记录会降低追溯能力，应遵循平台保留策略。

## 8.9 运维工具

### 应用诊断

地址：`/plugins/kubernetes/diagnosis`。

应用诊断面向 Java 容器。依次选择集群、Namespace、Pod、Container 和 Java 进程后，可安装或连接 Arthas，并查看：

- 控制面板、线程清单和 JVM 信息
- 性能计数器和系统信息
- 线程堆栈、火焰图
- 方法追踪、方法监测和方法监控
- 源码查看和静态属性

![Kubernetes 应用诊断 · 非 Java 容器提示](/guide-images/guide-kubernetes-plugin-diagnosis.png)

当前演示选择的容器不具备 Java 环境，因此页面返回 `PLUGIN_ARTHAS_JAVA_UNAVAILABLE`。这是目标容器不满足前置条件，不是诊断数据为空。安装 Arthas 会改变目标容器运行状态，应确认业务许可，并避免在高负载时执行火焰图或高频方法追踪。

### CloudTTY

地址：`/plugins/kubernetes/cloudtty`。

CloudTTY 用于为所选 Namespace、Pod 和 Container 创建临时终端会话，并展示后端返回的安全入口。只有完成 Pod 和容器选择后，才能创建会话。

![Kubernetes CloudTTY · 会话创建入口](/guide-images/guide-kubernetes-plugin-cloudtty.png)

CloudTTY 具有容器内命令执行能力。不得在文档采集时创建会话或执行命令；实际使用时应限制访问范围、设置会话时效，并结合终端审计追踪操作。

### Velero 备份

地址：`/plugins/kubernetes/backup`。

Velero 页面可查询：

- Backup
- Restore
- Schedule

选择资源类型和 Namespace 后，可以按名称、命名空间或 YAML / JSON 内容搜索并刷新列表。

![Kubernetes Velero 备份 · 资源类型与命名空间前置条件](/guide-images/guide-kubernetes-plugin-backup.png)

该功能依赖目标集群已安装并正确配置 Velero 及其 CRD、对象存储和卷快照能力。Restore 会向集群写入资源，删除 Backup 还可能影响远端备份对象；恢复前应确认目标集群、Namespace、冲突策略和备份完整性。

### AI Chat

地址：`/plugins/kubernetes/chat`。

AI Chat 通过后端 Kubernetes Chat API 发起流式问答，可用于解释资源状态、生成排查思路或辅助理解 Kubernetes 对象。

![Kubernetes AI Chat · 权限提示与输入区](/guide-images/guide-kubernetes-plugin-ai-chat.png)

当前页面明确提示需要选择集群并具备 `governance:admin` 权限。未满足条件时输入和发送不可用。

AI 输出属于辅助建议，不应直接视为集群事实或变更指令。涉及删除、扩缩容、权限、网络和存储的建议，必须先结合实际 YAML、事件、日志和审批流程人工确认。

## 8.10 扩展能力

以下页面读取扩展组件提供的 CRD。通常需要先选择 Namespace；如果控制器或 CRD 未安装，页面会返回不可用提示或空列表，不能据此认定资源确实为零。

### OpenKruise

地址：`/plugins/kubernetes/openkruise`。

OpenKruise 页面查询：

- CloneSet
- AdvancedCronJob
- SidecarSet
- BroadcastJob

![Kubernetes OpenKruise · 资源类型与命名空间前置条件](/guide-images/guide-kubernetes-plugin-openkruise.png)

这些资源用于增强工作负载发布、定时任务、Sidecar 管理和节点级批处理。使用前需要安装与 Kubernetes 版本兼容的 OpenKruise 控制器和 CRD。修改 CloneSet 或 SidecarSet 可能触发批量 Pod 更新。

### Kruise Rollouts

地址：`/plugins/kubernetes/kruise-rollouts`。

Kruise Rollouts 页面查询：

- Rollout
- BatchRelease
- TrafficRouting

![Kubernetes Kruise Rollouts · 渐进式发布资源](/guide-images/guide-kubernetes-plugin-kruise-rollouts.png)

该功能用于金丝雀、分批和流量控制等渐进式发布，依赖 Kruise Rollouts 控制器以及兼容的流量提供方。调整步骤、批次或 TrafficRouting 会影响线上流量，必须与发布计划和回滚策略保持一致。

### KubeBlocks

地址：`/plugins/kubernetes/kubeblocks`。

KubeBlocks 页面查看数据库集群 `Cluster` 和组件定义 `ComponentDefinition`。

![Kubernetes KubeBlocks · 数据库资源查询入口](/guide-images/guide-kubernetes-plugin-kubeblocks.png)

使用前需安装 KubeBlocks 控制器和对应 CRD。数据库集群变更可能涉及持久卷、主从拓扑、备份和故障转移，不应把普通工作负载的编辑方式直接套用到 KubeBlocks Cluster。

### KubeVela

地址：`/plugins/kubernetes/kubevela`。

KubeVela 页面按 Namespace 查询 `Application` 资源，可通过名称、命名空间或 YAML / JSON 内容搜索。

![Kubernetes KubeVela · Application 查询入口](/guide-images/guide-kubernetes-plugin-kubevela.png)

页面依赖目标集群已安装 KubeVela 控制器和 Application CRD。Application 可能编排多个工作负载和运维特征，修改前应先查看完整定义及其关联环境。

### Velaux

地址：`/plugins/kubernetes/velaux`。

Velaux 通过 SparkOps BFF 同源代理在隔离 iframe 中打开，不向浏览器暴露后端地址或密钥。平台需要先把当前集群关联到已安装 Velaux 插件的 KubeVela 环境，建议使用 KubeVela 1.9 或更高版本。

![Kubernetes Velaux · 当前代理不可达状态](/guide-images/guide-kubernetes-plugin-velaux.png)

截至 2026-11-30，当前演示环境的 iframe 无法正确重定向，代理目标不可达。应由平台管理员检查集群关联、Velaux 服务和 BFF 代理配置；不要通过在文档中公开后端 URL 或凭据来绕过同源代理。
