#!/usr/bin/env node
/**
 * 把 SparkOps Agent 的 user_guide.md 拆成 Astro 内容集合。
 *
 *   content/source/user_guide.md  ← 源文档（npm run sync:guide 会从 GUIDE_SRC_DIR 覆盖）
 *   content/guide/NN-slug.md      ← 每章一个文件（自动生成，勿手改）
 *   public/guide-images/*.png     ← 截图 + 从 base64 抽取出来的内联图
 *
 * 用法：
 *   npm run sync:guide
 *   覆盖源目录：GUIDE_SRC_DIR="D:/path/to/docs" npm run sync:guide
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_ROOT = process.env.GUIDE_SRC_DIR ?? 'A:/21-Agent/SparkOpsAgent/docs';
const SOURCE_MD = path.join(SOURCE_ROOT, 'user_guide.md');
const SOURCE_IMAGES = path.join(SOURCE_ROOT, 'images');

const LOCAL_SOURCE_MD = path.join(root, 'content', 'source', 'user_guide.md');
const GUIDE_DIR = path.join(root, 'content', 'guide');
const OVERRIDE_DIR = path.join(root, 'content', 'overrides');
const IMAGE_OUT_DIR = path.join(root, 'public', 'guide-images');

/** 章节顺序 → slug / 图标 / 一句话摘要（与正文标题按序号对齐） */
const CHAPTER_META = [
  { slug: '01-overview', icon: '◈', description: '多租户 Agent 控制面、三个控制台、角色权限与工作区开关。' },
  { slug: '02-quick-start', icon: '▸', description: '登录、注册、创建组织与工作区，以及十分钟跑通第一条链路。' },
  { slug: '03-workbench', icon: '⌂', description: '工作台指标条、主区面板、业务空间与 /dashboard 的区别。' },
  { slug: '04-projects', icon: '⌁', description: '项目生命周期、创建与审核、工作台、发布回滚、运行环境与配置。' },
  { slug: '05-agents-knowledge', icon: '◇', description: '智能体生命周期、新建配置、对话调试与知识库检索。' },
  { slug: '06-products-releases', icon: '▦', description: '产品、迭代与工作项、工作流、发布计划与兼容页面说明。' },
  { slug: '07-delivery-runtime', icon: '⬢', description: '构建中心、定时构建、运行实例与 Kubernetes 插件页面。' },
  { slug: '08-file-center', icon: '▤', description: '文件浏览、回收站、传输中心、统一检索与治理面。' },
  { slug: '09-config-integration', icon: '⚙', description: '密钥管理、Webhook 触发构建与 MCP 集成（Cursor 等 AI 客户端）。' },
  { slug: '10-observability', icon: '◎', description: '监控概览、日志查看器、操作日志、审计、服务器状态与站内信。' },
  { slug: '11-admin-console', icon: '⌗', description: '成员、角色、API Token、菜单/接口/数据策略与插件管理。' },
  { slug: '12-platform-ops', icon: '⬡', description: '平台配置要点与接入新集群的标准流程。' },
  { slug: '13-faq', icon: '?', description: '使用过程中最常见的疑问与排查路径。' },
  { slug: '14-glossary', icon: '≡', description: '平台术语与概念速查。' },
  { slug: '15-appendix', icon: '⊞', description: '路由索引、状态枚举中文对照与需要管理员确认的提示。' },
];

function readSource() {
  if (fs.existsSync(SOURCE_MD)) {
    fs.mkdirSync(path.dirname(LOCAL_SOURCE_MD), { recursive: true });
    fs.copyFileSync(SOURCE_MD, LOCAL_SOURCE_MD);
    console.log(`[guide] 已同步源文档 ${SOURCE_MD}`);
    return fs.readFileSync(LOCAL_SOURCE_MD, 'utf8');
  }
  if (fs.existsSync(LOCAL_SOURCE_MD)) {
    console.log(`[guide] 源目录不可用，使用仓库内副本 ${path.relative(root, LOCAL_SOURCE_MD)}`);
    return fs.readFileSync(LOCAL_SOURCE_MD, 'utf8');
  }
  throw new Error(`找不到 user_guide.md：${SOURCE_MD} 与 ${LOCAL_SOURCE_MD} 都不存在`);
}

/** 复制截图；源目录不可用时保留仓库内已有的图片 */
function syncImages() {
  fs.mkdirSync(IMAGE_OUT_DIR, { recursive: true });
  if (!fs.existsSync(SOURCE_IMAGES)) {
    console.log('[guide] 源截图目录不可用，沿用 public/guide-images 现有文件');
    return;
  }
  const files = fs.readdirSync(SOURCE_IMAGES).filter((name) => /\.(png|jpe?g|webp|gif)$/i.test(name));
  for (const name of files) {
    fs.copyFileSync(path.join(SOURCE_IMAGES, name), path.join(IMAGE_OUT_DIR, name));
  }
  console.log(`[guide] 已同步 ${files.length} 张截图`);
}

/** base64 内联图 → 实体 PNG，回写为 guide-images/inline-NN.png */
function extractInlineImages(markdown) {
  let index = 0;
  const out = markdown.replace(
    /!\[([^\]]*)\]\(data:image\/([a-z+]+);base64,([A-Za-z0-9+/=]+)\)/g,
    (_all, alt, ext, payload) => {
      index += 1;
      const normalized = ext === 'jpeg' ? 'jpg' : ext.replace('+xml', '');
      const name = `inline-${String(index).padStart(2, '0')}.${normalized}`;
      fs.writeFileSync(path.join(IMAGE_OUT_DIR, name), Buffer.from(payload, 'base64'));
      return `![${alt || `内联截图 ${index}`}](/guide-images/${name})`;
    },
  );
  if (index > 0) console.log(`[guide] 已抽取 ${index} 张 base64 内联图`);
  return out;
}

