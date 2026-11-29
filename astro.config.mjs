import { defineConfig } from 'astro/config';

/**
 * GitHub Pages 项目页部署在 /SparkOpsDoc 子路径下，生产构建必须带 base；
 * 本地 dev 用根路径，直接访问 http://localhost:4321/ 即可，不用记前缀。
 * 站点内所有链接与静态资源都通过 import.meta.env.BASE_URL 拼装，两种模式都能正确解析。
 *
 * 注：Astro 的 defineConfig 只接受对象，不支持函数式配置，所以这里按启动命令判断。
 */
const PROD_BASE = '/SparkOpsDoc';
const isDevCommand = process.argv.includes('dev');

export default defineConfig({
  site: 'https://boyang167.github.io',
  base: isDevCommand ? '/' : PROD_BASE,
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  markdown: {
    // 正文由 src/lib/guide.ts 用 marked 渲染，这里只保留 Astro 对 .md 的兜底配置
    shikiConfig: { theme: 'github-light' },
  },
});
