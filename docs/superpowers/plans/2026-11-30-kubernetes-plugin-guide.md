# Kubernetes 插件章节实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在第 7 章后新增覆盖全部 19 个 Kubernetes 插件入口的第 8 章，并将原第 8–15 章安全顺延为第 9–16 章。

**Architecture:** 把章节编号和本地插入规则提取到可单测的 `scripts/guide-chapters.mjs`，由 `prepare-guide.mjs` 将上游章节与本地第 8 章组合后生成最终内容。人工正文继续保存在 `content/overrides/`，截图保存在 `public/guide-images/`，从而保证重新同步上游手册时不会丢失本地章节。

**Tech Stack:** Node.js 22、Node 内置测试运行器、Astro 5、Markdown、GitHub Pages。

## Global Constraints

- 新第 8 章覆盖集群管理、工作负载、节点管理、命名空间、网络资源、Gateway、配置、存储、访问控制、终端审计、应用诊断、CloudTTY、备份、AI Chat、OpenKruise、Kruise Rollouts、KubeBlocks、KubeVela、Velaux。
- 每个功能入口至少使用一张当前实机截图。
- API Server、集群 ID、工作区 ID、用户名、Token、Secret、KubeConfig、证书和内部地址必须脱敏。
- 不执行删除、节点排空或封锁、终端命令、备份恢复、扩展组件安装等有副作用操作。
- 页面不可用时记录真实前置条件和空态，不虚构成功状态。
- `content/guide/` 是生成结果；人工正文只维护在 `content/overrides/`。

---

### Task 1: 建立隔离工作区和生成器测试基线

**Files:**
- Create: `.worktrees/kubernetes-plugin-guide/`
- Modify: `package.json`
- Create: `scripts/guide-chapters.test.mjs`

**Interfaces:**
- Consumes: 当前 `main` 分支和 Node.js 22。
- Produces: `npm run test:guide` 测试入口，以及对 `buildChapterPlan(sourceChapters)` 的预期行为。

- [ ] **Step 1: 使用 `superpowers:using-git-worktrees` 创建隔离分支**

创建分支 `docs/kubernetes-plugin-guide`，工作区路径为 `.worktrees/kubernetes-plugin-guide`，并确认基线工作区干净。

- [ ] **Step 2: 在 `package.json` 增加测试脚本**

```json
"test:guide": "node --test scripts/guide-chapters.test.mjs"
```

- [ ] **Step 3: 编写失败测试**

`scripts/guide-chapters.test.mjs` 使用以下断言：

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChapterPlan } from './guide-chapters.mjs';

