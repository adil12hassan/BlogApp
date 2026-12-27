// Smart paste for the blog editor.
//
// Blog drafts are usually written in a chat first, then copied into the
// editor. A plain-text copy loses every heading, code block and table, so
// the post looks flat next to older, hand-formatted posts. This module
// recognises three kinds of plain-text paste and converts them to the same
// safe HTML the editor produces itself:
//
//   1. Markdown            (## headings, ``` fences, lists, | tables |)
//   2. Raw HTML code       (<p>...</p> pasted as text, sanitised hard)
//   3. Plain blog text     ("Step 1: ...", bare `git ...` command lines,
//                           "git init - Start tracking" cheat-sheet lines)
//
// Rich clipboard HTML never reaches this module: the editor keeps
// Tiptap's default paste for that. Anything that does not look strongly
// like one of the three shapes returns null, and the editor falls back to
// its normal paste, so pasting a sentence behaves exactly as before.
//
// Everything generated here is escaped first; pasted text can never inject
// markup. Links and images are http/https only.

import { escapeHtml } from "./articleContent.js";

const HTTP_URL = /^https?:\/\/[^\s)]+$/i;

// ---------------------------------------------------------------- inline --

// Apply inline marks (**bold**, *italic*, `code`, [text](url)) to raw text.
// Code spans are lifted out first so marks inside them stay literal.
function inline(raw) {
  const codeSpans = [];
  const withoutCode = String(raw).replace(/`([^`]+)`/g, (_, code) => {
    codeSpans.push(code);
    return `\uE000${codeSpans.length - 1}\uE000`;
  });

  let html = escapeHtml(withoutCode)
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2">$1</a>',
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(
      /(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g,
      '$1<a href="$2">$2</a>',
    );

  html = html.replace(
    /\uE000(\d+)\uE000/g,
    (_, index) => `<code>${escapeHtml(codeSpans[Number(index)])}</code>`,
  );
  return html;
}

// ------------------------------------------------------------- raw HTML --

const ALLOWED_TAGS = new Map([
  ["p", "p"],
  ["h1", "h2"], // the page title is the only h1
  ["h2", "h2"],
  ["h3", "h3"],
  ["h4", "h4"],
  ["h5", "h4"],
  ["h6", "h4"],
  ["strong", "strong"],
  ["b", "strong"],
  ["em", "em"],
  ["i", "em"],
  ["u", "u"],
  ["s", "s"],
  ["strike", "s"],
  ["code", "code"],
  ["pre", "pre"],
  ["ul", "ul"],
  ["ol", "ol"],
  ["li", "li"],
  ["blockquote", "blockquote"],
  ["table", "table"],
  ["thead", "thead"],
  ["tbody", "tbody"],
  ["tfoot", "tfoot"],
  ["tr", "tr"],
  ["th", "th"],
  ["td", "td"],
  ["a", "a"],
  ["div", "p"],
  ["section", "p"],
  ["article", "p"],
]);
const VOID_TAGS = new Set(["hr", "br", "img"]);

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function attribute(tagSource, name) {
  const match = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i",
  ).exec(tagSource);
  if (!match) return "";
  return decodeEntities(match[1] ?? match[2] ?? match[3] ?? "").trim();
}

// Rebuild pasted HTML from an allowlist only: unknown tags are unwrapped,
// every attribute is dropped except a safe href/src/alt, and script-like
// elements lose their contents too. The output is balanced by construction.
function sanitizeHtmlPaste(source) {
  const withoutDangerous = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|noscript|object|embed|form|button|textarea|select|svg|math|head|title)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replace(
      /<\/?(script|style|iframe|noscript|object|embed|form|input|button|textarea|select|svg|math|link|meta|head|title|body|html)\b[^>]*>/gi,
      "",
    );

  const out = [];
  const stack = [];
  const tokenPattern = /<(\/?)([a-z][a-z0-9]*)\b([^>]*)>|([^<]+)|</gi;
  let match;
  while ((match = tokenPattern.exec(withoutDangerous)) !== null) {
    const [, closing, rawTag, attrs, text] = match;
    if (text !== undefined || rawTag === undefined) {
      out.push(escapeHtml(decodeEntities(text ?? "<")));
      continue;
    }
    const tag = rawTag.toLowerCase();

    if (VOID_TAGS.has(tag)) {
      if (closing) continue;
      if (tag === "img") {
        const src = attribute(attrs, "src");
        if (HTTP_URL.test(src)) {
          const alt = attribute(attrs, "alt");
          out.push(
            `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`,
          );
        }
      } else {
        out.push(`<${tag}>`);
      }
      continue;
    }

    const mapped = ALLOWED_TAGS.get(tag);
    if (!mapped) continue; // unwrap: keep the text, drop the tag

    if (closing) {
      const index = stack.lastIndexOf(mapped);
      if (index === -1) continue;
      while (stack.length > index) out.push(`</${stack.pop()}>`);
      continue;
    }

    // A new block closes an open paragraph/heading/list item, the same way
    // a browser would, so <p>one<p>two stays two paragraphs.
    if (["p", "h2", "h3", "h4", "li", "pre", "blockquote"].includes(mapped)) {
      const open = stack[stack.length - 1];
      if (open === mapped || (mapped !== "li" && open === "p")) {
        out.push(`</${stack.pop()}>`);
      }
    }

    if (mapped === "a") {
      const href = attribute(attrs, "href");
      out.push(
        HTTP_URL.test(href) ? `<a href="${escapeHtml(href)}">` : "<a>",
      );
    } else {
      out.push(`<${mapped}>`);
    }
    stack.push(mapped);
  }
  while (stack.length) out.push(`</${stack.pop()}>`);

  const html = out.join("").trim();
  // Only accept it if real block structure survived.
  return /<(p|h2|h3|h4|pre|ul|ol|blockquote|table)[\s>]/.test(html)
    ? html
    : null;
}

function looksLikeRawHtml(text) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("<")) return false;
  const tags = trimmed.match(
    /<\/?(p|h[1-6]|pre|ul|ol|li|blockquote|table|thead|tbody|tr|th|td|div|strong|em|code|a|hr|br|img|html|body)\b[^>]*>/gi,
  );
  // One stray tag in a sentence is not an HTML paste; a document is.
  return Boolean(tags && tags.length >= 3);
}

// -------------------------------------------------------------- markdown --

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes("-");
}

function markdownSignals(lines) {
  let score = 0;
  for (const line of lines) {
    if (/^#{1,6}\s+\S/.test(line)) score += 3;
    else if (/^```/.test(line.trim())) score += 3;
    else if (/^\s*[-*•]\s+\S/.test(line)) score += 1;
    else if (/^\s*\d+[.)]\s+\S/.test(line)) score += 1;
    else if (/^\s*>\s+\S/.test(line)) score += 1;
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) score += 2;
  }
  for (let i = 0; i + 1 < lines.length; i += 1) {
    if (lines[i].includes("|") && isTableSeparator(lines[i + 1])) score += 3;
  }
  const joined = lines.join("\n");
  if (/\*\*[^*]+\*\*/.test(joined)) score += 1;
  if (/\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(joined)) score += 1;
  if (/`[^`\n]+`/.test(joined)) score += 1;
  return score;
}

function markdownToHtml(lines) {
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence (or past the end)
      html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = Math.min(4, Math.max(2, heading[1].length));
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^([-*_])(\s*\1){2,}$/.test(trimmed)) {
      html.push("<hr>");
      i += 1;
      continue;
    }

    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const header = splitTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const head = header.map((cell) => `<th>${inline(cell)}</th>`).join("");
      const body = rows
        .map(
          (row) =>
            `<tr>${header
              .map((_, col) => `<td>${inline(row[col] ?? "")}</td>`)
              .join("")}</tr>`,
        )
        .join("");
      html.push(
        `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`,
      );
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      const quote = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const itemPattern = ordered ? /^\d+[.)]\s+/ : /^[-*•]\s+/;
      const items = [];
      while (i < lines.length && itemPattern.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(itemPattern, ""));
        i += 1;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(
        `<${tag}>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</${tag}>`,
      );
      continue;
    }

    const paragraph = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s|```|>\s?|[-*•]\s+|\d+[.)]\s+)/.test(lines[i].trim()) &&
      !(
        lines[i].includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      )
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    html.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }
  return html.join("\n");
}

