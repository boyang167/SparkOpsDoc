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
