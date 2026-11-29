# SparkOps Agent 文档站

SparkOps Agent《用户使用手册》的 GitHub Pages 文档站。内容源自 SparkOpsAgent 仓库的 `docs/user_guide.md`，按章节拆分后由 Astro 静态生成。

- 站点：https://boyang167.github.io/SparkOpsDoc/
- 上游文档：`A:\21-Agent\SparkOpsAgent\docs\user_guide.md`（也可通过 `GUIDE_SRC_DIR` 指向任意路径）

## 本地开发

```bash
npm install
npm run dev      # http://localhost:4321/
npm run build    # 产物在 dist/（带 /SparkOpsDoc 前缀）
npm run preview  # 预览构建结果：http://localhost:4321/SparkOpsDoc/
```

本地 dev 走根路径，不用记前缀；`base` 只在构建时生效，因为 GitHub Pages 项目页部署在子路径下。
站点内所有链接与静态资源都通过 `import.meta.env.BASE_URL` 拼装，两种模式自动适配。

`dev` / `build` 都会先执行 `npm run sync:guide`。

## 内容管线

```
content/source/user_guide.md   ← 源文档副本（sync 时从源目录覆盖）
        │  scripts/prepare-guide.mjs
        ├─→ content/guide/NN-*.md     每章一个文件（自动生成，勿手改）
        └─→ public/guide-images/*.png  截图 + 从 base64 抽取的内联图
```

脚本做四件事：

1. 同步源文档与 `docs/images/*.png`（源目录不可用时沿用仓库内副本）；
2. 把 `![](data:image/png;base64,...)` 抽取为 `public/guide-images/inline-NN.png`，正文改回图片引用；
3. `images/x.png` → `/guide-images/x.png`（绝对路径，避免 Astro 内容集合把图片当打包资源）；
4. 按 `## N. 章节名` 切章，标题降一级（`###` → `##`），并补回漏写 `###` 的小节标题。

只更新内容时：

```bash
npm run sync:guide
# 或指向其他目录
GUIDE_SRC_DIR="D:/work/SparkOpsAgent/docs" npm run sync:guide
```

## 覆盖层：保留手工补充的内容

`content/guide/` 每次 `sync:guide` 都会整目录重建，直接编辑会被覆盖。需要在某章补截图或改文案时，用覆盖层：

```
content/overrides/04-projects.md   ← 整章替换上游生成结果
```

- 文件名与章节 slug 一致（`01-overview` / `04-projects` …）；
- 只需写正文（`## 4.1 …` 起），frontmatter 由脚本按章节配置统一生成；
- 脚本会打印 `其中 N 章使用了 content/overrides/ 覆盖层`，便于确认生效。

第 4 章就是这么来的：29 张内联 base64 截图由 `scripts/extract-chapter4-images.mjs` 一次性解码成
`public/guide-images/guide-project-*.png`，并写成带 alt 的图片引用。

## 目录结构

```
astro.config.mjs           site + base（dev 用 /，构建用 /SparkOpsDoc）
scripts/prepare-guide.mjs 内容拆分与图片抽取
scripts/extract-chapter4-images.mjs  一次性把第 4 章的 base64 截图落盘
content/overrides/         手工维护的整章覆盖层
src/lib/guide.ts          章节读取、base 前缀、前后章导航
src/lib/render-markdown.ts  marked 渲染 + 表格/图片包裹 + mermaid
src/lib/markdown-toc.ts   标题锚点与本页目录
src/components/           侧栏章节导航、本页 TOC
src/pages/index.astro     手册首页
src/pages/guide/[slug].astro  15 个章节页
.github/workflows/deploy.yml  构建并发布到 gh-pages
```

## 部署

推送到 `main` 后，GitHub Actions 会构建并发布到 `gh-pages` 分支。首次部署需在仓库 **Settings → Pages** 里把 Source 设为 **Deploy from a branch** → `gh-pages` / `root`。

站点挂在项目子路径下，`astro.config.mjs` 中的 `base` 必须与仓库名一致（当前为 `SparkOpsDoc`）。
