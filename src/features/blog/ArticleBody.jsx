import { useEffect, useMemo, useRef } from "react";
import { sanitizeContent } from "../../lib/safeContent";
import { looksLikeHtml, plainTextToHtml } from "../../lib/articleContent";

// Renders stored blog HTML beautifully — including posts written long ago.
// Old content is normalised here at render time (empty paragraphs removed,
// legacy <div>/<font> wrappers cleaned, tables made scrollable, images
// lazy-loaded, external links made safe), so already-posted blogs are fixed
// by this code alone; nobody has to re-edit them in the admin panel.
// Plain-text / light-Markdown posts are converted first, then everything
// still passes through DOMPurify before it touches the page.
function normalizeArticle(html) {
  const source = looksLikeHtml(html) ? html : plainTextToHtml(html);
  const document = new DOMParser().parseFromString(
    sanitizeContent(source),
    "text/html",
  );

  // Legacy wrappers: <font> carries no meaning, unwrap it. A <div> that
  // only holds inline content is really a paragraph.
  document.querySelectorAll("font").forEach((node) => {
    node.replaceWith(...node.childNodes);
  });
  document.querySelectorAll("div").forEach((node) => {
    const hasBlockChild = node.querySelector(
      "p, ul, ol, table, pre, blockquote, h1, h2, h3, h4, h5, h6, div, figure",
    );
    if (!hasBlockChild && node.textContent.trim()) {
      const p = document.createElement("p");
      p.innerHTML = node.innerHTML;
      node.replaceWith(p);
    }
  });

  // Drop empty paragraphs left behind by older editors.
  document.querySelectorAll("p").forEach((node) => {
    if (!node.textContent.trim() && !node.querySelector("img, br")) {
      node.remove();
    }
  });

  // Images: never overflow, load lazily, always carry alt text.
  document.querySelectorAll("img").forEach((img) => {
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
    if (!img.getAttribute("alt")) img.setAttribute("alt", "");
  });

  // Links: external links open safely in a new tab.
  document.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href") || "";
    if (/^https?:\/\//i.test(href)) {
      try {
        if (new URL(href).origin !== window.location.origin) {
          link.setAttribute("target", "_blank");
          link.setAttribute("rel", "noopener noreferrer");
        }
      } catch {
        /* leave the link as sanitised */
      }
    }
  });

  // Tables scroll sideways on small screens instead of breaking layout.
  document.querySelectorAll("table").forEach((table) => {
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  });

  // Code blocks are keyboard-scrollable.
  document.querySelectorAll("pre").forEach((pre) => {
    pre.setAttribute("tabindex", "0");
  });

  const headings = Array.from(
    document.querySelectorAll("h2, h3, h4"),
  ).map((node, i) => {
    node.id = `article-heading-${i}`;
    return {
      id: node.id,
      label: node.textContent.trim(),
      level: Number(node.tagName.slice(1)),
    };
  }).filter((heading) => heading.label);

  return { html: document.body.innerHTML, headings };
}

export default function ArticleBody({ html }) {
  const progress = useRef(),
    article = useRef();
  const content = useMemo(() => normalizeArticle(html), [html]);
  useEffect(() => {
    let frame;
    const measure = () => {
      if (!article.current || !progress.current) return;
      const rect = article.current.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(
          0,
          (window.innerHeight - rect.top) / (rect.height + window.innerHeight),
        ),
      );
      progress.current.style.transform = `scaleX(${ratio})`;
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [html]);
  return (
    <>
      <div ref={progress} className="reading-progress" aria-hidden="true" />
      {content.headings.length > 1 && (
        <nav className="article-toc" aria-label="Table of contents">
          <h2>In this article</h2>
          {content.headings.map((heading) => (
            <a
              href={"#" + heading.id}
              key={heading.id}
              className={heading.level > 2 ? "article-toc-sub" : undefined}
            >
              {heading.label}
            </a>
          ))}
        </nav>
      )}
      <div ref={article} dangerouslySetInnerHTML={{ __html: content.html }} />
    </>
  );
}
