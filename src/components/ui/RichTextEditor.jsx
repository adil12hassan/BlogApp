import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import CharacterCount from "@tiptap/extension-character-count";
import { useEffect, useCallback, useState } from "react";
import { smartPasteToHtml } from "../../lib/smartPaste.js";

//  Toolbar button
function ToolbarBtn({ onClick, active, title, children, disabled = false }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active || undefined}
      disabled={disabled}
      className={`h-8 min-w-[2rem] px-2 rounded text-sm font-medium transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed
                ${
                  active
                    ? "bg-accent dark:bg-accent-dark text-white"
                    : "text-ink-soft dark:text-ink-dark-soft hover:bg-surface dark:hover:bg-surface-dark"
                }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return (
    <span className="w-px self-stretch bg-border dark:bg-border-dark mx-1" />
  );
}

function isSafeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

//  Main editor
export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your blog content here…",
}) {
  const [, setTick] = useState(0);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: false,
        underline: false,
        codeBlock: {
          HTMLAttributes: {
            class:
              "bg-surface-soft dark:bg-surface-dark-soft rounded-lg p-4 font-mono text-sm overflow-x-auto",
          },
        },
        blockquote: {
          HTMLAttributes: {
            class:
              "border-l-4 border-accent dark:border-accent-dark pl-4 italic text-ink-soft dark:text-ink-dark-soft",
          },
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class:
            "text-accent dark:text-accent-dark underline underline-offset-2",
          rel: "noopener noreferrer",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { loading: "lazy", decoding: "async" },
      }),
      TableKit.configure({
        table: { resizable: false },
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      CharacterCount,
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      // Treat empty doc as empty string
      onChange(html === "<p></p>" ? "" : html);
    },
    onSelectionUpdate: () => setTick((t) => t + 1),
    editorProps: {
      attributes: {
        class: "rich-text min-h-[320px] focus:outline-none",
        "aria-label": "Blog content editor",
      },
      // Smart paste: drafts copied from a chat arrive as plain text and
      // used to lose every heading, code block and table. When the
      // clipboard has no rich HTML, recognise Markdown, raw HTML code and
      // plain structured blog text and insert them formatted. Rich HTML
      // paste and ordinary sentences keep Tiptap's default behaviour.
      handlePaste: (view, event) => {
        const clipboard = event.clipboardData;
        if (!clipboard) return false;
        if (clipboard.getData("text/html").trim()) return false;
        const text = clipboard.getData("text/plain");
        if (!text) return false;
        // Pasting into a code block means the text is code: leave it raw.
        if (view.state.selection.$from.parent.type.name === "codeBlock") {
          return false;
        }
        const html = smartPasteToHtml(text);
        if (!html) return false;
        event.preventDefault();
        editor.chain().focus().insertContent(html).run();
        return true;
      },
    },
  });

  // Sync external value change (e.g. when editing an existing post, or when
  // a locally saved draft is restored). Comparing against the editor's own
  // HTML prevents cursor resets while typing.
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const incoming = value || "";
    const currentNormalized = current === "<p></p>" ? "" : current;
    if (currentNormalized !== incoming) {
      editor.commands.setContent(incoming, { emitUpdate: false });
    }
  }, [value, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL (https://…)", prev || "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!isSafeHttpUrl(url.trim())) {
      window.alert("Please enter a valid http:// or https:// link.");
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }, [editor]);

  const addImage = useCallback(() => {
    if (!editor) return;
    const url = window.prompt(
      "Image URL (https://…) — upload the image anywhere public first, then paste its link",
      "https://",
    );
    if (url === null || url.trim() === "") return;
    if (!isSafeHttpUrl(url.trim())) {
      window.alert("Please enter a valid http:// or https:// image URL.");
      return;
    }
    const alt =
      window.prompt(
        "Alt text — describe the image in a few words (helps SEO and screen readers)",
        "",
      ) || "";
    editor
      .chain()
      .focus()
      .setImage({ src: url.trim(), alt: alt.trim() })
      .run();
  }, [editor]);

  if (!editor) return null;

  const words = editor.storage.characterCount?.words?.() ?? 0;
  const characters = editor.storage.characterCount?.characters?.() ?? 0;
  const readingMinutes = Math.max(1, Math.round(words / 200));
  const inTable = editor.isActive("table");

  return (
    <div className="rounded-xl border border-border dark:border-border-dark bg-white dark:bg-surface-dark-soft focus-within:ring-2 focus-within:ring-accent/40 dark:focus-within:ring-accent-dark/40 transition-shadow">
      {/* ── Toolbar — sticky inside the editor, sits just below the navbar ── */}
      <div className="sticky top-[65px] z-10 flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-border dark:border-border-dark bg-surface-soft dark:bg-surface-dark rounded-t-xl">
        {/* Headings */}
        {[2, 3, 4].map((level) => (
          <ToolbarBtn
            key={level}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level }).run()
            }
            active={editor.isActive("heading", { level })}
            title={`Heading ${level}`}
          >
            H{level}
          </ToolbarBtn>
        ))}
        <ToolbarBtn
          onClick={() => editor.chain().focus().setParagraph().run()}
          active={editor.isActive("paragraph")}
          title="Normal paragraph"
        >
          <i className="fa-solid fa-paragraph text-xs" />
        </ToolbarBtn>

        <Divider />

        {/* Text style */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          title="Bold (Ctrl+B)"
        >
          <strong>B</strong>
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          title="Italic (Ctrl+I)"
        >
          <em>I</em>
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive("underline")}
          title="Underline (Ctrl+U)"
        >
          <span className="underline">U</span>
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive("strike")}
          title="Strikethrough"
        >
          <span className="line-through">S</span>
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleCode().run()}
          active={editor.isActive("code")}
          title="Inline code"
        >
          <code className="font-mono text-xs">`c`</code>
        </ToolbarBtn>

        <Divider />

        {/* Alignment */}
        {[
          ["left", "fa-align-left", "Align left"],
          ["center", "fa-align-center", "Align center"],
          ["right", "fa-align-right", "Align right"],
          ["justify", "fa-align-justify", "Justify"],
        ].map(([align, icon, title]) => (
          <ToolbarBtn
            key={align}
            onClick={() =>
              editor.chain().focus().setTextAlign(align).run()
            }
            active={editor.isActive({ textAlign: align })}
            title={title}
          >
            <i className={`fa-solid ${icon} text-xs`} />
          </ToolbarBtn>
        ))}

        <Divider />

        {/* Lists */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          title="Bullet list"
        >
          <i className="fa-solid fa-list-ul text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          title="Numbered list"
        >
          <i className="fa-solid fa-list-ol text-xs" />
        </ToolbarBtn>

        <Divider />

        {/* Block elements */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          title="Blockquote"
        >
          <i className="fa-solid fa-quote-left text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          active={editor.isActive("codeBlock")}
          title="Code block"
        >
          <i className="fa-solid fa-code text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().setHorizontalRule().run()
          }
          active={false}
          title="Divider line"
        >
          <i className="fa-solid fa-minus text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={setLink}
          active={editor.isActive("link")}
          title="Insert link"
        >
          <i className="fa-solid fa-link text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={addImage}
          active={editor.isActive("image")}
          title="Insert image by URL"
        >
          <i className="fa-solid fa-image text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          active={inTable}
          title="Insert table (3 × 3)"
        >
          <i className="fa-solid fa-table text-xs" />
        </ToolbarBtn>

        <Divider />

        {/* Cleanup + history */}
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
          active={false}
          title="Clear formatting"
        >
          <i className="fa-solid fa-eraser text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().undo().run()}
          active={false}
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
        >
          <i className="fa-solid fa-rotate-left text-xs" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().redo().run()}
          active={false}
          disabled={!editor.can().redo()}
          title="Redo (Ctrl+Shift+Z)"
        >
          <i className="fa-solid fa-rotate-right text-xs" />
        </ToolbarBtn>
      </div>

      {/* Table tools — only while the cursor is inside a table */}
      {inTable && (
        <div className="flex flex-wrap items-center gap-1 px-3 py-1.5 border-b border-border dark:border-border-dark bg-surface-soft/60 dark:bg-surface-dark/60 text-xs">
          <span className="font-semibold text-ink-soft dark:text-ink-dark-soft mr-1">
            Table:
          </span>
          {[
            ["Add row below", () => editor.chain().focus().addRowAfter().run()],
            ["Add column right", () => editor.chain().focus().addColumnAfter().run()],
            ["Delete row", () => editor.chain().focus().deleteRow().run()],
            ["Delete column", () => editor.chain().focus().deleteColumn().run()],
            ["Header row on/off", () => editor.chain().focus().toggleHeaderRow().run()],
            ["Delete table", () => editor.chain().focus().deleteTable().run()],
          ].map(([label, action]) => (
            <button
              key={label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={action}
              className="px-2 py-1 rounded border border-border dark:border-border-dark text-ink-soft dark:text-ink-dark-soft hover:bg-surface dark:hover:bg-surface-dark transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* ── Editor area ── */}
      <EditorContent
        editor={editor}
        className="px-5 py-4 overflow-hidden rounded-b-xl"
      />

      {/* ── Footer: live counts (CharacterCount extension) ── */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2 border-t border-border dark:border-border-dark text-xs text-ink-muted dark:text-ink-dark-muted select-none">
        <span>{words} words</span>
        <span>{characters} characters</span>
        <span>{words ? `≈ ${readingMinutes} min read` : "0 min read"}</span>
        <span className="ml-auto hidden sm:inline">
          Tip: paste a draft copied from a chat and it formats itself —
          headings, code blocks and tables included.
        </span>
      </div>
    </div>
  );
}
