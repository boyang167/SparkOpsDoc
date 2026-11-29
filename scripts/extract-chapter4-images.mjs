#!/usr/bin/env node
/**
 * 一次性迁移：把 content/guide/04-projects.md 里内联的 29 张 base64 截图
 *  1. 解码写入 public/guide-images/（按内容语义命名）
 *  2. 正文替换为可维护的 Markdown 图片引用（带 alt）
 *  3. 修正被改坏的 frontmatter（`## number:` → `number:`，补齐结束 `---`）
 *  4. 结果写入 content/overrides/04-projects.md，由 prepare-guide.mjs 优先采用
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHAPTER = path.join(root, 'content', 'guide', '04-projects.md');
const IMAGE_DIR = path.join(root, 'public', 'guide-images');
const OVERRIDE_DIR = path.join(root, 'content', 'overrides');
const OVERRIDE = path.join(OVERRIDE_DIR, '04-projects.md');

/** 按正文出现顺序，为每张截图指定文件名与替代文本 */
const IMAGES = [
  { file: 'guide-project-step2-config.png', alt: '第 2 步 · 填写项目配置信息' },
  { file: 'guide-project-step3-template.png', alt: '第 3 步 · 选择项目模板' },
  { file: 'guide-project-list-cards.png', alt: '项目管理 · 项目卡片列表' },
  { file: 'guide-project-reviewing-overview.png', alt: '项目详情 · 审核中（概览）' },
  { file: 'guide-project-yaml-tab.png', alt: '项目详情 · Yaml 模板' },
  { file: 'guide-project-jenkins-tab.png', alt: '项目详情 · Jenkins 流水线' },
  { file: 'guide-project-dockerfile-tab.png', alt: '项目详情 · Dockerfile' },
  { file: 'guide-profile-reviewer.png', alt: '审核员 · 个人设置' },
  { file: 'guide-notifications-pending.png', alt: '站内信 · 待审核提醒' },
  { file: 'guide-project-review-ready.png', alt: '待审核项目概览与审核入口' },
  { file: 'guide-project-review-modal.png', alt: '项目审核弹窗' },
  { file: 'guide-project-approved-overview.png', alt: '审核通过 · 待发布概览' },
  { file: 'guide-project-published-detail.png', alt: '已发布项目 · 详情与容器组' },
  { file: 'guide-project-buildlog-success.png', alt: 'Build日志 · 部署成功' },
  { file: 'guide-project-configmap-tab.png', alt: '已发布项目 · ConfigMap' },
  { file: 'guide-project-monitor-tab.png', alt: '已发布项目 · 监控' },
  { file: 'guide-project-service-cards.png', alt: '已发布项目 · Service 与健康检测卡片' },
  { file: 'guide-project-deploy-modal.png', alt: '部署项目弹窗' },
  { file: 'guide-project-buildlog-history.png', alt: 'Build日志 · 构建历史与控制台输出' },
  { file: 'guide-project-cross-cluster-sync.png', alt: '跨集群同步弹窗' },
  { file: 'guide-project-rollback-modal.png', alt: '服务回滚弹窗' },
  { file: 'guide-project-more-menu.png', alt: '项目「更多」菜单' },
  { file: 'guide-project-scale-resources.png', alt: '服务扩容 · CPU 与内存' },
  { file: 'guide-project-scale-replicas.png', alt: '伸缩 · 副本数' },
  { file: 'guide-project-config-templates.png', alt: 'Yaml / Jenkins / Dockerfile 配置模板' },
  { file: 'guide-project-runtime-clusters.png', alt: '运行环境 · 集群授权' },
  { file: 'guide-project-config-page.png', alt: '项目配置页' },
  { file: 'guide-project-workflow-empty.png', alt: '项目内工作流（空态）' },
  { file: 'guide-project-list-env.png', alt: '项目管理 · 环境部署状态' },
];

const INLINE = /!\[[^\]]*\]\(data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)\)/;

function fixFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0].trim() !== '---') return text;

  // 收集 frontmatter 键值行（可能被误加 `## ` 前缀）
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
  const raw = fs.readFileSync(CHAPTER, 'utf8');
  const fixed = fixFrontmatter(raw);

  fs.mkdirSync(IMAGE_DIR, { recursive: true });
  fs.mkdirSync(OVERRIDE_DIR, { recursive: true });

  const output = [];
  let index = 0;

  for (const line of fixed.split(/\r?\n/)) {
    if (!line.includes('data:image')) {
      output.push(line);
      continue;
    }

    const isQuote = line.trimStart().startsWith('>');
    const prefix = isQuote ? line.slice(0, line.indexOf('>') + 1).trimEnd() + ' ' : '';
    const refs = [];

    // 逐张替换，同一行可能并排拼接了多张图
    for (const part of line.split(/(?=!\[)/)) {
      if (!INLINE.test(part)) continue;
      const meta = IMAGES[index];
      if (!meta) throw new Error(`第 ${index + 1} 张图没有对应的文件名`);
      const payload = INLINE.exec(part)[1];
      fs.writeFileSync(path.join(IMAGE_DIR, meta.file), Buffer.from(payload, 'base64'));
      refs.push(`![${meta.alt}](/guide-images/${meta.file})`);
      index += 1;
    }

    if (refs.length === 0) {
      output.push(line);
      continue;
    }
    if (isQuote) {
      output.push(`${prefix}${refs[0]}`);
      refs.slice(1).forEach((ref) => output.push(`>`, `${prefix}${ref}`));
    } else {
      output.push(refs.join('\n\n'));
    }
  }

  if (index !== IMAGES.length) {
    throw new Error(`图片数量不匹配：实际 ${index}，预期 ${IMAGES.length}`);
  }

  const cleaned = output.join('\n').replace(/\n{3,}/g, '\n\n');
  fs.writeFileSync(OVERRIDE, cleaned, 'utf8');
  console.log(`[migrate] 已导出 ${index} 张截图到 public/guide-images/`);
  console.log(`[migrate] 已生成 ${path.relative(root, OVERRIDE)}`);
}

main();
