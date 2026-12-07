import { useEffect, useMemo, useRef } from "react";
import { sanitizeContent } from "../../lib/safeContent";
export default function ArticleBody({ html }) {
  const progress = useRef(),
    article = useRef();
  const content = useMemo(() => {
    const document = new DOMParser().parseFromString(
      sanitizeContent(html),
      "text/html",
    );
    const headings = Array.from(document.querySelectorAll("h2, h3")).map(
      (node, i) => {
        node.id = `article-heading-${i}`;
        return { id: node.id, label: node.textContent };
      },
    );
    return { html: document.body.innerHTML, headings };
  }, [html]);
  useEffect(() => {
    let frame;
    const measure = () => {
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
            <a href={"#" + heading.id} key={heading.id}>
              {heading.label}
            </a>
          ))}
        </nav>
      )}
      <div ref={article} dangerouslySetInnerHTML={{ __html: content.html }} />
    </>
  );
}
