---
number: 16
title: "附录"
slug: "16-appendix"
icon: "⊞"
description: "路由索引、状态枚举中文对照与需要管理员确认的提示。"
---

## 15.1 路由索引

| 路径 | 页面 |
| --- | --- |
| `/login`、`/register`、`/callback` | 登录、注册、SSO 回调 |
| `/dashboard/workplace` | 工作台 |
| `/dashboard` | 项目管理（含 `?create=1`） |
| `/projects`、`/projects/<ID>` | 项目列表、项目工作台 |
| `/projects/<ID>/agents` | 项目内智能体 |
| `/projects/<ID>/workflows` | 项目内工作流 |
| `/projects/<ID>/runtime` | 运行环境 |
| `/projects/<ID>/config` | 配置 |
| `/knowledge`、`/knowledge/<ID>` | 知识库 |
| `/templates` | 模板中心（含迭代流程模板） |
| `/publish/products`、`/products` | 产品 |
| `/products/<ID>` | 产品详情（`?tab=overview|iterations|releases|workflows|environments|projects|versions`） |
| `/products/workflows` | 产品工作流 |
| `/products/<ID>/workflows/<WF>` | 工作流详情 / `edit` / `runs/<ID>` |
| `/publish/release-plans`、`/publish/release-plans/new` | 发布计划 |
| `/publish/releases`、`/publish/plans` | 旧版应用发布、迭代计划 |
| `/proclaims`、`/admin/announcements` | 公告管理 |
| `/delivery/builds`、`/delivery/builds/<ID>` | 构建中心 |
| `/delivery/pipelines`、`/delivery/profiles`、`/delivery/fleets`、`/delivery/runs/<ID>` | Mock 交付实验页 |
| `/runtime/pods` | 运行实例 |
| `/cronjobs` | 定时构建 |
| `/plugins/kubernetes/*` | Kubernetes 插件页面族 |
| `/files/data/workspace`、`/files/data/trash`、`/files/data/transfers`、`/files/data/search` | 数据面 |
| `/files/control/providers`、`pools`、`bindings` | 控制面 |
| `/files/governance/lifecycle`、`classification`、`access`、`approvals`、`audit` | 治理面 |
| `/config/secrets`、`/config/webhooks`、`/config/mcp` | 配置与集成 |
| `/monitor/overview`、`log-viewer`、`operation`、`org-audit`、`platform-audit`、`server`、`statistics` | 观测 |
| `/notifications` | 站内信 |
| `/settings/profile`、`/settings/tenant` | 个人设置、组织与工作区 |
| `/admin/members`、`roles`、`api-tokens`、`menus`、`apis`、`data-policies`、`tenant`、`announcements`、`plugins`、`operation-logs`、`org-audit`、`server-status` | 管理控制台 |
| `/platform/accounts`、`organizations`、`clusters`、`plugins`、`audit`、`settings` | 平台运营中心 |

## 15.2 状态枚举中文对照

**项目审核**

| 值 | 中文 |
| --- | --- |
| 无 | 配置中 |
| `pending` | 审核中 |
| `approved` | 审核通过 / 可发布 |
| `rejected` | 审核驳回 / 已驳回 |

**部署运行**

| 值 | 中文 |
| --- | --- |
| `queued` / `pending` | 排队中 |
| `preparing` | 准备中 |
| `building` | 构建中 |
| `deploying` | 部署中 |
| `succeeded` | 成功 |
| `failed` | 失败 |
| `aborted` | 已中止 |

**构建**

| 值 | 中文 |
| --- | --- |
| `queued` / `pending` | 排队中 |
| `running` | 运行中 |
| `success` | 成功 |
| `failed` | 失败 |
| `aborted` | 已中止 |

**发布计划**：见 6.4 表。

**发布项**

| 值 | 中文 |
| --- | --- |
| `todo` | （界面显示原文）待处理 |
| `running` | 执行中 |
| `done` | 完成 |
| `skipped` | 已跳过 |
| `failed` | 失败 |

**工作流运行**

| 值 | 中文 |
| --- | --- |
| `pending` | 等待中 |
| `running` | 运行中 |
| `paused` | 等待手动 |
| `success` / `succeeded` | 成功 |
| `failed` | 失败 |
| `cancelled` | 已取消 |
| `aborted` | 已中止 |
| `skipped` | 已跳过 |

**迭代**：`planning` 待启动、`active` 进行中、`completed` 已完成、`archived` 已归档。

**模板**：`启用` / `禁用` / `草稿`。

**密钥配置状态**：活跃 / 非活跃；连接状态 测试中 / 成功 / 失败 / 未测试。

**文件传输**：见 8.3。

**平台插件**：已上传、PR 已创建、已合并、已部署、PR 失败、CI 失败、卸载 PR 已创建、卸载 PR 已合并。

**平台组织**：`active` 正常、`suspended` 已停用、`deleted` 已删除。

## 15.3 需要管理员确认的典型提示

| 提示 | 含义 | 处理方向 |
| --- | --- | --- |
| `{模块} 暂不可用` | 工作区未开通该模块 | 平台配置 → 功能模块 / 工作区覆盖 |
| `你没有 governance:admin 权限…` | 当前工作区角色不足 | 角色管理 → 分配含治理权限的角色 |
| `无权访问文件中心。请联系工作区管理员授予文件读取权限。` | 缺少 `file:read` | 管理员分配文件权限 |
| `当前角色无权查看文件审计。` | 缺少审计权限 | 需要 `org:file:admin` 或 `file:admin` |
| `工作区未配置 X 凭据（需在「密钥」中添加 service_type=provider）` | PM 集成缺少密钥 | 密钥管理新增对应类型配置 |
| `未配置 Grafana / Prometheus 地址` | 观测未接入 | 平台配置中填写地址 |
| `请先在项目「运行环境」中接入 Kubernetes 集群` | 无授权集群 | 平台接入集群后授权给工作区 |

---

本手册基于界面实际文案编写。界面更新后，若个别按钮名称与本文不一致，以界面为准。
