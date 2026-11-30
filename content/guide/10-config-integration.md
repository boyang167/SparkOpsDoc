---
number: 10
title: "配置与集成"
slug: "10-config-integration"
icon: "⚙"
description: "密钥管理、Webhook 触发构建与 MCP 集成（Cursor 等 AI 客户端）。"
---

配置与集成包括服务连接配置、外部 Webhook 和 MCP 客户端接入。涉及密钥或 Token 时，只记录配置方法，不要把真实值写入文档、代码仓库或截图。

## 9.1 服务连接配置管理

地址：`/config/secrets`，页面实际标题为「服务连接配置管理」。

这里统一管理 GitLab、GitHub、Jenkins、Harbor、Docker Registry、Kubernetes、Nexus、SonarQube、Prometheus、Grafana 等服务的连接和认证信息。可按配置名称、服务类型和状态筛选，也可创建、查看、编辑、测试或删除配置。

列表会显示配置名称、服务类型、服务地址、用户名、状态、连接状态、默认、共享、创建者和创建时间。执行「测试」后，可根据连接状态判断配置是否可用；项目发布所需的 Git、Jenkins、镜像仓库和 SonarQube 密钥也从这里选择。

![服务连接配置管理（敏感信息已脱敏）](/guide-images/guide-secrets-redacted.png)

> 截图已经脱敏。文档中不要填写访问令牌、密码、私钥或其他真实凭据。

## 9.2 外部集成

地址：`/config/webhooks`，页面标题为「外部集成」。该页面提供从 CI 系统触发 SparkOps 构建的 Webhook：

| 项目 | 值 |
| --- | --- |
| 方法 | `POST` |
| 路径 | `/api/v1/public/builds/webhook` |
| 请求头 | `X-Webhook-Secret` |
| 请求体 | `project_id`、`branch`、`event` |

请求示意：

```http
POST /api/v1/public/builds/webhook
X-Webhook-Secret: <your-secret>
Content-Type: application/json

{
  "project_id": "<project-id>",
  "branch": "main",
  "event": "push"
}
```

`X-Webhook-Secret` 需与服务端配置一致。事件通过消息队列异步触发构建；只有 `delivery.driver=jenkins` 时才会执行 Jenkins 构建。

![外部集成 Webhook](/guide-images/guide-integration-webhook.png)

## 9.3 MCP 集成

地址：`/config/mcp`，页面标题为「MCP 集成」，用于连接 Cursor、Claude Desktop 等 AI 客户端。

实机 MCP 端点为：

```text
http://localhost:8080/api/v1/mcp
```

接入步骤：

1. 在 API Token 管理页创建 Token，并按需要选择成员、角色和有效期。
2. Token 只在创建时完整显示，请立即妥善保存；关闭提示后不能再次查看。
3. 回到 MCP 集成页，将 Token 粘贴到 `API Token` 输入框。
4. 复制生成的 Cursor `mcp.json` 配置并保存到本机客户端。

API Token 仅在本地用于生成客户端配置，不会上传。不要把 Token 写入文档、提交到代码仓库或发送到公开渠道；示例中只能使用占位符。

```json
{
  "mcpServers": {
    "sparkops": {
      "url": "http://localhost:8080/api/v1/mcp",
      "headers": {
        "Authorization": "Bearer <token>",
        "X-Workspace-Id": "<workspace-id>"
      }
    }
  }
}
```

当前页面显示可用 Tools 共 **19 个**。客户端不支持 URL 形式时，可参考页面中的 stdio 桥接说明。

![MCP 集成概览](/guide-images/guide-mcp-overview.png)

## 9.4 常见问题

**Webhook 返回 401。**

检查 `X-Webhook-Secret` 是否与服务端配置一致，排查时不要输出完整密钥。

**Webhook 已接收但 Jenkins 没有构建。**

确认服务端已设置 `delivery.driver=jenkins`，并检查消息队列与 Jenkins 连接配置。

**MCP 无法连接。**

确认端点是 `http://localhost:8080/api/v1/mcp`，并检查 Token 是否有效、是否具备当前工作区权限。

**Token 丢失。**

Token 关闭创建提示后不能再次查看，应重新签发并替换本地配置。

---
