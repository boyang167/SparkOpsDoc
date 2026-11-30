# SparkOps Agent Guide Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 核对当前 SparkOps 界面并完善第 3、5、7–12 章的操作说明和关键区域截图，最终部署到 GitHub Pages。

**Architecture:** 以当前服务界面为事实来源，将人工维护的完整章节正文放入 `content/overrides/`，截图统一放入 `public/guide-images/`；`scripts/prepare-guide.mjs` 继续负责把覆盖层生成到 `content/guide/`。每组章节完成后检查图片引用，最终执行全量同步、生产构建与线上部署验证。

**Tech Stack:** Markdown、PNG、Astro 5、Node.js 22、GitHub Actions、GitHub Pages

## Global Constraints

- 本轮只系统性完善第 3、5、7、8、9、10、11、12 章。
- 允许创建名称明确含“文档演示”的测试数据，但不修改或删除已有数据。
- 不执行真实部署、回滚、删除、授权变更或密钥轮换。
- 截图不得包含 Token、密码、密钥、私有仓库凭据或个人隐私。
- 截图以关键区域为主，保存到 `public/guide-images/`，命名为 `guide-<模块>-<功能>.png`。
- 人工正文必须写入 `content/overrides/<slug>.md`，不得只改会被同步覆盖的 `content/guide/`。

---

### Task 1: 建立章节与当前界面的核对基线

**Files:**
- Read: `content/guide/03-workbench.md`
- Read: `content/guide/05-agents-knowledge.md`
- Read: `content/guide/07-delivery-runtime.md`
- Read: `content/guide/08-file-center.md`
- Read: `content/guide/09-config-integration.md`
- Read: `content/guide/10-observability.md`
- Read: `content/guide/11-admin-console.md`
- Read: `content/guide/12-platform-ops.md`

**Interfaces:**
- Consumes: 当前 Markdown 正文与主屏上的 SparkOps 服务。
- Produces: 每章已确认的入口、路由、页面状态和待补图片清单。

- [ ] **Step 1: 提取八章的标题、图片和路由**

Run:

