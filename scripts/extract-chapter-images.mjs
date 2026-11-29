#!/usr/bin/env node
/**
 * 把某一章里内联的 base64 截图迁移为独立图片文件。
 *
 *   node scripts/extract-chapter-images.mjs 06-products-releases
 *
 * 做四件事：
 *  1. 按出现顺序解码 base64，写入 public/guide-images/（文件名取自 NAMES 表，缺省用自动编号）；
 *  2. 正文替换为 `![alt](/guide-images/xxx.png)`，并把误粘到标题里的图片剥离回独立段落；
 *  3. 修正被改坏的 frontmatter（`## number:` → `number:`，补齐结束 `---`）；
 *  4. 结果写入 content/overrides/<slug>.md，由 prepare-guide.mjs 优先采用。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) {
  console.error('用法: node scripts/extract-chapter-images.mjs <slug>');
  process.exit(1);
}

const CHAPTER = path.join(root, 'content', 'guide', `${slug}.md`);
const IMAGE_DIR = path.join(root, 'public', 'guide-images');
const OVERRIDE_DIR = path.join(root, 'content', 'overrides');
const OVERRIDE = path.join(OVERRIDE_DIR, `${slug}.md`);

/** 每章的图片清单：按正文出现顺序，给出文件名与 alt */
const MANIFESTS = {
  '06-products-releases': [
    { file: 'guide-product-create-modal.png', alt: '新建产品弹窗' },
    { file: 'guide-product-overview.png', alt: '产品详情 · 概览' },
    { file: 'guide-product-project-config.png', alt: '产品详情 · 项目配置' },
    { file: 'guide-product-bind-project.png', alt: '绑定项目弹窗' },
    { file: 'guide-product-env-generate.png', alt: '从项目生成环境' },
    { file: 'guide-product-env-detail.png', alt: '产品环境 · 环境详情' },
    { file: 'guide-product-env-workloads.png', alt: '产品环境 · 工作负载' },
    { file: 'guide-product-workload-drawer.png', alt: '工作负载详情' },
    { file: 'guide-product-versions.png', alt: '产品详情 · 版本管理' },
    { file: 'guide-iteration-kanban.png', alt: '迭代管理 · 看板' },
    { file: 'guide-product-workflow-list.png', alt: '产品工作流列表' },
    { file: 'guide-workflow-editor.png', alt: '工作流编排器' },
    { file: 'guide-workflow-task-picker.png', alt: '选择任务弹窗' },
    { file: 'guide-workflow-list-cards.png', alt: '工作流列表与执行概览' },
    { file: 'guide-workflow-run-records.png', alt: '工作流执行记录' },
    { file: 'guide-workflow-run-detail.png', alt: '工作流运行详情 · 构建日志' },
    { file: 'guide-workflow-run-deploy.png', alt: '工作流运行详情 · 部署步骤' },
    { file: 'guide-release-list.png', alt: '发布计划列表' },
    { file: 'guide-release-new.png', alt: '新建发布计划' },
    { file: 'guide-release-plan-empty.png', alt: '发布项空态与添加入口' },
    { file: 'guide-release-check-item.png', alt: '发布项 · 检查项' },
    { file: 'guide-release-add-workflow.png', alt: '添加工作流发布项' },
    { file: 'guide-release-plan-items.png', alt: '发布计划详情 · 发布项' },
    { file: 'guide-release-approve.png', alt: '发布计划 · 待审批' },
    { file: 'guide-release-executing.png', alt: '发布计划 · 执行中' },
    { file: 'guide-release-running.png', alt: '发布计划 · 执行进度' },
    { file: 'guide-workflow-run-16.png', alt: '工作流运行 dev #16' },
    { file: 'guide-iteration-create-modal.png', alt: '新建迭代弹窗' },
    { file: 'guide-iteration-board.png', alt: '迭代看板' },
    { file: 'guide-template-process-list.png', alt: '模板中心 · 迭代流程模板' },
    { file: 'guide-template-process-edit.png', alt: '编辑流程模板' },
    { file: 'guide-iteration-metrics.png', alt: '迭代度量' },
    { file: 'guide-release-plan-detail.png', alt: '发布计划详情' },
  ],
};

const INLINE = /!\[[^\]]*\]\(data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)\)/;

function fixFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0].trim() !== '---') return text;

  const keys = [];
  let i = 1;
  for (; i < lines.length; i += 1) {
    const raw = lines[i];
    if (raw.trim() === '') continue;
    const line = raw.replace(/^#{1,6}\s+/, '');
    if (/^[a-zA-Z_][\w-]*\s*:/.test(line)) {
      keys.push(line);
      continue;
    }
    break;
  }
  if (keys.length === 0) return text;

  const body = lines.slice(i).filter((line, idx) => !(idx === 0 && line.trim() === ''));
  return ['---', ...keys, '---', '', ...body].join('\n');
}

function main() {
  const manifest = MANIFESTS[slug];
  if (!manifest) {
    console.error(`未找到 ${slug} 的图片清单，请先在脚本 MANIFESTS 中补充`);
    process.exit(1);
  }

  const fixed = fixFrontmatter(fs.readFileSync(CHAPTER, 'utf8'));
  fs.mkdirSync(IMAGE_DIR, { recursive: true });
  fs.mkdirSync(OVERRIDE_DIR, { recursive: true });

  const output = [];
  let index = 0;

  for (const line of fixed.split(/\r?\n/)) {
    if (!line.includes('data:image')) {
      output.push(line);
      continue;
    }

    const isHeading = /^#{1,6}\s/.test(line);
    const headingMarker = isHeading ? line.slice(0, line.indexOf(' ') + 1) : '';
    const isQuote = !isHeading && line.trimStart().startsWith('>');
    const textParts = line
      .replace(/!\[[^\]]*\]\(data:image[^)]*\)/g, '')
      .replace(/^#{1,6}\s+/, '')
      .trim();

    const refs = [];
    for (const part of line.split(/(?=\!\[)/)) {
      if (!INLINE.test(part)) continue;
      const meta = manifest[index];
      if (!meta) throw new Error(`第 ${index + 1} 张图没有对应文件名`);
      const payload = INLINE.exec(part)[1];
      fs.writeFileSync(path.join(IMAGE_DIR, meta.file), Buffer.from(payload, 'base64'));
      refs.push(`![${meta.alt}](/guide-images/${meta.file})`);
      index += 1;
    }

    if (refs.length === 0) {
      output.push(line);
      continue;
    }

    if (isHeading) {
      // 图片被粘进了标题：先还原标题行，再把图片放到标题下方
      output.push(`${headingMarker}${textParts}`, '');
      refs.forEach((ref) => output.push(ref, ''));
      continue;
    }
    if (isQuote) {
      const prefix = line.slice(0, line.indexOf('>') + 1).trimEnd() + ' ';
      output.push(`${prefix}${refs[0]}`);
      refs.slice(1).forEach((ref) => output.push('>', `${prefix}${ref}`));
      continue;
    }
    // 正文/列表行：文字保留，图片另起一段
    if (textParts) output.push(textParts, '');
    refs.forEach((ref) => output.push(ref, ''));
  }

  if (index !== manifest.length) {
    throw new Error(`图片数量不匹配：实际 ${index}，预期 ${manifest.length}`);
  }

  const cleaned = output.join('\n').replace(/\n{3,}/g, '\n\n');
  fs.writeFileSync(OVERRIDE, cleaned, 'utf8');
  console.log(`[extract] ${slug}: 已导出 ${index} 张截图`);
  console.log(`[extract] 已生成 ${path.relative(root, OVERRIDE)}`);
}

main();
