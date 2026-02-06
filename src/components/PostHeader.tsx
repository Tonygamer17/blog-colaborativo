'use client';

import { useState, useEffect } from 'react';

interface PostStats {
  words: number;
  characters: number;
  readingTime: number;
  lastSaved?: string;
}

interface PostHeaderProps {
  title: string;
  content: string;
  onSaveDraft?: () => void;
  onToggleFocus?: () => void;
  isLoading?: boolean;
  isFocusMode?: boolean;
}

export default function PostHeader({ 
  title, 
  content, 
  onSaveDraft, 
  onToggleFocus,
  isLoading = false,
  isFocusMode = false
}: PostHeaderProps) {
  const [stats, setStats] = useState<PostStats>({
    words: 0,
    characters: 0,
    readingTime: 0
  });
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isDraftSaving, setIsDraftSaving] = useState(false);

  // Calcular estatísticas do post
  useEffect(() => {
    const text = `${title} ${content}`;
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    const characters = text.length;
    const readingTime = Math.ceil(words / 200); // Média de 200 palavras por minuto

    setStats({
      words,
      characters,
      readingTime
    });
  }, [title, content]);

  // Timer de escrita
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Auto-save draft
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if ((title || content) && !isLoading) {
        handleAutoSave();
      }
    }, 30000); // Auto-save a cada 30 segundos

    return () => clearTimeout(autoSaveTimer);
  }, [title, content, isLoading]);

  const handleAutoSave = async () => {
    setIsDraftSaving(true);
    try {
      await onSaveDraft?.();
    } finally {
      setIsDraftSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatReadingTime = (minutes: number) => {
    if (minutes < 1) return '< 1 min';
    return `${minutes} min de leitura`;
  };

  if (isFocusMode) {
    return (
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {formatTime(timeElapsed)}
            </span>
            <span>{stats.words} palavras</span>
            <span>{formatReadingTime(stats.readingTime)}</span>
          </div>
          
          <button
            onClick={onToggleFocus}
            className="text-gray-600 hover:text-gray-800 transition-colors"
            title="Sair do modo foco"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Esquerda - Informações do post */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Título do post (abreviado) */}
              <div className="max-w-xs">
                <h3 className="font-semibold text-gray-900 truncate">
                  {title || 'Novo Post'}
                </h3>
                <p className="text-xs text-gray-500">Editando...</p>
              </div>

              {/* Estatísticas */}
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="hidden sm:inline">{formatTime(timeElapsed)}</span>
                  <span className="sm:hidden">{formatTime(timeElapsed).split(':')[0]}m</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="hidden sm:inline">{stats.words} palavras</span>
                  <span className="sm:hidden">{stats.words}</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 5.92 8.996 5.155 9.76c-.786.786-1.3 1.705-1.5 2.674A28.437 28.437 0 003 14.804c0 1.045.143 2.059.415 3.024.2.969.714 1.888 1.5 2.674.764.764 1.69 1.25 2.821 1.514 1.327.11 2.669.166 4.024.166s2.697-.056 4.024-.166c1.131-.264 2.057-.75 2.821-1.514.786-.786 1.3-1.705 1.5-2.674.272-.965.415-1.979.415-3.024 0-1.045-.143-2.059-.415-3.024-.2-.969-.714-1.888-1.5-2.674-.764-.764-1.69-1.25-2.821-1.514A28.437 28.437 0 0012 8.25z" />
                  </svg>
                  <span className="hidden sm:inline">{formatReadingTime(stats.readingTime)}</span>
                  <span className="sm:hidden">{stats.readingTime}m</span>
                </div>

                {isDraftSaving && (
                  <div className="flex items-center gap-1 text-green-600">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="text-xs">Salvando...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Direita - Ações */}
            <div className="flex items-center space-x-2">
              {/* Salvar rascunho */}
              <button
                onClick={handleAutoSave}
                disabled={isLoading || isDraftSaving}
                className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V2" />
                </svg>
                {isDraftSaving ? 'Salvando...' : 'Salvar Rascunho'}
              </button>

              {/* Modo foco */}
              <button
                onClick={onToggleFocus}
                className="px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
                Foco
              </button>

              {/* Configurações */}
              <button className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}