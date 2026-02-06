'use client';

import { useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showClearButton?: boolean;
}

export default function SearchBar({ 
  value, 
  onChange, 
  placeholder = "🔍 Buscar posts incríveis...",
  showClearButton = true 
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChange('');
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        {/* Search Icon - Larger and more prominent */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-400">
          <svg 
            className="w-6 h-6" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2.5} 
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
            />
          </svg>
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={`
            w-full px-14 py-4 
            text-white placeholder-gray-400
            bg-gray-800 border-2 rounded-2xl
            transition-all duration-300
            shadow-lg hover:shadow-blue
            ${isFocused 
              ? 'border-blue-600 shadow-blue ring-4 ring-blue-900/50' 
              : 'border-gray-700 hover:border-gray-600'
            }
          `}
        />

        {/* Clear Button */}
        {showClearButton && value && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 
                     text-gray-400 hover:text-white transition-colors
                     p-1 rounded-full hover:bg-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Animated border effect when focused */}
        {isFocused && (
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl blur-xl opacity-30"></div>
        )}
      </div>

      {/* Search hint text */}
      {value && (
        <div className="mt-2 text-center text-sm text-gray-400">
          Buscando por <span className="font-semibold text-blue-400">&ldquo;{value}&rdquo;</span>
        </div>
      )}
    </div>
  );
}