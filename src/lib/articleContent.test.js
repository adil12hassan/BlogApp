import assert from "node:assert/strict";
import test from "node:test";
import { plainTextToHtml, looksLikeHtml } from "./articleContent.js";

test("plain paragraphs and headings convert to HTML", () => {
  const html = plainTextToHtml("# Hello\n\nFirst paragraph.\n\n## Next");
  assert.match(html, /<h2>Hello<\/h2>/);
  assert.match(html, /<p>First paragraph\.<\/p>/);
  assert.match(html, /<h2>Next<\/h2>/);
});

test("lists, quotes and code fences convert", () => {
  const html = plainTextToHtml(
    "- one\n- two\n\n> wise words\n\n```\nconst x = 1;\n```",
  );
  assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(html, /<blockquote><p>wise words<\/p><\/blockquote>/);
  assert.match(html, /<pre><code>const x = 1;<\/code><\/pre>/);
});

test("raw HTML in plain text is escaped, never executed", () => {
  const html = plainTextToHtml('<script>alert("x")</script>');
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
});

test("bold, inline code and links convert", () => {
  const html = plainTextToHtml(
    "Use **Git** and `git push`, see [GitHub](https://github.com).",
  );
  assert.match(html, /<strong>Git<\/strong>/);
  assert.match(html, /<code>git push<\/code>/);
  assert.match(html, /<a href="https:\/\/github\.com">GitHub<\/a>/);
});

test("looksLikeHtml distinguishes stored HTML from plain text", () => {
  assert.equal(looksLikeHtml("<p>hi</p>"), true);
  assert.equal(looksLikeHtml("  <h2>hi</h2>"), true);
  assert.equal(looksLikeHtml("just words"), false);
  assert.equal(looksLikeHtml(""), false);
});
