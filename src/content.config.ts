import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * 章节内容由 `scripts/prepare-guide.mjs` 从 content/source/user_guide.md 拆分生成，
 * 这里只声明结构与校验，页面读取时再统一渲染。
 */
const guide = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/guide' }),
  schema: z.object({
    number: z.number(),
    title: z.string(),
    slug: z.string(),
    icon: z.string().default('•'),
    description: z.string().default(''),
  }),
});

export const collections = { guide };
