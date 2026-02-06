'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
);

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
}

export default function MarkdownEditor({ 
  value, 
  onChange, 
  placeholder = "Escreva o conteúdo em Markdown...", 
  height = 400 
}: MarkdownEditorProps) {
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  return (
    <div className="border border-gray-600 rounded-md overflow-hidden">
      <div className="flex items-center justify-between bg-gray-800 px-4 py-2 border-b border-gray-600">
        <span className="text-sm text-gray-300">Editor Markdown</span>
        <button
          type="button"
          onClick={() => setIsPreviewMode(!isPreviewMode)}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          {isPreviewMode ? 'Voltar para Edição' : 'Visualizar Preview'}
        </button>
      </div>
      
      {isPreviewMode ? (
        <div className="p-4 min-h-[400px] prose max-w-none bg-gray-900">
          {value ? (
            <div dangerouslySetInnerHTML={{ __html: value.replace(/\n/g, '<br>') }} />
          ) : (
            <p className="text-gray-500 italic">Nenhum conteúdo para preview</p>
          )}
        </div>
      ) : (
        <MDEditor
          value={value}
          onChange={(val) => onChange(val || '')}
          height={height}
          preview="edit"
          hideToolbar={false}
          visibleDragbar={false}
          textareaProps={{
            placeholder,
            className: 'font-mono text-sm bg-gray-800 text-white'
          }}
        />
      )}
    </div>
  );
}