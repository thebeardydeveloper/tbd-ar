'use client';
import React, { useMemo, useState } from 'react';
import { useEditor, EditorContent, BubbleMenu, FloatingMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { useI18n } from '@/i18n/translator';

export type TipTapDoc = any;

export default function PostEditor({
  value,
  onChange,
}: {
  value?: TipTapDoc;
  onChange?: (doc: TipTapDoc) => void;
}) {
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: { keepMarks: true },
        orderedList: { keepMarks: true },
        heading: { levels: [1, 2, 3, 4] },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, autolink: true, defaultProtocol: 'https://' }),
      Underline,
      Highlight,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TextStyle,
      Color,
      Placeholder.configure({ placeholder: t('editor.placeholder') || 'Write something …' }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Subscript,
      Superscript,
    ],
    content: value ?? { type: 'doc', content: [] },
    onUpdate: ({ editor }) => onChange?.(editor.getJSON()),
  });

  async function uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/uploads', { method: 'POST', body: formData });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Upload failed');
    }
    const { url } = await res.json();
    return url as string;
  }

  async function onInsertImage() {
    setError(null);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImage(file);
        editor?.chain().focus().setImage({ src: url, alt: file.name }).run();
      } catch (e: any) {
        setError(e.message);
      }
    };
    input.click();
  }

  const can = useMemo(() => ({
    bold: !!editor?.can().chain().focus().toggleBold().run(),
    italic: !!editor?.can().chain().focus().toggleItalic().run(),
  }), [editor, editor?.state]);

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        <select
          onChange={(e) => {
            const level = Number(e.target.value);
            if (level === 0) editor?.chain().focus().setParagraph().run();
            else editor?.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 }).run();
          }}
          defaultValue={0}
        >
          <option value={0}>Paragraph</option>
          <option value={1}>H1</option>
          <option value={2}>H2</option>
          <option value={3}>H3</option>
          <option value={4}>H4</option>
        </select>

        <button onClick={() => editor?.chain().focus().toggleBold().run()} disabled={!can.bold}><b>B</b></button>
        <button onClick={() => editor?.chain().focus().toggleItalic().run()} disabled={!can.italic}><i>I</i></button>
        <button onClick={() => editor?.chain().focus().toggleUnderline().run()}>U</button>
        <button onClick={() => editor?.chain().focus().toggleStrike().run()}>S</button>
        <button onClick={() => editor?.chain().focus().toggleCode().run()}>{'{}'}</button>
        <button onClick={() => editor?.chain().focus().toggleHighlight().run()}>HL</button>

        <button onClick={() => editor?.chain().focus().setTextAlign('left').run()}>Left</button>
        <button onClick={() => editor?.chain().focus().setTextAlign('center').run()}>Center</button>
        <button onClick={() => editor?.chain().focus().setTextAlign('right').run()}>Right</button>

        <input type="color" onChange={(e) => editor?.chain().focus().setColor(e.target.value).run()} title="Text color" />

        <button onClick={() => editor?.chain().focus().toggleBulletList().run()}>• List</button>
        <button onClick={() => editor?.chain().focus().toggleOrderedList().run()}>1. List</button>
        <button onClick={() => editor?.chain().focus().toggleTaskList().run()}>☑ Task</button>

        <button onClick={() => editor?.chain().focus().toggleBlockquote().run()}>❝ ❞</button>
        <button onClick={() => editor?.chain().focus().setHorizontalRule().run()}>HR</button>
        <button onClick={() => editor?.chain().focus().toggleCodeBlock().run()}>CodeBlock</button>

        <button onClick={() => {
          const url = prompt('Link URL');
          if (!url) return;
          editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        }}>Link</button>
        <button onClick={() => editor?.chain().focus().unsetLink().run()}>Unlink</button>

        <button onClick={onInsertImage}>{t('editor.image') || 'Image'}</button>

        <button onClick={() => editor?.chain().focus().undo().run()}>Undo</button>
        <button onClick={() => editor?.chain().focus().redo().run()}>Redo</button>
        <button onClick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}>Clear</button>
      </div>

      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}

      {editor && (
        <>
          <BubbleMenu editor={editor} tippyOptions={{ duration: 150 }}>
            <div style={{ display: 'flex', gap: 6, background: '#222', color: '#fff', padding: '6px 8px', borderRadius: 6 }}>
              <button onClick={() => editor.chain().focus().toggleBold().run()}><b>B</b></button>
              <button onClick={() => editor.chain().focus().toggleItalic().run()}><i>I</i></button>
              <button onClick={() => editor.chain().focus().toggleUnderline().run()}>U</button>
              <button onClick={() => editor.chain().focus().toggleStrike().run()}>S</button>
              <button onClick={() => editor.chain().focus().toggleCode().run()}>Code</button>
              <button onClick={() => editor.chain().focus().unsetAllMarks().run()}>Clear</button>
            </div>
          </BubbleMenu>

          <FloatingMenu editor={editor} tippyOptions={{ duration: 150 }}>
            <div style={{ display: 'flex', gap: 6, background: '#eee', padding: '6px 8px', borderRadius: 6 }}>
              <button onClick={() => editor.chain().focus().setParagraph().run()}>Paragraph</button>
              <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>H1</button>
              <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
              <button onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
              <button onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
              <button onClick={() => editor.chain().focus().toggleTaskList().run()}>☑ Task</button>
              <button onClick={() => editor.chain().focus().toggleCodeBlock().run()}>CodeBlock</button>
              <button onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
              <button onClick={() => editor.chain().focus().setHorizontalRule().run()}>HR</button>
              <button onClick={onInsertImage}>Image</button>
            </div>
          </FloatingMenu>
        </>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
