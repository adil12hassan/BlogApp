import { test } from "node:test";
import assert from "node:assert/strict";
import { smartPasteToHtml } from "./smartPaste.js";

test("markdown paste becomes headings, code, list, table and marks", () => {
  const html = smartPasteToHtml(
    [
      "## What is Git?",
      "",
      "Git is a **version control** system. See [the docs](https://git-scm.com) and run `git status`.",
      "",
      "```powershell",
      "git init",
      "git add .",
      "```",
      "",
      "- First point",
      "- Second point",
      "",
      "| Command | What it does |",
      "| --- | --- |",
      "| `git init` | Start tracking |",
      "| `git push` | Upload commits |",
      "",
      "---",
      "",
      "> A quote worth keeping.",
    ].join("\n"),
  );

  assert.match(html, /<h2>What is Git\?<\/h2>/);
  assert.match(html, /<strong>version control<\/strong>/);
  assert.match(html, /<a href="https:\/\/git-scm\.com">the docs<\/a>/);
  assert.match(html, /<code>git status<\/code>/);
  assert.match(html, /<pre><code>git init\ngit add \.<\/code><\/pre>/);
  assert.match(html, /<ul><li>First point<\/li><li>Second point<\/li><\/ul>/);
  assert.match(html, /<table><thead><tr><th>Command<\/th>/);
  assert.match(html, /<td><code>git push<\/code><\/td><td>Upload commits<\/td>/);
  assert.match(html, /<hr>/);
  assert.match(html, /<blockquote><p>A quote worth keeping\.<\/p><\/blockquote>/);
});

test("raw HTML code paste is parsed and sanitised", () => {
  const html = smartPasteToHtml(
    [
      '<h2 onclick="alert(1)">Hello</h2>',
      '<p style="color:red">Safe <strong>text</strong> and ' +
        '<a href="javascript:alert(1)">a bad link</a> and ' +
        '<a href="https://example.com">a good link</a>.</p>',
      "<script>alert('xss')</script>",
      '<pre><code>git status</code></pre>',
      '<img src="https://example.com/a.png" alt="A" onerror="alert(1)">',
      '<img src="data:image/png;base64,AAAA" alt="B">',
    ].join("\n"),
  );

  assert.match(html, /<h2>Hello<\/h2>/);
  assert.match(html, /<strong>text<\/strong>/);
  assert.match(html, /<a href="https:\/\/example\.com">a good link<\/a>/);
  assert.match(html, /<pre><code>git status<\/code><\/pre>/);
  assert.match(html, /<img src="https:\/\/example\.com\/a\.png" alt="A">/);
  assert.doesNotMatch(html, /script|onclick|onerror|javascript:|style=|data:image/);
});

test("plain structured blog text gets headings, code blocks and a table", () => {
  const html = smartPasteToHtml(
    [
      'If you are learning to code, sooner or later someone will tell you: "Push it to GitHub." And if you are like most beginners, you will nod, open a terminal, and quietly panic.',
      "1. What is Git?",
      "Git is a version control system. In simple words, Git remembers every version of your project.",
      "Step 1: Install Git and introduce yourself",
      "Download Git from git-scm.com and install it with the default options. Then check it works:",
      "git --version",
      'git config --global user.name "Your Name"',
      'git config --global user.email "you@example.com"',
      "You only do this once on a computer.",
      "Step 8: The .gitignore file - do not skip this",
      "Some files should never go to GitHub. A file named .gitignore tells Git to pretend those files do not exist:",
      "node_modules/",
      ".env",
      "dist/",
      "*.log",
      "Cheat sheet",
      "git init - Start tracking a folder",
      "git status - See what changed",
      'git commit -m "message" - Save a snapshot',
      "git push - Upload your commits",
      "What to do next?",
      "Do not just read this. Open your terminal right now and make three commits.",
    ].join("\n"),
  );

  assert.match(html, /<h2>1\. What is Git\?<\/h2>/);
  assert.match(html, /<h2>Step 1: Install Git and introduce yourself<\/h2>/);
  assert.match(html, /<h2>Step 8: The \.gitignore file - do not skip this<\/h2>/);
  assert.match(html, /<h2>Cheat sheet<\/h2>/);
  assert.match(html, /<h2>What to do next\?<\/h2>/);
  assert.match(
    html,
    /<pre><code>git --version\ngit config --global user\.name &quot;Your Name&quot;\ngit config --global user\.email &quot;you@example\.com&quot;<\/code><\/pre>/,
  );
  assert.match(html, /<pre><code>node_modules\/\n\.env\ndist\/\n\*\.log<\/code><\/pre>/);
  assert.match(html, /<table><thead><tr><th>Command<\/th><th>What it does<\/th><\/tr><\/thead>/);
  assert.match(html, /<td><code>git init<\/code><\/td><td>Start tracking a folder<\/td>/);
  assert.match(
    html,
    /<td><code>git commit -m &quot;message&quot;<\/code><\/td><td>Save a snapshot<\/td>/,
  );
});

test("normal short pastes are left to the default paste", () => {
  assert.equal(smartPasteToHtml("Just a normal sentence."), null);
  assert.equal(
    smartPasteToHtml("A short paragraph.\nWith a second line."),
    null,
  );
  assert.equal(smartPasteToHtml(""), null);
  assert.equal(smartPasteToHtml("   \n  "), null);
});

test("pasted text cannot inject markup", () => {
  const html = smartPasteToHtml(
    [
      "## Title <script>alert(1)</script>",
      "",
      "Text with <img src=x onerror=alert(1)> inside a paragraph.",
      "",
      "- Item with **bold <b>not a tag</b>**",
      "- Another item",
    ].join("\n"),
  );

  assert.doesNotMatch(html, /<script|<img|<b>/);
  assert.match(html, /&lt;script&gt;/);
});
