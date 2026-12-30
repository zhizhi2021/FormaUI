/**
 * Lightweight, zero-dependency Markdown + HTML renderer with XSS sanitization
 * for Xboard Knowledge articles, System Notices, and Plan descriptions.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:|mailto:|\/|#|clash:|shadowrocket:|sing-box:|quantumult-x:|surge:)/i.test(trimmed)) {
    return trimmed.replace(/"/g, "&quot;");
  }
  return "#";
}

export function sanitizeRichHtml(html: string): string {
  return html
    .replace(/<\s*(script|iframe|object|embed|style|form|input|button|meta|link)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|iframe|object|embed|style|form|input|button|meta|link)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*javascript:[^\s>]+/gi, '$1="#"');
}

function formatInline(line: string): string {
  // Preserve inline code spans first
  const codeSpans: string[] = [];
  let out = line.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return `@@CODE_${idx}@@`;
  });

  // Escape raw angle brackets if not already HTML
  out = out
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt: string, url: string) => {
      return `<img src="${sanitizeUrl(url)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
    })
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
      return `<a href="${sanitizeUrl(url)}" target="_blank" rel="noreferrer">${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>");

  return out.replace(/@@CODE_(\d+)@@/g, (_m, idx: string) => codeSpans[Number(idx)] ?? "");
}

/**
 * Renders either Xboard HTML content or Markdown content into safe HTML.
 * Preserves Xboard's `<div class="v2board-no-access">` gated blocks.
 */
export function renderRichContent(input: string | null | undefined): string {
  if (!input) return "";
  const raw = input.replace(/\r\n/g, "\n").trim();
  if (!raw) return "";

  // If content is primarily HTML (contains block/inline HTML tags beyond v2board-no-access), sanitize directly.
  const withoutAccessBlocks = raw.replace(/<div class="v2board-no-access">[\s\S]*?<\/div>/gi, "");
  if (/<(p|div|h[1-6]|ul|ol|li|br|strong|em|a|table|blockquote|pre)\b/i.test(withoutAccessBlocks)) {
    return sanitizeRichHtml(raw);
  }

  // Extract fenced code blocks first
  const blocks: string[] = [];
  const withCodePlaceholders = raw.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (_m, _lang: string, code: string) => {
    const idx = blocks.length;
    blocks.push(`<pre><code>${escapeHtml(code.replace(/\n$/, ""))}</code></pre>`);
    return `\n@@BLOCK_${idx}@@\n`;
  });

  // Preserve Xboard gated-access div blocks & strip raw HTML comments (e.g. <!--access start/end-->)
  const withAccessPlaceholders = withCodePlaceholders
    .replace(
      /<div class="v2board-no-access">([\s\S]*?)<\/div>/gi,
      (_m, inner: string) => {
        const idx = blocks.length;
        blocks.push(`<div class="v2board-no-access">${escapeHtml(inner.trim())}</div>`);
        return `\n@@BLOCK_${idx}@@\n`;
      }
    )
    .replace(/<!--[\s\S]*?-->/g, "");

  const lines = withAccessPlaceholders.split("\n");
  const out: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      out.push("</ol>");
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeLists();
      continue;
    }

    const blockMatch = /^@@BLOCK_(\d+)@@$/.exec(trimmed);
    if (blockMatch) {
      closeLists();
      out.push(blocks[Number(blockMatch[1])] ?? "");
      continue;
    }

    if (/^---+$|^\*\*\*+$/.test(trimmed)) {
      closeLists();
      out.push("<hr />");
      continue;
    }

    const hMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (hMatch) {
      closeLists();
      const level = hMatch[1].length;
      out.push(`<h${level}>${formatInline(escapeHtml(hMatch[2]))}</h${level}>`);
      continue;
    }

    const bqMatch = /^>\s?(.*)$/.exec(trimmed);
    if (bqMatch) {
      closeLists();
      out.push(`<blockquote>${formatInline(escapeHtml(bqMatch[1]))}</blockquote>`);
      continue;
    }

    const ulMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${formatInline(escapeHtml(ulMatch[1]))}</li>`);
      continue;
    }

    const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (olMatch) {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        out.push("<ol>");
        inOl = true;
      }
      out.push(`<li>${formatInline(escapeHtml(olMatch[1]))}</li>`);
      continue;
    }

    closeLists();
    out.push(`<p>${formatInline(escapeHtml(trimmed))}</p>`);
  }

  closeLists();
  return sanitizeRichHtml(out.join("\n"));
}
