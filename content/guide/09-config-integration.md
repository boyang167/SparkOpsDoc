---
number: 9
title: "配置与集成"
slug: "09-config-integration"
icon: "⚙"
description: "密钥管理、Webhook 触发构建与 MCP 集成（Cursor 等 AI 客户端）。"
---

## 9.1 密钥管理

地址：`/config/secrets`（标题「服务连接配置管理」）。

支持的服务类型：GitLab、GitHub、Jenkins、Harbor、Docker Registry、Kubernetes、Nexus、SonarQube、Prometheus、Grafana、其他。

创建配置弹窗三个分区：

| 分区 | 字段 |
| --- | --- |
| 基本信息 | 配置名称（3–100 字符，创建后不可改）、显示名称、服务类型、服务地址、配置描述 |
| 认证信息 | 按类型变化：GitLab 为访问令牌；Jenkins 为用户名 + 密码 + Token + API Key；其他类型含私钥 |
| 配置选项 | 状态（活跃 / 非活跃）、默认配置、共享配置 |

其他能力：

- 行操作：查看、编辑、测试、删除；「测试」后连接状态显示成功 / 失败
- 刷新会重新载入并自动测试所有活跃配置
- 详情弹窗中敏感值脱敏为「前4位******后4位」
- 编辑时留空的敏感字段表示「不修改」
- 支持批量删除

> 项目发布前置检查里的「Git 密钥」「Jenkins 密钥」「镜像仓库密钥」「Sonarqube 密钥」都来自这里。先配好密钥，项目才能发布。

![密钥管理](/guide-images/guide-secrets.png)

上图是配置好之后的列表形态，可直接对照理解各列含义：

- **连接状态**列显示「成功」，表示「测试」已通过；这是发布前置检查能通过的前提
- **默认**标签表示同类型服务的默认选择，新建项目下拉会优先选中它
- **共享**标签表示该配置对其他成员可见可用
- 同一工作区可以有多个同类型配置（图中只有各一条），但只有默认项会被项目自动选中

## 9.2 外部集成（Webhook 触发构建）

地址：`/config/webhooks`（标题「外部集成」）。

页面给出固定信息：

| 项 | 值 |
| --- | --- |
| 方法 | `POST` |
| 路径 | `/api/v1/public/builds/webhook` |
| 鉴权头 | `X-Webhook-Secret`（值与后端 `WEBHOOK_SECRET` 环境变量一致） |

「请求示例」区块可「复制示例」，示例体包含 `project_id`、`branch`、`event`。事件经消息队列异步触发 Jenkins 构建（`delivery.driver=jenkins` 时生效）。

## 9.3 MCP 集成（连接 Cursor 等 AI 客户端）

地址：`/config/mcp`（标题「MCP 集成」）。

三步走：

1. **签发 Token**：点右上「管理 API Token」跳到 `/admin/api-tokens`（标题「API Token」），点「签发 Token」，选择成员、绑定角色（可选）、有效期（1 / 7 / 30 / 90 天或永久）、备注，点「签发」。

   页面会显示「Token 已签发（请立即复制，不会再次显示）」与完整 Token。关掉后无法再次查看。
2. **粘贴 Token**：回到 `/config/mcp`，在 `API Token` 输入框粘贴。Token 仅在本地用于生成配置，不上传。
3. **复制配置**：点「复制 Cursor mcp.json」，粘贴到 Cursor 的 MCP 配置文件。生成的配置形如：

```json
{
  "mcpServers": {
    "sparkops": {
      "url": "http://<后端地址>/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer <token>",
        "X-Workspace-Id": "<工作区ID>"
      }
    }
  }
}
```

页面还会列出当前 Token 下可用的 Tools（按发现 / 检索 / 执行分组），以及供脚本使用的 HTTP JSON-RPC 端点 `/api/v1/mcp/rpc`。

若客户端不支持 `url` 形式，可使用折叠区里的「stdio 桥接」，需本机安装 Node.js，并把 MCP 配置放在打开本仓库的 Cursor 项目中。

![MCP 集成](/guide-images/guide-mcp.png)

## 9.4 集成常见问题

**问：MCP 工具列表为空。**
检查 Token 绑定的角色权限，以及当前工作区是否开通了 MCP 集成模块。

**问：Webhook 触发构建返回 401。**
请求头 `X-Webhook-Secret` 与后端环境变量不一致。

**问：项目发布报「未配置镜像仓库密钥」。**
去密钥管理创建 Harbour 或 Docker Registry 类型的配置，再回到项目「修改配置」第 3 步选择它。

---
