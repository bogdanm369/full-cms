import { useEffect } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';

interface Props {
  value: string;
  onChange: (html: string) => void;
}

function ToolbarButton({
  editor, action, active, label, title,
}: {
  editor: Editor;
  action: () => void;
  active?: boolean;
  label: string;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      className={active ? 'rte-btn active' : 'rte-btn'}
      onMouseDown={(e) => e.preventDefault()}
      onClick={action}
      disabled={!editor.isEditable}
    >
      {label}
    </button>
  );
}

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, autolink: true }),
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => {
      onChange(e.isEmpty ? '' : e.getHTML());
    },
  });

  // Sync external value changes (e.g. async load on the edit page)
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if ((value || '') !== current) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  if (!editor) return null;

  function setLink() {
    if (!editor) return;
    const previous = (editor.getAttributes('link').href as string | undefined) ?? '';
    const url = window.prompt('Link URL (empty to remove):', previous);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  }

  return (
    <div className="rte">
      <div className="rte-toolbar">
        <ToolbarButton editor={editor} label="B" title="Bold"
          active={editor.isActive('bold')}
          action={() => editor.chain().focus().toggleBold().run()} />
        <ToolbarButton editor={editor} label="I" title="Italic"
          active={editor.isActive('italic')}
          action={() => editor.chain().focus().toggleItalic().run()} />
        <ToolbarButton editor={editor} label="S" title="Strikethrough"
          active={editor.isActive('strike')}
          action={() => editor.chain().focus().toggleStrike().run()} />
        <span className="rte-sep" />
        <ToolbarButton editor={editor} label="H2" title="Heading 2"
          active={editor.isActive('heading', { level: 2 })}
          action={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <ToolbarButton editor={editor} label="H3" title="Heading 3"
          active={editor.isActive('heading', { level: 3 })}
          action={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <ToolbarButton editor={editor} label="¶" title="Paragraph"
          active={editor.isActive('paragraph')}
          action={() => editor.chain().focus().setParagraph().run()} />
        <span className="rte-sep" />
        <ToolbarButton editor={editor} label="• List" title="Bullet list"
          active={editor.isActive('bulletList')}
          action={() => editor.chain().focus().toggleBulletList().run()} />
        <ToolbarButton editor={editor} label="1. List" title="Numbered list"
          active={editor.isActive('orderedList')}
          action={() => editor.chain().focus().toggleOrderedList().run()} />
        <ToolbarButton editor={editor} label="❝" title="Blockquote"
          active={editor.isActive('blockquote')}
          action={() => editor.chain().focus().toggleBlockquote().run()} />
        <ToolbarButton editor={editor} label="</>" title="Code block"
          active={editor.isActive('codeBlock')}
          action={() => editor.chain().focus().toggleCodeBlock().run()} />
        <span className="rte-sep" />
        <ToolbarButton editor={editor} label="Link" title="Add/edit link"
          active={editor.isActive('link')}
          action={setLink} />
        <ToolbarButton editor={editor} label="―" title="Horizontal rule"
          action={() => editor.chain().focus().setHorizontalRule().run()} />
        <span className="rte-sep" />
        <ToolbarButton editor={editor} label="↶" title="Undo"
          action={() => editor.chain().focus().undo().run()} />
        <ToolbarButton editor={editor} label="↷" title="Redo"
          action={() => editor.chain().focus().redo().run()} />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
