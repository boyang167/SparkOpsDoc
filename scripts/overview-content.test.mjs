import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../content/guide/01-overview.md', import.meta.url), 'utf8');

test('平台概览沿五步认知路径组织', () => {
  for (const heading of [
    '## 1.1 认识 SparkOps Agent',
    '## 1.2 选择正确的控制台',
    '## 1.3 理解角色与权限',
    '## 1.4 检查工作区功能',
    '## 1.5 识别只读工作区',
  ]) {
    assert.match(source, new RegExp(heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('平台概览使用四张语义化真实界面截图', () => {
  const images = source.match(/!\[[^\]]+\]\([^)]+\)/g) ?? [];

  assert.equal(images.length, 4);
  assert.match(source, /guide-workbench-overview\.png/);
  assert.match(source, /guide-console-switcher\.png/);
  assert.match(source, /guide-admin-roles-current\.png/);
  assert.match(source, /guide-platform-config\.png/);
  assert.doesNotMatch(source, /内联截图/);
});

test('平台概览保留关键平台数量', () => {
  assert.match(source, /三个控制台/);
  assert.match(source, /5 个系统角色/);
  assert.match(source, /3 个组织角色/);
  assert.match(source, /7 个功能模块/);
});
