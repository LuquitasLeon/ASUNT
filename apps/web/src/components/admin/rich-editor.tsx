'use client';

import Image from '@tiptap/extension-image';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useState } from 'react';
import { cx } from '@/lib/format';
import { MediaDialog } from './media-library';

/** Editor visual de texto. La API vuelve a limpiar el HTML al guardar. */
export function RichEditor({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const [picking, setPicking] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false }, code: false, codeBlock: false }), Image],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { class: 'rich min-h-48 max-w-none p-4 outline-none', role: 'textbox', 'aria-multiline': 'true', 'aria-label': label } },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? '' : current.getHTML()),
  });
  const active = useEditorState({ editor, selector: ({ editor: e }) => ({ bold: e?.isActive('bold'), italic: e?.isActive('italic'), h2: e?.isActive('heading', { level: 2 }), h3: e?.isActive('heading', { level: 3 }), ul: e?.isActive('bulletList'), ol: e?.isActive('orderedList'), quote: e?.isActive('blockquote'), link: e?.isActive('link') }) });
  if (!editor) return null;
  const setLink = () => {
    const href = prompt('Pegá el enlace (vacío para quitarlo)', editor.getAttributes('link').href ?? 'https://');
    if (href === null) return;
    if (!href || href === 'https://') editor.chain().focus().extendMarkRange('link').unsetLink().run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
  };
  const tools: [string, boolean | undefined, () => void][] = [
    ['Título', active?.h2, () => editor.chain().focus().toggleHeading({ level: 2 }).run()], ['Subtítulo', active?.h3, () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ['Negrita', active?.bold, () => editor.chain().focus().toggleBold().run()], ['Cursiva', active?.italic, () => editor.chain().focus().toggleItalic().run()],
    ['Lista', active?.ul, () => editor.chain().focus().toggleBulletList().run()], ['Numerada', active?.ol, () => editor.chain().focus().toggleOrderedList().run()],
    ['Cita', active?.quote, () => editor.chain().focus().toggleBlockquote().run()], ['Enlace', active?.link, setLink], ['Imagen', false, () => setPicking(true)],
  ];
  return (
    <div className="rounded-[3px] border-2 border-[#8aa3b0] bg-white focus-within:border-tinta">
      <div role="toolbar" aria-label="Formato" className="flex flex-wrap gap-1 border-b-2 border-linea p-2">{tools.map(([name, on, run]) => <button key={name} type="button" aria-pressed={!!on} onClick={run} className={cx('min-h-9 rounded-[3px] px-3 font-semibold', on ? 'bg-azul text-white' : 'hover:bg-niebla')}>{name}</button>)}</div>
      <EditorContent editor={editor} />
      {picking && <MediaDialog imagesOnly onClose={() => setPicking(false)} onPick={(media) => { editor.chain().focus().setImage({ src: media.url, alt: prompt('Describí la imagen para quienes no pueden verla') ?? '' }).run(); setPicking(false); }} />}
    </div>
  );
}