// ------------------------------------------------------- plain blog text --

const COMMAND_LINE =
  /^(git|mkdir|cd|npm|npx|yarn|pnpm|node|python3?|pip3?|flutter|dart|ls|dir|echo|touch|rm|cp|mv)\s+\S/;
const FILE_LINE = /^(\.[\w-]+|[\w-]+\/|\*\.\w+|[\w-]+\.(env|log|txt|md|json|ya?ml))$/;
// "git init - Start tracking a folder", also
// 'git commit -m "message" - Save a snapshot'
const CHEAT_LINE =
  /^((?:git|npm|npx|cd|mkdir)(?:\s+(?:"[^"]*"|'[^']*'|\S+)){0,5}?)\s+-\s+(.+)$/;

function isHeadingLine(line, nextLine) {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 80) return false;
  if (/^step\s+\d+\s*[:.-]/i.test(trimmed)) return true;
  if (/^(cheat sheet|what to do next\??|common .+ mistakes.*|conclusion|introduction|summary|final thoughts)$/i.test(trimmed)) {
    return true;
  }
  // "1. What is Git?" - numbered question, followed by prose, not a list.
  if (
    /^\d+[.)]\s+\S/.test(trimmed) &&
    trimmed.endsWith("?") &&
    nextLine &&
    !/^\d+[.)]\s+/.test(nextLine.trim())
  ) {
    return true;
  }
  // A short question on its own line is a section heading in blog drafts.
  if (/^[A-Z][^.!]{2,70}\?$/.test(trimmed) && nextLine) return true;
  return false;
}

