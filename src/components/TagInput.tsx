'use client';

import { useState, useRef, useEffect } from 'react';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  suggestions?: string[];
}

export default function TagInput({ 
  tags, 
  onChange, 
  placeholder = "Adicionar tags...", 
  maxTags = 10,
  suggestions = [
    'tecnologia', 'javascript', 'react', 'nextjs', 'nodejs', 'typescript',
    'web development', 'frontend', 'backend', 'fullstack', 'devops', 'database',
    'design', 'ui/ux', 'tutorial', 'guia', 'dicas', 'notícias', 'análise'
  ]
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filtrar sugestões baseado no input
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue.trim()) {
        const filtered = suggestions
          .filter(tag =>
            tag.toLowerCase().includes(inputValue.toLowerCase()) &&
            !tags.includes(tag)
          )
          .slice(0, 8);
        setFilteredSuggestions(filtered);
        setShowSuggestions(filtered.length > 0);
      } else {
        setShowSuggestions(false);
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [inputValue, tags, suggestions]);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = (tag?: string) => {
    const newTag = (tag || inputValue.trim()).toLowerCase();
    
    if (newTag && !tags.includes(newTag) && tags.length < maxTags) {
      const newTags = [...tags, newTag];
      onChange(newTags);
      setInputValue('');
      setShowSuggestions(false);
    }
  };

  const removeTag = (index: number) => {
    const newTags = tags.filter((_, i) => i !== index);
    onChange(newTags);
  };

  const handleSuggestionClick = (suggestion: string) => {
    addTag(suggestion);
  };

  const getTagColor = (index: number) => {
    const colors = [
      'bg-blue-100 text-blue-800 border-blue-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-purple-100 text-purple-800 border-purple-200',
      'bg-yellow-100 text-yellow-800 border-yellow-200',
      'bg-pink-100 text-pink-800 border-pink-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
      'bg-red-100 text-red-800 border-red-200',
      'bg-gray-100 text-gray-800 border-gray-200'
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Tags
        <span className="text-gray-400 text-xs ml-1">(máx. {maxTags})</span>
      </label>
      
      {/* Tags existentes */}
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag, index) => (
          <span
            key={index}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getTagColor(index)} transition-all hover:scale-105`}
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="ml-1 hover:opacity-70 transition-opacity"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
      </div>

      {/* Input de novas tags */}
      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onFocus={() => setShowSuggestions(true)}
            placeholder={tags.length >= maxTags ? `Máximo de ${maxTags} tags atingido` : placeholder}
            disabled={tags.length >= maxTags}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
          
          {inputValue && (
            <div className="absolute right-3 top-2.5 text-gray-400 text-sm">
              Pressione Enter ou , para adicionar
            </div>
          )}
        </div>

        {/* Dropdown de sugestões */}
        {showSuggestions && (
          <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {filteredSuggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors flex items-center justify-between group"
              >
                <span className="text-gray-700">#{suggestion}</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Informações adicionais */}
      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
        <span>
          {tags.length > 0 ? `${tags.length} tag${tags.length > 1 ? 's' : ''} adicionada${tags.length > 1 ? 's' : ''}` : 'Nenhuma tag adicionada'}
        </span>
        <span>
          {maxTags - tags.length} disponível{maxTags - tags.length !== 1 ? 'is' : ''}
        </span>
      </div>
    </div>
  );
}