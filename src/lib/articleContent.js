// Helpers that make already-posted blog content render well without anyone
// having to re-edit old posts in the admin panel.
//
// Older posts were sometimes saved as plain text (or light Markdown) instead
// of HTML. plainTextToHtml converts that text to safe HTML: everything is
// escaped first, then a small, predictable set of Markdown-style marks is
// applied. The result still goes through DOMPurify before rendering.

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function inlineMarks(escaped) {
  return escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2">$1</a>',
    )
    .replace(
      /(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g,
      '$1<a href="$2">$2</a>',
    );
}

export function plainTextToHtml(text) {
  const source = String(text ?? "").replace(/\r\n?/g, "\n").trim();
  if (!source) return "";

  const blocks = source.split(/\n{2,}/);
  const html = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((line) => line.trimEnd());
    const first = lines[0].trim();

    // Fenced code block: ``` ... ```
    if (first.startsWith("```")) {
      const code = lines.slice(1).join("\n").replace(/```\s*$/, "");
      html.push(`<pre><code>${escapeHtml(code.trim())}</code></pre>`);
      continue;
    }

    // Divider
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(first)) {
      html.push("<hr>");
      continue;
    }

    // Headings: # becomes h2 (the page title is the only h1), capped at h4
    const heading = first.match(/^(#{1,6})\s+(.+)$/);
    if (heading && lines.length === 1) {
      const level = Math.min(4, Math.max(2, heading[1].length));
      html.push(
        `<h${level}>${inlineMarks(escapeHtml(heading[2].trim()))}</h${level}>`,
      );
      continue;
    }

    // Bullet list
    if (lines.every((line) => /^\s*[-*•]\s+/.test(line))) {
      const items = lines
        .map(
          (line) =>
            `<li>${inlineMarks(escapeHtml(line.replace(/^\s*[-*•]\s+/, "").trim()))}</li>`,
        )
        .join("");
      html.push(`<ul>${items}</ul>`);
      continue;
    }

    // Numbered list
    if (lines.every((line) => /^\s*\d+[.)]\s+/.test(line))) {
      const items = lines
        .map(
          (line) =>
            `<li>${inlineMarks(escapeHtml(line.replace(/^\s*\d+[.)]\s+/, "").trim()))}</li>`,
        )
        .join("");
      html.push(`<ol>${items}</ol>`);
      continue;
    }

    // Blockquote
    if (lines.every((line) => line.trim().startsWith(">"))) {
      const quote = lines
        .map((line) => line.trim().replace(/^>\s?/, ""))
        .join(" ");
      html.push(
        `<blockquote><p>${inlineMarks(escapeHtml(quote))}</p></blockquote>`,
      );
      continue;
    }

    // Normal paragraph; single line breaks stay visible.
    const paragraph = lines
      .map((line) => inlineMarks(escapeHtml(line.trim())))
      .join("<br>");
    html.push(`<p>${paragraph}</p>`);
  }

  return html.join("\n");
}

export function looksLikeHtml(content) {
  return typeof content === "string" && content.trim().startsWith("<");
}
