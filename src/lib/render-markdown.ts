import { marked } from 'marked';
import { annotateHtmlHeadings, type TocItem } from './markdown-toc';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

/** mermaid 代码块 → 可被 Mermaid.js 识别的节点 */
function transformMermaidInHtml(html: string): string {
  return html.replace(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/gi,
    (_, raw) => {
      const source = decodeHtmlEntities(raw).trim();
      return `<div class="mermaid-wrap"><pre class="mermaid">${escapeHtml(source)}</pre></div>`;
    },
  );
}

/** 表格 / 图片外包一层可横向滚动的容器，窄屏不撑破排版 */
function wrapWideBlocks(html: string): string {
  return html
    .replace(/<table>[\s\S]*?<\/table>/gi, (table) => `<div class="table-wrap">${table}</div>`)
    .replace(/<p>\s*(<img[\s\S]*?>)\s*<\/p>/gi, (_, img) => `<figure class="figure">${img}</figure>`);
}

/**
 * GFM 自动链接会把紧跟 URL 的全角标点吃进链接里，例如
 * `<a href="http://127.0.0.1:3000）">http://127.0.0.1:3000）</a>`。
 * 这里把尾部的全角标点移出链接，恢复成「链接 + 标点」。
 */
const TRAILING_PUNCT = '）】」，。；：、！？》”’';

function trimAutolinkPunctuation(html: string): string {
  return html.replace(/<a href="([^"]*)">([^<]*)<\/a>/g, (whole, href: string, text: string) => {
    // GFM 会把尾部全角标点一起百分号编码进 href，先解码再比较是否「纯自动链接」
    let decoded: string;
    try {
      decoded = decodeURIComponent(href);
    } catch {
      return whole;
    }
    if (text.trim() !== decoded) return whole;

    let trimmed = decoded;
    let trailing = '';
    while (trimmed.length > 0 && TRAILING_PUNCT.includes(trimmed[trimmed.length - 1])) {
      trailing = trimmed[trimmed.length - 1] + trailing;
      trimmed = trimmed.slice(0, -1);
    }
    if (!trailing) return whole;
    return `<a href="${trimmed}">${trimmed}</a>${trailing}`;
  });
}

export type RenderedDocument = { html: string; toc: TocItem[] };

export function renderMarkdown(
  markdown: string,
  preprocess?: (md: string) => string,
): RenderedDocument {
  const body = preprocess ? preprocess(markdown) : markdown;
  const html = marked.parse(body, { async: false, gfm: true, breaks: false }) as string;
  const cleaned = trimAutolinkPunctuation(transformMermaidInHtml(html));
  return annotateHtmlHeadings(wrapWideBlocks(cleaned));
}
