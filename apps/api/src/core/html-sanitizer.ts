import { BLOCK_DEFINITIONS } from '@asunt/contracts';
import sanitizeHtml from 'sanitize-html';

/** Única puerta de entrada de HTML al sistema, venga del panel o de la importación. */
export class HtmlSanitizer {
  private static readonly OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'strong', 'em', 'u', 's', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr', 'iframe'],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      iframe: ['src', 'title', 'allowfullscreen', 'loading'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    transformTags: {
      b: 'strong',
      i: 'em',
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs: /^https?:/i.test(attribs.href ?? '') ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } as sanitizeHtml.Attributes : { href: attribs.href ?? '#' },
      }),
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, alt: attribs.alt ?? '', loading: 'lazy' } }),
      iframe: (tagName, attribs) => ({ tagName, attribs: { ...attribs, title: attribs.title || 'Video', loading: 'lazy' } }),
    },
    exclusiveFilter: (frame) =>
      (frame.tag === 'iframe' && !frame.attribs.src) ||
      (['p', 'h2', 'h3', 'h4', 'strong', 'em', 'li', 'a', 'figure'].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren.length),
  };

  static clean(html: string): string {
    return sanitizeHtml(html, HtmlSanitizer.OPTIONS).trim();
  }

  static toText(html: string): string {
    return sanitizeHtml(html.replace(/<\/(p|li|h\d|div)>/gi, ' '), { allowedTags: [], allowedAttributes: {} })
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim();
  }

  static cleanBlocks(blocks: Record<string, unknown>[]): Record<string, unknown>[] {
    return blocks.map((block) => {
      const fields = BLOCK_DEFINITIONS.find((d) => d.type === block.type)?.fields ?? [];
      const clean: Record<string, unknown> = { type: block.type };
      for (const field of fields) {
        const value = block[field.name];
        if (value === undefined || value === null || value === '') continue;
        clean[field.name] = field.type === 'html' ? HtmlSanitizer.clean(String(value)) : value;
      }
      return clean;
    });
  }
}
