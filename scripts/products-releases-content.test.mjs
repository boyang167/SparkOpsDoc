import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const guide = await readFile(new URL('../content/guide/06-products-releases.md', import.meta.url), 'utf8');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('第六章覆盖产品交付的完整任务路径', () => {
  for (const section of [
    '## 阅读路径与功能地图',
    '## 6.1 产品',
    '## 6.2 迭代与工作项',
    '## 6.3 工作流',
    '## 6.4 发布计划',
    '## 6.5 兼容页面说明',
    '## 6.6 常见问题',
  ]) {
    assert.match(guide, new RegExp(escapeRegExp(section)));
  }

  for (const concept of [
    '角色阅读路径',
    '完成标志',
    '七个 Tab',
    '绑定项目',
    '环境',
    '版本管理',
    '工作项',
    '看板',
    'WIP',
    '流程模板',
    '触发器',
    '通知',
    '发布窗口',
    '审批',
    '版本历史',
  ]) {
    assert.match(guide, new RegExp(escapeRegExp(concept)));
  }
});

test('截图紧邻说明且所有图片存在', async () => {
  assert.doesNotMatch(guide, /!\[[^\]]+\]\([^)]+\)\s*\n\s*!\[/);

  const imagePaths = [...guide.matchAll(/!\[[^\]]+\]\((\/guide-images\/[^)]+)\)/g)].map(
    (match) => match[1],
  );
  assert.ok(imagePaths.length >= 33);
  assert.equal(new Set(imagePaths).size, imagePaths.length);

  await Promise.all(
    imagePaths.map((imagePath) => access(path.join(projectRoot, 'public', imagePath.replace(/^\//, '')))),
  );
});

test('操作说明包含入口、权限、状态和故障处理', () => {
  assert.match(guide, /入口/);
  assert.match(guide, /权限/);
  assert.match(guide, /状态流转/);
  assert.match(guide, /下一步/);
  assert.match(guide, /\| 症状 \| 常见原因 \| 处理 \|/);
});
