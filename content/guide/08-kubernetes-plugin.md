---
number: 8
title: "Kubernetes 插件"
slug: "08-kubernetes-plugin"
icon: "⎈"
description: "Kubernetes 集群、工作负载、网络、存储、安全、运维与扩展能力。"
---

# Kubernetes 插件

本章说明 Kubernetes 插件的全部功能。页面内容取决于当前工作区已授权的集群、账号权限以及集群中已安装的扩展组件。

## 8.1 使用前准备与集群选择

使用插件前，需要由平台管理员接入 Kubernetes 集群并授权给当前工作区。进入插件页面后，先选择目标集群；涉及命名空间资源时，还需要选择 Namespace。

## 8.2 集群管理

「集群管理」用于查看当前可用集群及其接入状态。

## 8.3 工作负载

「工作负载」集中展示 Pod、Deployment、DaemonSet、StatefulSet、Job 和 CronJob。

## 8.4 节点管理

「节点管理」用于查看 Kubernetes 节点及其运行状态。

## 8.5 命名空间

「命名空间」用于查看 Namespace 及其状态。

## 8.6 网络资源与 Gateway

「网络资源」包括 Service、Ingress、Endpoint 和 NetworkPolicy。「Gateway」用于查看 Gateway API 相关资源。

## 8.7 配置与存储

「配置」包括 ConfigMap、Secret、ResourceQuota、LimitRange、HPA 和 PDB。「存储」包括 PVC、PV 和 StorageClass。

## 8.8 访问控制与终端审计

「访问控制」用于查看 ServiceAccount、Role、RoleBinding 等 RBAC 资源。「终端审计」用于查看已记录的终端会话。

## 8.9 运维工具

运维工具包括「应用诊断」「CloudTTY」「备份」和「AI Chat」。

## 8.10 扩展能力

扩展能力包括「OpenKruise」「Kruise Rollouts」「KubeBlocks」「KubeVela」和「Velaux」。这些页面是否可用取决于目标集群是否已安装对应组件。
