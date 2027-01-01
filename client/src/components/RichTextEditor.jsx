import { useEffect } from "react";

import { useEditor, EditorContent } from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";

function RichTextEditor({ content, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],

    content: content || "<p></p>",

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || "<p></p>");
    }
  }, [editor, content]);

  if (!editor) {
    return null;
  }

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-white/10 bg-white/[0.03] p-2.5 sm:p-3">
        {/* Bold */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`
            min-w-9
            rounded-lg
            px-2.5
            py-1.5
            sm:px-3
            text-sm
            font-bold
            transition-all
            ${
              editor.isActive("bold")
                ? "bg-indigo-500 text-white shadow-sm"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
            }
          `}
          aria-label="Bold"
          title="Bold"
        >
          B
        </button>

        {/* Italic */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`
            min-w-9
            rounded-lg
            px-2.5
            py-1.5
            sm:px-3
            text-sm
            italic
            transition-all
            ${
              editor.isActive("italic")
                ? "bg-indigo-500 text-white shadow-sm"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
            }
          `}
          aria-label="Italic"
          title="Italic"
        >
          I
        </button>

        {/* Bullet List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`
            rounded-lg
            px-3
            py-1.5
            text-sm
            transition-all
            ${
              editor.isActive("bulletList")
                ? "bg-indigo-500 text-white shadow-sm"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
            }
          `}
          aria-label="Bullet list"
          title="Bullet list"
        >
          • List
        </button>

        {/* Ordered List */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`
            rounded-lg
            px-3
            py-1.5
            text-sm
            transition-all
            ${
              editor.isActive("orderedList")
                ? "bg-indigo-500 text-white shadow-sm"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
            }
          `}
          aria-label="Ordered list"
          title="Ordered list"
        >
          1. List
        </button>

        {/* Undo */}
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="
            min-w-9
            rounded-lg
            px-2.5
            py-1.5
            text-sm
            text-slate-300
            bg-white/5
            border
            border-white/10
            transition-all
            hover:bg-white/10
            hover:text-white
            disabled:cursor-not-allowed
            disabled:opacity-30
          "
          aria-label="Undo"
          title="Undo"
        >
          ↶
        </button>

        {/* Redo */}
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="
            min-w-9
            rounded-lg
            px-2.5
            py-1.5
            text-sm
            text-slate-300
            bg-white/5
            border
            border-white/10
            transition-all
            hover:bg-white/10
            hover:text-white
            disabled:cursor-not-allowed
            disabled:opacity-30
          "
          aria-label="Redo"
          title="Redo"
        >
          ↷
        </button>
      </div>

      {/* Editor */}
      <div
        className="
          h-[300px]
          sm:h-[300px]
          min-w-0
          px-4
          py-4
          sm:px-5
          sm:py-5
          overflow-y-auto
          overflow-x-hidden
          wrap-break-word

          [scrollbar-width:thin]
          [scrollbar-color:rgba(129,140,248,0.45)_transparent]

          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-indigo-400/30
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb:hover]:bg-indigo-400/50

          [&_.ProseMirror]:min-h-[218px]
          sm:[&_.ProseMirror]:min-h-[268px]

          [&_.ProseMirror]:outline-none
          [&_.ProseMirror]:text-sm
          sm:[&_.ProseMirror]:text-base

          [&_.ProseMirror]:leading-7
          [&_.ProseMirror]:text-white

          [&_.ProseMirror_p]:mb-4

          [&_.ProseMirror_h1]:text-2xl
          sm:[&_.ProseMirror_h1]:text-3xl
          [&_.ProseMirror_h1]:font-bold
          [&_.ProseMirror_h1]:text-white
          [&_.ProseMirror_h1]:mb-4

          [&_.ProseMirror_h2]:text-xl
          sm:[&_.ProseMirror_h2]:text-2xl
          [&_.ProseMirror_h2]:font-bold
          [&_.ProseMirror_h2]:text-white
          [&_.ProseMirror_h2]:mb-3

          [&_.ProseMirror_strong]:text-white
          [&_.ProseMirror_strong]:font-semibold

          [&_.ProseMirror_em]:italic

          [&_.ProseMirror_ul]:list-disc
          [&_.ProseMirror_ul]:pl-5
          [&_.ProseMirror_ul]:mb-4

          [&_.ProseMirror_ol]:list-decimal
          [&_.ProseMirror_ol]:pl-5
          [&_.ProseMirror_ol]:mb-4

          [&_.ProseMirror_li]:mb-1

          [&_.ProseMirror_img]:max-w-full
          [&_.ProseMirror_img]:h-auto
          [&_.ProseMirror_img]:rounded-xl
        "
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

export default RichTextEditor;
