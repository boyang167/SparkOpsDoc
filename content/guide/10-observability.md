---
number: 10
title: "观测与通知"
slug: "10-observability"
icon: "◎"
description: "监控概览、日志查看器、操作日志、审计、服务器状态与站内信。"
---

## 10.1 监控概览

`/monitor/overview`：两张外链卡，Grafana（可视化仪表盘与告警）与 Prometheus（指标采集与 PromQL）。
未配置时提示「未配置 Grafana 地址，可在系统配置中设置」/「未配置 Prometheus 地址，可在系统配置中设置 prometheus_url」。

![监控概览](/guide-images/guide-monitor.png)

## 10.2 日志查看器

`/monitor/log-viewer`，需要 `governance:admin`。四个 Tab：

| Tab | 用途 |
| --- | --- |
| 结构化日志 | 按级别、类型（HTTP / 应用 / 错误 / 审计 / 指标）、关键词或 Trace ID 查询；点行展开附加字段 |
| 本地文件 | 浏览服务器日志文件，支持「加载更多」 |
| Trace 追踪 | 输入 Trace ID 查看关联日志与操作的时间线 |
| Metrics 指标 | HTTP P50 耗时、请求序列数、采集时间与标签计数 |

## 10.3 操作日志

`/monitor/operation`（管理控制台里也叫「操作日志」，同一页面）。

- 筛选：请求方法、请求路径、结果状态码
- 表格列：操作人、日期、状态码、请求 IP、请求 ID、链路 ID、设备 ID、请求方法、请求路径
- 点详情打开「操作详情」抽屉：延迟、Agent、请求/响应 Body、错误信息；链路 ID 可跳到日志查看器
- 支持批量删除（注意这是删除审计记录的操作）

## 10.4 组织审计与平台审计

- `/monitor/org-audit`：选择组织后查看该组织的审计记录，操作类型含「创建组织」「邀请成员」「移除成员」「转让 Owner」等
- `/monitor/platform-audit`：仅超级管理员，跨租户的全平台审计

## 10.5 服务器状态

`/monitor/server`，需要 `governance:admin`。每 10 秒自动刷新。

- Runtime：OS、架构、主机名、CPU 核心、Go 版本、Goroutines、Uptime
- Memory：堆分配 / 堆使用占系统内存比例、堆对象数、GC 累计暂停

页脚说明这是 Go 进程运行时指标，磁盘与 CPU 使用率需接入 node exporter。

## 10.6 部署统计

`/monitor/statistics`：日期 / 项目 / 部署次数表格。

## 10.7 站内信

`/notifications`（标题「站内信」，描述「构建、工作流、Agent 运行与项目审核相关提醒」）。

- 顶部筛选「全部 / 未读」，未读页带「全部标为已读」
- 按时间分组：今天、昨天、M月D日、年 月 日
- 每条显示类型图标（构建 / 工作流 / Agent / 项目 / 其他）、标题、状态胶囊（成功 / 失败 / 超时 / 已取消 / 运行中 / 已暂停）、时间
- 点击条目自动标记已读并跳转到对应页面

![站内信](/guide-images/guide-notifications.png)

---