/**
 * `![](images/x.png)` → `![](/guide-images/x.png)`。
 * 用绝对路径而非相对路径：Astro 内容集合会把相对图片当作需要打包的资源导入，
 * 而这里是运行时交给 marked 渲染的，必须走 public/ 静态目录。
 * 站点 base 前缀由 src/lib/guide.ts 在渲染前补齐。
 */
function rewriteImagePaths(markdown) {
  return markdown
    .replace(/\]\((?:\.\/)?images\/([^)\s]+)\)/g, '](/guide-images/$1)')
    .replace(/src="(?:\.\/)?images\/([^"]+)"/g, 'src="/guide-images/$1"');
}

/** 章节正文的标题降一级：## → 标题由页面 h1 承担，### → ##，#### → ### */
function demoteHeadings(body) {
  return body.replace(/^(#{3,6}) /gm, (match, hashes) => `${hashes.slice(1)} `);
}

/**
 * 源文档偶有漏写 `###` 的小节标题（如「4.3 项目列表」）。
 * 只把「独占一行、前后都是空行」的 `N.N 文本` 补成三级标题，避免误伤正文里的编号。
 */
function repairMissingH3(markdown) {
  const lines = markdown.split(/\r?\n/);
  const out = lines.map((line, i) => {
    if (!/^\d+\.\d+[ \t]+\S/.test(line)) return line;
    const prev = lines[i - 1] ?? '';
    const next = lines[i + 1] ?? '';
    if (prev.trim() !== '' || next.trim() !== '') return line;
    return `### ${line.trim()}`;
  });
  return out.join('\n');
}

function splitChapters(markdown) {
  const lines = markdown.split(/\r?\n/);
  const chapters = [{ title: null, lines: [] }];

  for (const line of lines) {
    const heading = /^## (?!#)(.*)$/.exec(line);
    if (heading) {
      chapters.push({ title: heading[1].trim(), lines: [] });
      continue;
    }
    chapters[chapters.length - 1].lines.push(line);
  }

  const preamble = chapters.shift();
  const body = chapters.filter((chapter) => !/^目录\s*$/.test(chapter.title ?? ''));
  return { preamble: (preamble?.lines ?? []).join('\n'), body };
}

function parseTitle(raw, fallbackIndex) {
  const numbered = /^(\d+)[.、]\s*(.+)$/.exec(raw);
  if (numbered) return { number: Number(numbered[1]), title: numbered[2].trim() };
  return { number: fallbackIndex + 1, title: raw.replace(/^第\d+章[:：]?\s*/, '').trim() };
}

function main() {
  const markdown = readSource();
  syncImages();

  const prepared = repairMissingH3(rewriteImagePaths(extractInlineImages(markdown)));
  const { preamble, body } = splitChapters(prepared);

  const h1 = /^# (.+)$/m.exec(prepared)?.[1]?.trim() ?? 'SparkOps Agent 用户使用手册';

  fs.rmSync(GUIDE_DIR, { recursive: true, force: true });
  fs.mkdirSync(GUIDE_DIR, { recursive: true });

  const manifest = [];
  let overridden = 0;
  body.forEach((chapter, i) => {
    const { number, title } = parseTitle(chapter.title ?? `第 ${i + 1} 章`, i);
    const meta = CHAPTER_META[number - 1] ?? {
      slug: `${String(number).padStart(2, '0')}-chapter`,
      icon: '•',
      description: '',
    };

    // 覆盖层优先：手工补充/修订的章节放在 content/overrides/<slug>.md，整章替换上游生成结果
    const overridePath = path.join(OVERRIDE_DIR, `${meta.slug}.md`);
    const override = fs.existsSync(overridePath)
      ? fs.readFileSync(overridePath, 'utf8').replace(/^---[\s\S]*?\n---\s*\n/, '').trim()
      : null;
    if (override !== null) overridden += 1;

    const content = override ?? demoteHeadings(chapter.lines.join('\n')).trim();
    const frontmatter = [
      '---',
      `number: ${number}`,
      `title: ${JSON.stringify(title)}`,
      `slug: ${JSON.stringify(meta.slug)}`,
      `icon: ${JSON.stringify(meta.icon)}`,
      `description: ${JSON.stringify(meta.description)}`,
      '---',
      '',
      content,
      '',
    ].join('\n');

    fs.writeFileSync(path.join(GUIDE_DIR, `${meta.slug}.md`), frontmatter, 'utf8');
    manifest.push({ number, title, slug: meta.slug });
  });

  const preface = demoteHeadings(preamble.replace(/^# .*$/m, '').replace(/^---\s*$/gm, '')).trim();
  fs.writeFileSync(
    path.join(GUIDE_DIR, '00-preface.md'),
    ['---', 'number: 0', `title: ${JSON.stringify(h1)}`, 'slug: "00-preface"', 'icon: "✳"', 'description: "手册说明与阅读指引。"', '---', '', preface, ''].join('\n'),
    'utf8',
  );

  console.log(`[guide] 生成 ${manifest.length} 个章节 + 前言`);
  if (overridden > 0) console.log(`[guide] 其中 ${overridden} 章使用了 content/overrides/ 覆盖层`);
  for (const item of manifest) console.log(`  ${String(item.number).padStart(2, '0')}  ${item.title}  →  /guide/${item.slug}/`);
}

main();