test('在源第 7 章后插入 Kubernetes 第 8 章并顺延后续章节', () => {
  const source = Array.from({ length: 15 }, (_, index) => ({
    sourceNumber: index + 1,
    title: `源章节 ${index + 1}`,
    lines: [],
  }));

  const plan = buildChapterPlan(source);

  assert.equal(plan.length, 16);
  assert.deepEqual(
    plan.map(({ number, slug }) => [number, slug]),
    [
      [1, '01-overview'],
      [2, '02-quick-start'],
      [3, '03-workbench'],
      [4, '04-projects'],
      [5, '05-agents-knowledge'],
      [6, '06-products-releases'],
      [7, '07-delivery-runtime'],
      [8, '08-kubernetes-plugin'],
      [9, '09-file-center'],
      [10, '10-config-integration'],
      [11, '11-observability'],
      [12, '12-admin-console'],
      [13, '13-platform-ops'],
      [14, '14-faq'],
      [15, '15-glossary'],
      [16, '16-appendix'],
    ],
  );
  assert.equal(plan[7].kind, 'local');
  assert.equal(plan[7].title, 'Kubernetes 插件');
  assert.equal(plan[8].sourceNumber, 8);
});
```

- [ ] **Step 4: 运行测试并确认失败**

Run: `npm run test:guide`

Expected: FAIL，错误为无法找到 `scripts/guide-chapters.mjs`。

- [ ] **Step 5: 提交测试基线**

```powershell
git add package.json scripts/guide-chapters.test.mjs
git commit -m "test: define inserted guide chapter order"
```

### Task 2: 实现可测试的章节插入与重编号

**Files:**
- Create: `scripts/guide-chapters.mjs`
- Modify: `scripts/prepare-guide.mjs`
- Test: `scripts/guide-chapters.test.mjs`

**Interfaces:**
- Consumes: `{ sourceNumber: number, title: string, lines: string[] }[]`。
- Produces: `buildChapterPlan(sourceChapters)`，返回带 `number`、`slug`、`icon`、`description`、`kind` 和源章节内容的 16 项数组。

- [ ] **Step 1: 创建章节元数据模块**

`scripts/guide-chapters.mjs` 定义 1–16 章元数据，并导出：

```js
export const CHAPTER_META = [
  { slug: '01-overview', icon: '◈', description: '多租户 Agent 控制面、三个控制台、角色权限与工作区开关。' },
  { slug: '02-quick-start', icon: '▸', description: '登录、注册、创建组织与工作区，以及十分钟跑通第一条链路。' },
  { slug: '03-workbench', icon: '⌂', description: '工作台指标条、主区面板、业务空间与 /dashboard 的区别。' },
  { slug: '04-projects', icon: '⌁', description: '项目生命周期、创建与审核、工作台、发布回滚、运行环境与配置。' },
  { slug: '05-agents-knowledge', icon: '◇', description: '智能体生命周期、新建配置、对话调试与知识库检索。' },
  { slug: '06-products-releases', icon: '▦', description: '产品、迭代与工作项、工作流、发布计划与兼容页面说明。' },
  { slug: '07-delivery-runtime', icon: '⬢', description: '构建中心、定时构建、运行实例与 Kubernetes 插件入口。' },
  { slug: '08-kubernetes-plugin', icon: '⎈', description: 'Kubernetes 集群、工作负载、网络、存储、安全、运维与扩展能力。' },
  { slug: '09-file-center', icon: '▤', description: '文件浏览、回收站、传输中心、统一检索与治理面。' },
  { slug: '10-config-integration', icon: '⚙', description: '密钥管理、Webhook 触发构建与 MCP 集成（Cursor 等 AI 客户端）。' },
  { slug: '11-observability', icon: '◎', description: '监控概览、日志查看器、操作日志、审计、服务器状态与站内信。' },
  { slug: '12-admin-console', icon: '⌗', description: '成员、角色、API Token、菜单/接口/数据策略与插件管理。' },
  { slug: '13-platform-ops', icon: '⬡', description: '平台配置要点与接入新集群的标准流程。' },
  { slug: '14-faq', icon: '?', description: '使用过程中最常见的疑问与排查路径。' },
  { slug: '15-glossary', icon: '≡', description: '平台术语与概念速查。' },
  { slug: '16-appendix', icon: '⊞', description: '路由索引、状态枚举中文对照与需要管理员确认的提示。' },
];
```

`buildChapterPlan` 在源第 7 章后插入：

```js
{
  kind: 'local',
  sourceNumber: null,
  number: 8,
  title: 'Kubernetes 插件',
  lines: [],
}
```

源编号大于 7 的章节输出编号加 1，然后按输出编号从 `CHAPTER_META` 读取元数据。

- [ ] **Step 2: 让生成器使用章节计划**

在 `scripts/prepare-guide.mjs` 中：

- 删除文件内的旧 `CHAPTER_META`。
- 导入 `buildChapterPlan`。
- `splitChapters` 后先为源章节调用 `parseTitle`，构造 `sourceNumber`。
- 遍历 `buildChapterPlan(...)` 的结果生成文件。
- 本地章节必须找到 `content/overrides/08-kubernetes-plugin.md`；缺失时抛出明确错误。
- 日志显示“生成 16 个章节 + 前言”。

- [ ] **Step 3: 运行单元测试**

Run: `npm run test:guide`

Expected: 1 test passed。

- [ ] **Step 4: 运行同步并确认因第 8 章覆盖层缺失而失败**

Run: `npm run sync:guide`

Expected: FAIL，并指出缺少 `content/overrides/08-kubernetes-plugin.md`。

- [ ] **Step 5: 提交生成器实现**

```powershell
git add scripts/guide-chapters.mjs scripts/guide-chapters.test.mjs scripts/prepare-guide.mjs
git commit -m "feat: support inserted local guide chapters"
```

### Task 3: 顺延既有章节并建立第 8 章正文骨架

**Files:**
- Create: `content/overrides/08-kubernetes-plugin.md`
- Rename: `content/overrides/08-file-center.md` → `content/overrides/09-file-center.md`
- Rename: `content/overrides/09-config-integration.md` → `content/overrides/10-config-integration.md`
- Rename: `content/overrides/10-observability.md` → `content/overrides/11-observability.md`
- Rename: `content/overrides/11-admin-console.md` → `content/overrides/12-admin-console.md`
- Rename: `content/overrides/12-platform-ops.md` → `content/overrides/13-platform-ops.md`
- Modify: `content/overrides/07-delivery-runtime.md`
- Modify: `content/overrides/12-admin-console.md`
- Generated: `content/guide/*.md`

**Interfaces:**
- Consumes: Task 2 的 `buildChapterPlan` 和稳定 slug。
- Produces: 可同步的 16 章内容结构，第 7 章链接到 `/guide/08-kubernetes-plugin/`。

- [ ] **Step 1: 重命名五个覆盖层**

使用 `git mv` 保留历史，并确认没有旧的 `08-file-center.md` 至 `12-platform-ops.md` 文件残留。

- [ ] **Step 2: 创建第 8 章骨架**

写入标题、使用前准备和十个已确认的菜单分组；19 个功能名全部出现，但暂不写未经实机核对的按钮和状态。

- [ ] **Step 3: 精简第 7 章插件段落**

保留真实集群与 Mock 运行实例的区别，把功能明细替换为链接：

```markdown
完整的集群、工作负载、网络、存储、安全、运维与扩展能力说明见 [第 8 章《Kubernetes 插件》](/guide/08-kubernetes-plugin/)。
```

- [ ] **Step 4: 更新顺延后的章节引用**

把管理控制台正文中的“第 12 章「平台运营中心」”更新为“第 13 章「平台运营中心」”。搜索整个 `content/overrides/`，确认不存在指向旧编号或旧 slug 的引用。

- [ ] **Step 5: 同步并检查顺序**

Run: `npm run sync:guide`

Expected:

- 输出“生成 16 个章节 + 前言”。
- `content/guide/08-kubernetes-plugin.md` 存在。
- `content/guide/09-file-center.md` 至 `content/guide/16-appendix.md` 存在。
- `content/guide/08-file-center.md` 和其他旧 slug 不存在。

- [ ] **Step 6: 提交章节结构**

```powershell
git add content/overrides content/guide
git commit -m "docs: insert Kubernetes plugin chapter"
```

### Task 4: 逐页采集并脱敏 19 个功能截图

**Files:**
- Create: `public/guide-images/guide-k8s-clusters.png`
- Create: `public/guide-images/guide-k8s-workloads.png`
- Create: `public/guide-images/guide-k8s-nodes.png`
- Create: `public/guide-images/guide-k8s-namespaces.png`
- Create: `public/guide-images/guide-k8s-networks.png`
- Create: `public/guide-images/guide-k8s-gateway.png`
- Create: `public/guide-images/guide-k8s-configs.png`
- Create: `public/guide-images/guide-k8s-storages.png`
- Create: `public/guide-images/guide-k8s-access-controls.png`
- Create: `public/guide-images/guide-k8s-records.png`
- Create: `public/guide-images/guide-k8s-diagnosis.png`
- Create: `public/guide-images/guide-k8s-cloudtty.png`
- Create: `public/guide-images/guide-k8s-backup.png`
- Create: `public/guide-images/guide-k8s-ai-chat.png`
- Create: `public/guide-images/guide-k8s-openkruise.png`
- Create: `public/guide-images/guide-k8s-kruise-rollouts.png`
- Create: `public/guide-images/guide-k8s-kubeblocks.png`
- Create: `public/guide-images/guide-k8s-kubevela.png`
- Create: `public/guide-images/guide-k8s-velaux.png`

**Interfaces:**
- Consumes: 已启动的 SparkOps 服务、当前账号权限和已授权集群。
- Produces: 19 张可公开发布的 PNG，以及每页可见功能、空态和依赖的核对记录。

- [ ] **Step 1: 锁定浏览器并确认集群选择**

检查现有标签页，锁定 SparkOps 标签页。进入 `/plugins/kubernetes/clusters`，确认菜单和当前可用集群；不打开或复制凭据。

- [ ] **Step 2: 依次访问 19 个入口**

按 `kubernetes-section-nav.ts` 的菜单顺序访问页面。每页记录：

- 页面标题和路由
- 可见标签页、筛选器、按钮和表格列
- 当前正常状态、空状态或依赖缺失提示
- 写操作和权限提示

- [ ] **Step 3: 每页保存至少一张截图**

截图保留页面标题与主要功能区。扩展组件未安装时保留真实提示，作为该功能的前置条件说明依据。

- [ ] **Step 4: 执行敏感信息复核与遮挡**

逐张检查并遮挡 API Server、集群 ID、工作区 ID、用户名、内部地址和凭据。使用图片读取工具复核所有输出图；任何无法确定是否敏感的标识默认遮挡。

- [ ] **Step 5: 检查图片完整性**

运行脚本读取 `guide-k8s-*.png`，确认 19 个预期文件全部存在、尺寸大于 0 且可解码。

- [ ] **Step 6: 提交截图**

```powershell
git add public/guide-images/guide-k8s-*.png
git commit -m "docs: add Kubernetes plugin screenshots"
```

### Task 5: 根据实机结果完成全部功能说明

**Files:**
- Modify: `content/overrides/08-kubernetes-plugin.md`
- Generated: `content/guide/08-kubernetes-plugin.md`

**Interfaces:**
- Consumes: Task 4 的页面核对记录和 19 张脱敏截图。
- Produces: 每个功能均含用途、前置条件、主要操作、状态说明、风险提示和图片的完整第 8 章。

- [ ] **Step 1: 编写基础管理功能**

完成使用前准备、集群管理、工作负载、节点管理和命名空间。明确集群选择、Namespace 范围、YAML/编辑/删除入口，以及 Pod 日志、文件、终端和监控的权限边界。

- [ ] **Step 2: 编写网络、配置、存储和安全功能**

完成网络资源、Gateway、配置、存储、访问控制和终端审计。区分 Secret 元数据与敏感值，说明 RBAC 修改、存储删除和网络策略的影响。

- [ ] **Step 3: 编写运维工具**

完成应用诊断、CloudTTY、备份和 AI Chat。对未配置依赖、组件未安装和权限不足分别使用实机提示说明，不把建议或 AI 输出描述为已执行结果。

- [ ] **Step 4: 编写扩展能力**

完成 OpenKruise、Kruise Rollouts、KubeBlocks、KubeVela 和 Velaux。说明每项扩展的用途、所需控制器或平台组件，以及当前环境呈现的真实可用状态。

- [ ] **Step 5: 插入并核对 19 张图片引用**

每个功能入口紧邻对应图片。图片替代文本包含功能名和截图表达的状态，不使用“截图 1”等无语义文本。

- [ ] **Step 6: 同步并运行内容完整性检查**

Run: `npm run sync:guide`

再用脚本断言：

- 19 个功能名均出现在 `content/guide/08-kubernetes-plugin.md`。
- 19 个预期图片引用均存在。
- 引用的文件全部存在。

- [ ] **Step 7: 提交完整正文**

```powershell
git add content/overrides/08-kubernetes-plugin.md content/guide/08-kubernetes-plugin.md
git commit -m "docs: document all Kubernetes plugin features"
```

### Task 6: 全量验证、合并和发布

**Files:**
- Verify: `content/guide/*.md`
- Verify: `public/guide-images/guide-k8s-*.png`
- Verify: `dist/`
- Modify: `.github/workflows/deploy.yml` only if the existing build-output assertion rejects the new structure

**Interfaces:**
- Consumes: 完成的功能分支。
- Produces: 构建通过、远端 `main` 更新、GitHub Pages 可访问的新第 8 章。

- [ ] **Step 1: 运行自动化验证**

```powershell
npm run test:guide
npm run sync:guide
npm run build
git diff --check
```

Expected:

- 章节计划测试通过。
- 生成 16 章加前言。
- Astro 构建 18 个静态页面。
- 无重复内容 ID、缺失图片或差异格式错误。

- [ ] **Step 2: 检查导航和旧链接**

确认第 7 章下一页为第 8 章、第 8 章下一页为第 9 章、第 16 章无下一页。搜索旧的 `08-file-center` 至 `15-appendix` slug，除历史设计文档外不得出现在当前内容和站点代码中。

- [ ] **Step 3: 检查 Git 状态和分支差异**

确认只包含生成器、测试、章节覆盖层、生成章节、截图和必要的部署校验变更。

- [ ] **Step 4: 合并到 `main`**

在主工作区确认干净后执行：

```powershell
git merge --no-ff docs/kubernetes-plugin-guide -m "merge: add Kubernetes plugin guide chapter"
```

- [ ] **Step 5: 在 `main` 再次构建并推送**

```powershell
npm run test:guide
npm run build
git push origin main
```

- [ ] **Step 6: 等待并验证 GitHub Pages**

等待“Deploy guide site to GitHub Pages”和“pages build and deployment”工作流成功。访问：

```text
https://boyang167.github.io/SparkOpsDoc/guide/08-kubernetes-plugin/
```

抽查页面标题、至少三个功能段落、图片加载、第 7/9 章导航和移动端基本可读性。
