import { getCollection, type CollectionEntry } from 'astro:content';

export type GuideEntry = CollectionEntry<'guide'>;

export type GuideChapter = {
  number: number;
  title: string;
  slug: string;
  icon: string;
  description: string;
  href: string;
  id: string;
  body: string;
};

/** 站点挂在项目页子路径下，静态资源统一补 base 前缀 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function toChapter(entry: GuideEntry): GuideChapter {
  return {
    number: entry.data.number,
    title: entry.data.title,
    slug: entry.data.slug,
    icon: entry.data.icon,
    description: entry.data.description,
    href: `${BASE}/guide/${entry.data.slug}/`,
    id: entry.id,
    body: entry.body ?? '',
  };
}

/** 按章号排序的全部章节（含 00-preface） */
export async function getGuideChapters(): Promise<GuideChapter[]> {
  const entries = await getCollection('guide');
  return entries.map(toChapter).sort((a, b) => a.number - b.number);
}

/** 正文 + 前置的 1–15 章（不含前言），用于首页卡片与导航 */
export async function getGuideOutline(): Promise<GuideChapter[]> {
  return (await getGuideChapters()).filter((chapter) => chapter.number > 0);
}

/**
 * 图片路径补 base 前缀。
 * 章节页位于 `/guide/<slug>/`，正文里的 `guide-images/x.png` 若按相对路径解析会 404。
 */
export function preprocessGuideMarkdown(markdown: string): string {
  return markdown
    .replace(/\]\((?!https?:|data:|\/\/|#)([^)\s]+\.(?:png|jpe?g|webp|gif|svg))\)/gi, (_, src) => `](${BASE}/${src.replace(/^\.?\//, '')})`)
    .replace(/\]\(#([^)\s]+)\)/g, '](#$1)');
}

/** 当前章的前后章（含前言，前言即第一章的上一页） */
export function buildChapterNav(chapters: GuideChapter[], current: GuideChapter) {
  const index = chapters.findIndex((chapter) => chapter.slug === current.slug);
  return {
    prev: index > 0 ? chapters[index - 1] : null,
    next: index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : null,
  };
}

/** 章节序号样式：1 → 01 */
export function chapterNumberLabel(number: number): string {
  return String(number).padStart(2, '0');
}

/** 章节显示名：前言不带章号 */
export function chapterDisplayName(chapter: Pick<GuideChapter, 'number' | 'title'>): string {
  return chapter.number === 0 ? '前言' : `${chapterNumberLabel(chapter.number)}. ${chapter.title}`;
}
