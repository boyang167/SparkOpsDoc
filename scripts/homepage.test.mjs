import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');

test('首页使用企业技术文档视觉结构', () => {
  assert.match(html, /data-home="premium"/);
  assert.match(html, /data-capability-band/);
  assert.match(html, /data-platform-map/);
});

test('首页按四条阅读路径组织全部十六章', () => {
  for (const title of ['快速入门', '研发与交付', '运行与治理', '管理与参考']) {
    assert.match(html, new RegExp(title));
  }

  assert.equal((html.match(/data-chapter-card/g) ?? []).length, 16);
});

test('首页突出 Kubernetes 插件章节', () => {
  assert.match(html, /data-featured-chapter="08"/);
  assert.match(html, /19 个功能入口/);
});
