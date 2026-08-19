import React, { useRef, useEffect } from 'react';
import { 
  Bold, Italic, List, ListOrdered, Heading1, Heading2, Code, Quote, Sparkles 
} from 'lucide-react';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Write content here...'
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, val: string | undefined = undefined) => {
    document.execCommand(command, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-xs font-semibold uppercase tracking-wider text-text-dim flex items-center justify-between">
        <span>{label}</span>
        <span className="text-[10px] uppercase tracking-widest text-text-dim font-normal flex items-center gap-1">
          <Sparkles size={11} className="text-brand-btn" /> HTML Editor
        </span>
      </label>
      
      <div className="border border-border-main rounded-xl overflow-hidden bg-bg-surface shadow-sm focus-within:border-border-hover transition-all">
        {/* Toolbar */}
        <div className="bg-bg-subtle border-b border-border-subtle p-1.5 flex flex-wrap gap-1 items-center">
          <button
            type="button"
            onClick={() => execCommand('bold')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Bold"
          >
            <Bold size={14} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('italic')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Italic"
          >
            <Italic size={14} />
          </button>
          <div className="w-px h-4 bg-border-subtle mx-1" />
          <button
            type="button"
            onClick={() => execCommand('formatBlock', '<h3>')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Heading 1"
          >
            <Heading1 size={14} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('formatBlock', '<h4>')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Heading 2"
          >
            <Heading2 size={14} />
          </button>
          <div className="w-px h-4 bg-border-subtle mx-1" />
          <button
            type="button"
            onClick={() => execCommand('insertUnorderedList')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Bullet List"
          >
            <List size={14} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('insertOrderedList')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Numbered List"
          >
            <ListOrdered size={14} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('formatBlock', '<pre>')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Code Block"
          >
            <Code size={14} />
          </button>
          <button
            type="button"
            onClick={() => execCommand('formatBlock', '<blockquote>')}
            className="p-1.5 text-text-dim hover:bg-chip-bg hover:text-text-main rounded transition"
            title="Quote"
          >
            <Quote size={14} />
          </button>
        </div>

        {/* Contenteditable Area */}
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          data-placeholder={placeholder}
          className="p-3.5 min-h-[110px] max-h-[220px] overflow-y-auto outline-none text-text-main prose prose-stone max-w-none text-sm leading-relaxed"
          style={{ minHeight: '100px' }}
        />
      </div>
    </div>
  );
};