```powershell
rg -n "^## |!\[|`/[a-z]" content/guide/{03-workbench,05-agents-knowledge,07-delivery-runtime,08-file-center,09-config-integration,10-observability,11-admin-console,12-platform-ops}.md
```

Expected: 输出八章的章节结构、现有图片引用和文中路由。

- [ ] **Step 2: 在当前服务中依次打开八个模块**

逐页确认侧边栏名称、页面标题、按钮和可访问状态；遇到敏感字段只记录字段名，不打开或复制字段值。

- [ ] **Step 3: 对比文案并记录差异**

记录过时名称、错误路由、缺少前置条件、空状态误判和缺失截图，不对现有数据执行修改。

### Task 2: 完善工作台与智能体/知识库

**Files:**
- Create: `content/overrides/03-workbench.md`
- Create: `content/overrides/05-agents-knowledge.md`
- Create: `public/guide-images/guide-workbench-overview.png`
- Create: `public/guide-images/guide-agent-list.png`
- Create: `public/guide-images/guide-knowledge-list.png`

**Interfaces:**
- Consumes: Task 1 核对结果。
- Produces: 可被同步脚本采用的第 3、5 章正文和语义化图片。

- [ ] **Step 1: 采集工作台关键区域**

截图包含指标卡、需要关注、进行中的迭代和业务空间，避免通知弹层遮挡。

- [ ] **Step 2: 采集 Agent 与知识库页面**

优先截图列表、创建入口、状态字段和绑定关系；只有在现有数据不足时创建带“文档演示”名称的数据。

- [ ] **Step 3: 从生成章节复制正文到覆盖层**

Run:

```powershell
Copy-Item content/guide/03-workbench.md content/overrides/03-workbench.md
Copy-Item content/guide/05-agents-knowledge.md content/overrides/05-agents-knowledge.md
```

复制后删除 frontmatter，只保留正文。

- [ ] **Step 4: 更新正文和图片引用**

使用实际界面名称，图片替代文本写明任务；不保留“内联截图 N”等无语义名称。

- [ ] **Step 5: 同步并验证两章**

Run:

```powershell
npm run sync:guide
rg -n "guide-(workbench|agent|knowledge)-" content/guide/03-workbench.md content/guide/05-agents-knowledge.md
```

Expected: 同步日志显示覆盖层生效，两章包含新增图片引用。

### Task 3: 完善交付运行与文件中心

**Files:**
- Create: `content/overrides/07-delivery-runtime.md`
- Create: `content/overrides/08-file-center.md`
- Create: `public/guide-images/guide-delivery-builds.png`
- Create: `public/guide-images/guide-runtime-overview.png`
- Create: `public/guide-images/guide-files-data.png`（仅在当前图片过时时替换）
- Create: `public/guide-images/guide-files-transfers.png`（仅在当前图片过时时替换）

**Interfaces:**
- Consumes: Task 1 核对结果。
- Produces: 第 7、8 章覆盖正文及当前页面截图。

- [ ] **Step 1: 核对构建、定时构建与运行页面**

确认实际入口、列表字段、空状态和 Kubernetes 前置条件；不触发构建、部署或删除。

- [ ] **Step 2: 核对文件数据面、控制面和治理面**

确认空间切换、上传入口、回收站、传输中心和仍为占位页的功能；不上传敏感文件。

- [ ] **Step 3: 采集关键区域并写入覆盖层**

图片覆盖入口和核心状态；正文明确区分未配置、无数据、无权限和占位页。

- [ ] **Step 4: 同步并验证两章**

Run:

```powershell
npm run sync:guide
rg -n "guide-(delivery|runtime|files)-" content/guide/07-delivery-runtime.md content/guide/08-file-center.md
```

Expected: 新增引用均指向 `public/guide-images/` 中存在的 PNG。

### Task 4: 完善配置集成与观测通知

**Files:**
- Create: `content/overrides/09-config-integration.md`
- Create: `content/overrides/10-observability.md`
- Create: `public/guide-images/guide-integration-overview.png`
- Create: `public/guide-images/guide-mcp-overview.png`
- Create: `public/guide-images/guide-observability-overview.png`
- Create: `public/guide-images/guide-notifications-overview.png`

**Interfaces:**
- Consumes: Task 1 核对结果。
- Produces: 第 9、10 章覆盖正文及脱敏截图。

- [ ] **Step 1: 核对密钥、Webhook 与 MCP 页面**

只确认入口和字段，不展开、复制或更改任何密钥值。

- [ ] **Step 2: 核对监控、日志、审计和通知页面**

记录依赖未配置时的真实提示，并区分 Metrics Server 快照与 Prometheus 趋势。

- [ ] **Step 3: 采集脱敏图片并更新覆盖层**

截图前检查内容，不得出现 Token、Webhook 密钥、邮箱、真实通知正文或私有地址。

- [ ] **Step 4: 同步并验证两章**

Run:

```powershell
npm run sync:guide
rg -n "guide-(integration|mcp|observability|notifications)-" content/guide/09-config-integration.md content/guide/10-observability.md
```

Expected: 两章使用覆盖层且无敏感值。

### Task 5: 完善管理控制台与平台运营中心

**Files:**
- Create: `content/overrides/11-admin-console.md`
- Create: `content/overrides/12-platform-ops.md`
- Create: `public/guide-images/guide-admin-overview.png`
- Create: `public/guide-images/guide-admin-roles.png`（仅在当前图片过时时替换）
- Create: `public/guide-images/guide-platform-overview.png`
- Create: `public/guide-images/guide-platform-clusters.png`

**Interfaces:**
- Consumes: Task 1 核对结果和当前账号权限。
- Produces: 第 11、12 章覆盖正文及管理员页面截图。

- [ ] **Step 1: 核对成员、角色、策略、Token 和插件入口**

不打开 Token 明文，不更改成员、角色或策略绑定。

- [ ] **Step 2: 核对平台配置、集群和插件页面**

不新增集群、不更改全局配置；访问受限时写明所需角色。

- [ ] **Step 3: 采集无敏感信息的关键区域并更新覆盖层**

成员截图避免展示私人邮箱；平台配置截图避免展示凭据或内部地址。

- [ ] **Step 4: 同步并验证两章**

Run:

```powershell
npm run sync:guide
rg -n "guide-(admin|platform)-" content/guide/11-admin-console.md content/guide/12-platform-ops.md
```

Expected: 两章引用均有对应 PNG，受限功能有准确前置条件。

### Task 6: 全量验证并部署

**Files:**
- Verify: `content/overrides/*.md`
- Verify: `content/guide/*.md`
- Verify: `public/guide-images/*.png`
- Verify: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: Tasks 2–5 的覆盖正文和图片。
- Produces: 构建成功且线上可访问的文档。

- [ ] **Step 1: 验证覆盖层和图片引用**

Run:

```powershell
npm run sync:guide
rg -n "内联截图|data:image|TODO|TBD" content/guide content/overrides
```

Expected: 同步日志显示目标覆盖层生效；无 base64 图片、TODO 或 TBD。若“内联截图”仍存在于非目标章节，改为语义化替代文本。

- [ ] **Step 2: 执行生产构建**

Run:

```powershell
npm run build
```

Expected: exit code 0，日志显示 `17 page(s) built`。

- [ ] **Step 3: 检查 Git 状态和差异**

Run:

```powershell
git diff --check
git status -sb
```

Expected: 无空白错误，只有本轮规格、计划、覆盖正文和图片改动。

- [ ] **Step 4: 提交并推送**

Run:

```powershell
git add docs/superpowers content/overrides content/guide public/guide-images
git commit -m "docs: expand SparkOps guide screenshots"
git push origin main
```

Expected: `main` 推送成功并触发 `Deploy guide site to GitHub Pages`。

- [ ] **Step 5: 验证部署**

Run:

```powershell
gh run list -R boyang167/SparkOpsDoc -L 1
gh run watch --exit-status -R boyang167/SparkOpsDoc
```

Expected: 最新 workflow 状态为 `completed/success`，线上八章图片可加载。
