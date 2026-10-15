import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, useCallback } from 'react'

// ── Toolbar button ──────────────────────────────────────────────────────────
function ToolbarBtn({ onClick, active, title, children }) {
    return (
        <button
            type="button"
            onMouseDown={(e) => { e.preventDefault(); onClick() }}
            title={title}
            className={`h-8 min-w-[2rem] px-2 rounded text-sm font-medium transition-colors flex items-center justify-center
                ${active
                    ? 'bg-accent dark:bg-accent-dark text-white'
                    : 'text-ink-soft dark:text-ink-dark-soft hover:bg-surface dark:hover:bg-surface-dark'
                }`}
        >
            {children}
        </button>
    )
}

function Divider() {
    return <span className="w-px self-stretch bg-border dark:bg-border-dark mx-1" />
}

// ── Main editor ─────────────────────────────────────────────────────────────
export default function RichTextEditor({ value, onChange, placeholder = 'Write your blog content here…' }) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                codeBlock: { HTMLAttributes: { class: 'bg-surface-soft dark:bg-surface-dark-soft rounded-lg p-4 font-mono text-sm overflow-x-auto' } },
                blockquote: { HTMLAttributes: { class: 'border-l-4 border-accent dark:border-accent-dark pl-4 italic text-ink-soft dark:text-ink-dark-soft' } },
            }),
            Underline,
            Link.configure({
                openOnClick: false,
                HTMLAttributes: { class: 'text-accent dark:text-accent-dark underline underline-offset-2' },
            }),
            Placeholder.configure({ placeholder }),
        ],
        content: value || '',
        onUpdate: ({ editor }) => {
            const html = editor.getHTML()
            // Treat empty doc as empty string
            onChange(html === '<p></p>' ? '' : html)
        },
        editorProps: {
            attributes: {
                class: 'rich-text min-h-[260px] focus:outline-none',
            },
        },
    })

    // Sync external value change (e.g. when editing an existing post)
    useEffect(() => {
        if (!editor) return
        const current = editor.getHTML()
        const incoming = value || ''
        if (current !== incoming && incoming !== '') {
            editor.commands.setContent(incoming, false)
        }
    }, [value, editor])

    const setLink = useCallback(() => {
        if (!editor) return
        const prev = editor.getAttributes('link').href
        const url = window.prompt('Enter URL', prev || 'https://')
        if (url === null) return
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
            return
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }, [editor])

    if (!editor) return null

    return (
        <div className="rounded-xl border border-border dark:border-border-dark overflow-hidden bg-white dark:bg-surface-dark-soft focus-within:ring-2 focus-within:ring-accent/40 dark:focus-within:ring-accent-dark/40 transition-shadow">
            {/* ── Toolbar ── */}
            <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-border dark:border-border-dark bg-surface-soft dark:bg-surface-dark">
                {/* Headings */}
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    active={editor.isActive('heading', { level: 2 })}
                    title="Heading 2"
                >
                    H2
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    active={editor.isActive('heading', { level: 3 })}
                    title="Heading 3"
                >
                    H3
                </ToolbarBtn>

                <Divider />

                {/* Text style */}
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive('bold')}
                    title="Bold (Ctrl+B)"
                >
                    <strong>B</strong>
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive('italic')}
                    title="Italic (Ctrl+I)"
                >
                    <em>I</em>
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    active={editor.isActive('underline')}
                    title="Underline (Ctrl+U)"
                >
                    <span className="underline">U</span>
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleCode().run()}
                    active={editor.isActive('code')}
                    title="Inline code"
                >
                    <code className="font-mono text-xs">`c`</code>
                </ToolbarBtn>

                <Divider />

                {/* Lists */}
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    active={editor.isActive('bulletList')}
                    title="Bullet list"
                >
                    <i className="fa-solid fa-list-ul text-xs" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    active={editor.isActive('orderedList')}
                    title="Numbered list"
                >
                    <i className="fa-solid fa-list-ol text-xs" />
                </ToolbarBtn>

                <Divider />

                {/* Block elements */}
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    active={editor.isActive('blockquote')}
                    title="Blockquote"
                >
                    <i className="fa-solid fa-quote-left text-xs" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    active={editor.isActive('codeBlock')}
                    title="Code block"
                >
                    <i className="fa-solid fa-code text-xs" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={setLink}
                    active={editor.isActive('link')}
                    title="Insert link"
                >
                    <i className="fa-solid fa-link text-xs" />
                </ToolbarBtn>

                <Divider />

                {/* History */}
                <ToolbarBtn
                    onClick={() => editor.chain().focus().undo().run()}
                    active={false}
                    title="Undo (Ctrl+Z)"
                >
                    <i className="fa-solid fa-rotate-left text-xs" />
                </ToolbarBtn>
                <ToolbarBtn
                    onClick={() => editor.chain().focus().redo().run()}
                    active={false}
                    title="Redo (Ctrl+Shift+Z)"
                >
                    <i className="fa-solid fa-rotate-right text-xs" />
                </ToolbarBtn>

                <Divider />

                {/* Word count */}
                <span className="ml-auto text-xs text-ink-muted dark:text-ink-dark-muted pr-1 select-none">
                    {editor.storage.characterCount?.words?.() ?? 0} words
                </span>
            </div>

            {/* ── Editor area ── */}
            <EditorContent editor={editor} className="px-5 py-4" />
        </div>
    )
}
