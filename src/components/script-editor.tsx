'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Underline from '@tiptap/extension-underline';
import { CustomParagraph, ScreenplayExtension } from '@/lib/extensions/screenplay-extention';
import { FormattingToolbar } from './formatting-toolbar';
import { useEffect } from 'react';

interface ScriptEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export function ScriptEditor({ content, onChange, placeholder }: ScriptEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        paragraph: false, // Disable default paragraph
        heading: false,
      }),
      CustomParagraph, // Use custom paragraph with class support
      Placeholder.configure({
        placeholder: placeholder || 'Start writing your script... (Use Ctrl+Shift+S for Scene Heading)',
      }),
      CharacterCount,
      Underline,
      ScreenplayExtension,
    ],
    content: content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'screenplay-format mx-auto focus:outline-none min-h-screen',
      },
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="w-full h-full">
      <FormattingToolbar editor={editor} />
      <EditorContent editor={editor} />
      <div className="fixed bottom-20 right-4 md:bottom-4 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full border">
        <div className="flex items-center gap-4">
          <span>{editor.storage.characterCount.characters()} characters</span>
          <span>{editor.storage.characterCount.words()} words</span>
        </div>
      </div>
    </div>
  );
}
