import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

const chapters = {
  quickStart: await readFile(new URL('../content/guide/02-quick-start.md', import.meta.url), 'utf8'),
  workbench: await readFile(new URL('../content/guide/03-workbench.md', import.meta.url), 'utf8'),
  projects: await readFile(new URL('../content/guide/04-projects.md', import.meta.url), 'utf8'),
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('快速开始沿首次成功路径组织', () => {
  for (const heading of [
    '## 2.1 开始前检查',
    '## 2.2 登录或注册',
    '## 2.3 创建组织与工作区',
    '## 2.4 切换工作区',
    '## 2.5 认识界面导航',
    '## 2.6 十分钟跑通第一条链路',
  ]) {
    assert.match(chapters.quickStart, new RegExp(escapeRegExp(heading)));
  }

  const images = chapters.quickStart.match(/!\[[^\]]+\]\([^)]+\)/g) ?? [];
  assert.equal(images.length, 10);
  assert.match(chapters.quickStart, /guide-quick-start-login\.png/);
  assert.match(chapters.quickStart, /guide-tenant-workspaces\.png/);
  assert.match(chapters.quickStart, /guide-console-switcher\.png/);
  assert.match(chapters.quickStart, /guide-workbench-overview\.png/);
  assert.match(chapters.quickStart, /guide-secrets-redacted\.png/);
  assert.match(chapters.quickStart, /guide-templates-center\.png/);
  assert.match(chapters.quickStart, /guide-project-create\.png/);
  assert.match(chapters.quickStart, /guide-project-review-modal\.png/);
  assert.match(chapters.quickStart, /guide-project-deploy-modal\.png/);
  assert.match(chapters.quickStart, /guide-project-buildlog-history\.png/);

  for (let step = 1; step <= 8; step += 1) {
    assert.match(chapters.quickStart, new RegExp(`\\| ${step} \\|`));
  }
});

test('工作台沿每日巡检路径组织', () => {
  for (const heading of [
    '## 3.1 先看四个指标',
    '## 3.2 处理需要关注',
    '## 3.3 切换业务空间',
    '## 3.4 跟进迭代与发布',
    '## 3.5 查看最近变更',
    '## 3.6 区分两个 Dashboard',
  ]) {
    assert.match(chapters.workbench, new RegExp(escapeRegExp(heading)));
  }

  const images = chapters.workbench.match(/!\[[^\]]+\]\([^)]+\)/g) ?? [];
  assert.equal(images.length, 3);
  assert.match(chapters.workbench, /guide-workplace\.png/);
  assert.match(chapters.workbench, /看到什么/);
  assert.match(chapters.workbench, /该做什么/);
  assert.match(chapters.workbench, /\/dashboard\/workplace/);
  assert.match(chapters.workbench, /`\/dashboard`/);
});

test('项目章节保留完整生命周期并避免截图堆叠', () => {
  for (const section of [
    '## 阅读路径与任务地图',
    '## 4.1 项目生命周期',
    '## 4.2 创建项目',
    '## 4.4 项目审核',
    '## 4.6 发布（部署）',
    '## 4.7 回滚、伸缩、扩容、下线',
    '## 4.9 配置页',
    '## 4.11 归档项目',
    '## 4.12 项目常见问题',
  ]) {
    assert.match(chapters.projects, new RegExp(escapeRegExp(section)));
  }

  assert.doesNotMatch(chapters.projects, /!\[[^\]]+\]\([^)]+\)\s*\n\s*!\[/);
  assert.match(chapters.projects, /当前状态/);
  assert.match(chapters.projects, /下一步/);
  assert.match(chapters.projects, /症状/);
  assert.match(chapters.projects, /处理/);

  const images = chapters.projects.match(/!\[[^\]]+\]\([^)]+\)/g) ?? [];
  assert.ok(images.length >= 30);
  for (const image of [
    'guide-project-reviewing-overview.png',
    'guide-project-yaml-tab.png',
    'guide-project-jenkins-tab.png',
    'guide-project-dockerfile-tab.png',
    'guide-notifications-pending.png',
    'guide-project-review-ready.png',
    'guide-project-buildlog-success.png',
    'guide-project-configmap-tab.png',
    'guide-project-scale-replicas.png',
    'guide-project-config-templates.png',
  ]) {
    assert.match(chapters.projects, new RegExp(escapeRegExp(image)));
  }
});

test('三章只使用语义化且存在的图片', async () => {
  const combined = Object.values(chapters).join('\n');

  assert.doesNotMatch(combined, /内联截图|inline-0[234]\.png/);

  const paths = [...combined.matchAll(/!\[[^\]]+\]\((\/guide-images\/[^)]+)\)/g)].map((match) => match[1]);
  assert.ok(paths.length > 0);

  await Promise.all(
    paths.map((imagePath) => access(path.join(projectRoot, 'public', imagePath.replace(/^\//, '')))),
  );
});
