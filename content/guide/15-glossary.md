---
number: 15
title: "术语表"
slug: "15-glossary"
icon: "≡"
description: "平台术语与概念速查。"
---

| 术语 | 含义 |
| --- | --- |
| 组织（Organization） | 租户顶层容器，隔离成员、计费与资源边界 |
| 工作区（Workspace） | 组织内的协作与资源边界；项目、产品、集群授权都挂在它下面 |
| 项目（Project） | 一个可构建可部署的服务单元 |
| 产品（Product） | 多个项目 + 环境 + 迭代 + 发布计划的组合 |
| 环境（Environment） | 产品在某集群某命名空间的运行面，类型分开发/测试/预发/生产 |
| 迭代（Sprint） | 一次交付周期，含看板列与工作项 |
| 工作项（Work Item） | 迭代中的一条需求/任务/缺陷等 |
| 发布计划（Release Plan） | 一次上线的编排：发布窗口、审批、发布项序列 |
| 发布项（Job） | 发布计划中的一步，类型为检查项或工作流 |
| 工作流（Workflow） | 可视化的阶段 + 任务编排，可构建、部署、同步、审批、通知 |
| 交付版本（Version） | 工作流运行成功时从构建产物生成的版本快照 |
| 模板（Template） | 生成 Service / Deployment / Jenkinsfile 等清单的内容模板 |
| 密钥（Secret） | 外部系统的连接与认证配置，如 GitLab、Jenkins、Harbor |
| 构建集群 | 工作区授权集群中的第一个，负责构建与首次部署 |
| 同步集群 | 构建集群之外的目标集群，接收同一镜像的同步 |
| 文件空间 | 文件归属范围：我的文件 / 工作区文件 / 租户文件 / 与我共享 |
| 存储池（Storage Pool） | 多个 Provider 的组合，成员角色有 PRIMARY / REPLICA / ARCHIVE / DRAINING |
| 作用域绑定（Binding） | 把存储池挂载到租户、工作区、项目或用户 |
| MCP | Model Context Protocol，AI 客户端调用平台能力的协议 |

---
