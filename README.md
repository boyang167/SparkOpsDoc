# SparkOps Agent 文档站

SparkOps Agent《用户使用手册》。

- 站点：https://boyang167.github.io/SparkOpsDoc/
- 仓库：https://github.com/boyang167/SparkOpsDoc

## 本地开发

```bash
npm install
npm run dev        # http://localhost:4321/
npm run test:guide # 章节插入与重编号
npm run build      # 产物在 dist/（带 /SparkOpsDoc 前缀）
npm run preview    # 预览构建结果：http://localhost:4321/SparkOpsDoc/
```

本地 `dev` 走根路径；`base` 只在构建时生效，因为 GitHub Pages 项目页部署在 `/SparkOpsDoc` 子路径下。站点内链接和静态资源都通过 `import.meta.env.BASE_URL` 拼装。

`dev` 和 `build` 都会先执行 `npm run sync:guide`。当前构建结果为前言加 16 章，共 18 个静态页面。

## 内容管线

```
content/source/user_guide.md          源文档副本（sync 时从源目录覆盖）
        │  scripts/prepare-guide.mjs
        │  scripts/guide-chapters.mjs   章节元数据、本地第 8 章插入、后续章顺延
        ├─→ content/guide/NN-*.md       每章一个文件（自动生成，勿手改）
        └─→ public/guide-images/*.png   截图，以及从 base64 抽出的内联图
```

`npm run sync:guide` 会：

1. 从 `GUIDE_SRC_DIR`（默认 `A:/21-Agent/SparkOpsAgent/docs`）同步 `user_guide.md` 和 `images/*.png`；源目录不可用时沿用仓库内副本。
2. 把 `![](data:image/...;base64,...)` 抽成 `public/guide-images/inline-NN.png`。
3. 把 `images/x.png` 改写成 `/guide-images/x.png`，避免 Astro 把图片当成需要打包的资源。
4. 按 `## N. 章节名` 切章，标题降一级，并补上漏写 `###` 的小节标题。
5. 在源手册第 7 章之后插入本地第 8 章《Kubernetes 插件》，源手册原第 8–15 章顺延为第 9–16 章。
6. 若存在同名 `content/overrides/<slug>.md`，用它整章替换生成正文。本地第 8 章必须有覆盖层，否则同步失败。

只更新内容时：

```bash
npm run sync:guide
# 或指向其他源目录
GUIDE_SRC_DIR="D:/work/SparkOpsAgent/docs" npm run sync:guide
```

## 覆盖层

`content/guide/` 每次同步都会重建，手改会被覆盖。需要改文案或补截图时，写覆盖层：

```
content/overrides/08-kubernetes-plugin.md
```

- 文件名必须与章节 slug 一致。
- 只写正文，从 `## 8.1 …` 开始；frontmatter 由脚本生成。
- 同步日志会打印 `其中 N 章使用了 content/overrides/ 覆盖层`。

当前覆盖层：

| slug | 章节 |
| --- | --- |
| `03-workbench` | 工作台 |
| `04-projects` | 项目 |
| `05-agents-knowledge` | 智能体与知识库 |
| `06-products-releases` | 产品、迭代与发布计划 |
| `07-delivery-runtime` | 交付与运行 |
| `08-kubernetes-plugin` | Kubernetes 插件（本地插入，不来自上游手册） |
| `09-file-center` | 文件中心 |
| `10-config-integration` | 配置与集成 |
| `11-observability` | 观测与通知 |
| `12-admin-console` | 管理控制台 |
| `13-platform-ops` | 平台运营中心 |

第 8 章截图使用 `public/guide-images/guide-kubernetes-plugin-*.png`。不要复用会被源目录同步覆盖的 `guide-k8s-*.png` 文件名。

把某一章里的 base64 内联图落成独立图片并写入覆盖层：

```bash
node scripts/extract-chapter-images.mjs 06-products-releases
```

## 目录结构

```
astro.config.mjs                         site + base（dev 用 /，构建用 /SparkOpsDoc）
scripts/prepare-guide.mjs                同步、切章、覆盖层合并
scripts/guide-chapters.mjs               16 章元数据与本地章节插入
scripts/guide-chapters.test.mjs          章节顺序测试
scripts/extract-chapter-images.mjs       把指定章节的 base64 截图落盘
content/overrides/                       手工维护的整章正文
src/lib/guide.ts                         章节读取、base 前缀、前后章导航
src/lib/render-markdown.ts               marked 渲染、表格/图片包裹、mermaid
src/lib/markdown-toc.ts                  标题锚点与本页目录
src/components/                          侧栏章节导航、本页目录
src/pages/index.astro                    手册首页
src/pages/guide/[slug].astro             章节页
.github/workflows/deploy.yml             构建并发布到 gh-pages
```

`docs/` 只放本地设计稿和计划，已写入 `.gitignore`，不会进入仓库。

## 部署

推送到 `main` 后，GitHub Actions 会构建并发布到 `gh-pages`。首次部署需在仓库 **Settings → Pages** 中把 Source 设为 **Deploy from a branch** → `gh-pages` / `root`。

站点挂在项目子路径下，`astro.config.mjs` 里的 `base` 必须与仓库名一致，当前为 `SparkOpsDoc`。