function plainSignals(lines) {
  let headings = 0;
  let commands = 0;
  let cheat = 0;
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (isHeadingLine(trimmed, lines[index + 1])) headings += 1;
    else if (CHEAT_LINE.test(trimmed)) cheat += 1;
    else if (COMMAND_LINE.test(trimmed) || FILE_LINE.test(trimmed)) {
      commands += 1;
    }
  });
  return { headings, commands, cheat };
}

function plainBlogToHtml(lines) {
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    if (isHeadingLine(trimmed, lines[i + 1])) {
      html.push(`<h2>${inline(trimmed)}</h2>`);
      i += 1;
      continue;
    }

    // Cheat-sheet lines become a real table.
    if (CHEAT_LINE.test(trimmed)) {
      const rows = [];
      while (i < lines.length && CHEAT_LINE.test(lines[i].trim())) {
        const [, command, meaning] = lines[i].trim().match(CHEAT_LINE);
        rows.push(
          `<tr><td><code>${escapeHtml(command.trim())}</code></td><td>${inline(meaning.trim())}</td></tr>`,
        );
        i += 1;
      }
      if (rows.length >= 2) {
        html.push(
          `<table><thead><tr><th>Command</th><th>What it does</th></tr></thead><tbody>${rows.join("")}</tbody></table>`,
        );
      } else {
        html.push(`<p>${inline(trimmed)}</p>`);
      }
      continue;
    }

    // Consecutive command / file lines become one code block.
    if (COMMAND_LINE.test(trimmed) || FILE_LINE.test(trimmed)) {
      const code = [];
      while (
        i < lines.length &&
        (COMMAND_LINE.test(lines[i].trim()) || FILE_LINE.test(lines[i].trim())) &&
        !CHEAT_LINE.test(lines[i].trim())
      ) {
        code.push(lines[i].trim());
        i += 1;
      }
      html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const itemPattern = ordered ? /^\d+[.)]\s+/ : /^[-*•]\s+/;
      const items = [];
      while (
        i < lines.length &&
        itemPattern.test(lines[i].trim()) &&
        !isHeadingLine(lines[i].trim(), lines[i + 1])
      ) {
        items.push(lines[i].trim().replace(itemPattern, ""));
        i += 1;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(
        `<${tag}>${items.map((item) => `<li>${inline(item)}</li>`).join("")}</${tag}>`,
      );
      continue;
    }

    const paragraph = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        isHeadingLine(next, lines[i + 1]) ||
        CHEAT_LINE.test(next) ||
        COMMAND_LINE.test(next) ||
        FILE_LINE.test(next) ||
        /^[-*•]\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next)
      ) {
        break;
      }
      paragraph.push(next);
      i += 1;
    }
    html.push(`<p>${inline(paragraph.join(" "))}</p>`);
  }
  return html.join("\n");
}

// ----------------------------------------------------------------- entry --

/**
 * Convert a plain-text paste to editor HTML, or return null when the text
 * does not look like a blog draft (the editor then pastes normally).
 */
export function smartPasteToHtml(text) {
  const source = String(text ?? "").replace(/\r\n?/g, "\n");
  const trimmed = source.trim();
  if (!trimmed) return null;

  if (looksLikeRawHtml(trimmed)) {
    return sanitizeHtmlPaste(trimmed);
  }

  const lines = source.split("\n");
  const nonEmpty = lines.filter((line) => line.trim());

  // Plain blog text first when it has no real Markdown markers: its
  // numbered lists alone would otherwise score as weak Markdown and the
  // "Step 1:" headings and bare command lines would be lost. Only large
  // pastes with real structure signals qualify, so a normal paragraph
  // paste is never reinterpreted.
  const hasMarkdownMarker = lines.some(
    (line, index) =>
      /^#{1,6}\s+\S/.test(line.trim()) ||
      line.trim().startsWith("```") ||
      (line.includes("|") &&
        index + 1 < lines.length &&
        isTableSeparator(lines[index + 1])),
  );
  if (!hasMarkdownMarker && nonEmpty.length >= 8) {
    const { headings, commands, cheat } = plainSignals(lines);
    if (
      headings >= 2 ||
      commands >= 3 ||
      cheat >= 3 ||
      (headings >= 1 && commands >= 2)
    ) {
      return plainBlogToHtml(lines);
    }
  }

  // Markdown: one strong marker (heading, fence, table) or several weak
  // ones. A single short line is left to the normal paste.
  if (nonEmpty.length >= 2 && markdownSignals(lines) >= 3) {
    return markdownToHtml(lines);
  }
  if (nonEmpty.length === 1 && /^#{1,6}\s+\S/.test(trimmed)) {
    return markdownToHtml(lines);
  }

  return null;
}
