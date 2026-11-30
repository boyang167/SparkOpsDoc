---
number: 7
title: "交付与运行"
slug: "07-delivery-runtime"
icon: "⬢"
description: "构建中心、定时构建、运行实例与 Kubernetes 插件页面。"
---

# 交付与运行

本章介绍构建中心、定时构建、运行实例和 Kubernetes 插件。页面中的 Mock 数据仅用于演示交互，不能据此判断生产集群的实际资源或状态。

## 7.1 构建中心

地址：`/delivery/builds`（标题「构建中心」）。

该页面通常从部署记录、站内信通知或直接输入地址进入。

- 选择项目、填写分支后，可点「触发构建」。
- 构建卡片显示构建号、分支、时间、Jenkins Job 和状态。
- 点构建卡片进入详情，可查看状态、开始与结束时间、耗时和控制台日志。
- 运行中的构建可中止；成功构建可作为回滚目标。
- 控制台日志可复制或下载。

若本地环境使用 Mock 交付驱动，页面日志是演示数据，不会真正调用 Jenkins。

## 7.2 定时构建

地址：`/cronjobs`（标题「定时构建」）。

页面顶部是项目选择器。选择项目后，可点「新建 CronJob」创建定时构建任务；当前项目没有任务时，页面显示空状态「暂无定时构建任务」。

![定时构建 · 项目选择与空状态](/guide-images/guide-delivery-cronjobs.png)

新建定时构建时填写：

- 名称
- Cron 表达式
- 分支

已有任务会显示名称、Schedule、分支和操作入口。删除任务前会要求确认。

## 7.3 运行实例

地址：`/runtime/pods`，页面标题为「K8s Pod」。

截至 2026-11-30，当前页面明确标注为 **Mock 集群**，Pod 列表也是 Mock K8s 数据。选择项目 `test-repo` 后，可以看到状态为 `Running` 的 Pod；表格列为：

- 名称
- 命名空间
- 状态
- 节点
- 镜像
- 重启

![运行实例 · Mock K8s Pod](/guide-images/guide-runtime-pods.png)

点 Pod 行可查看概览、日志和控制台等信息。Mock 页面适合确认产品交互和字段展示，但 **Mock 视图不等于生产集群事实**：其中的 Pod 名称、状态、节点、镜像、日志和终端内容都不能作为生产环境的运行依据。

需要核对真实集群时，请进入 Kubernetes 插件，选择已接入的集群和命名空间后查看工作负载。

## 7.4 Kubernetes 插件

Kubernetes 插件通过 BFF 访问已接入集群。使用前先在页面右上选择集群；没有可用集群时，页面会提示先接入或选择集群。

工作负载页可按命名空间查看以下资源：

- Pods
- Deployments
- DaemonSets
- StatefulSets
- Jobs
- CronJobs

![Kubernetes 工作负载 · 已接入集群](/guide-images/guide-k8s-workloads-current.png)

工作负载视图反映所选集群接口返回的资源，是核对集群实际状态的入口。页面还提供 YAML、编辑、删除等资源操作；Pod 可按权限使用文件浏览、终端、日志和监控。写操作和终端操作需要相应管理权限。

Kubernetes 插件还包括：

| 页面 | 主要用途 |
| --- | --- |
| 集群管理 | 接入、修改和删除集群，配置授权 |
| 命名空间 | 查看和管理 Namespace |
| 节点管理 | 查看节点、调度、排空、Shell、监控、标签与污点 |
| 配置管理 | ConfigMap、Secret、ResourceQuota、LimitRange、HPA、PDB |
| 存储管理 | PVC、PV、StorageClass |
| 网络管理 | Service、Ingress、Endpoint、NetworkPolicy |
| 访问控制 | ServiceAccount、Role、RoleBinding 等 |
| Velero 备份 | Backup、Restore、Schedule |
| 终端审计 | 查看和回放终端记录 |

删除等危险操作会再次确认。Secret 和集群写操作是否可见，以当前账号权限为准。

## 7.5 交付实验页面

Pipeline、Profile、Fleet 等实验页面使用前端 Mock 数据，用于演示概念和交互。部分修改只保存在当前浏览器或会话中，刷新或更换浏览器后可能恢复。

日常交付请优先使用「项目 → 发布」或「产品 → 发布计划」，不要把实验页面数据当作实际发布记录。
