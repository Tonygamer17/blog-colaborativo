'use client';

import { useEffect, useState } from 'react';

interface WelcomeMessageProps {
  nickname: string;
  show: boolean;
  onHide: () => void;
}

export default function WelcomeMessage({ nickname, show, onHide }: WelcomeMessageProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      const showTimer = setTimeout(() => {
        setIsVisible(true);
      }, 0);
      const hideTimer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onHide, 300);
      }, 5000); // 5 segundos
      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [show, onHide]);

  if (!show || !nickname) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className={`bg-white rounded-xl shadow-lg p-6 max-w-sm mx-4 transform transition-all duration-300 relative ${
        isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        {/* Botão X para fechar */}
        <button
          onClick={onHide}
          className="absolute top-3 right-3 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        <div className="text-center">
          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Bem-vindo, {nickname}! 🎉
          </h2>
          
          <p className="text-gray-600 text-sm">
            Sua conta foi criada com sucesso!
          </p>
          
          <div className="flex items-center justify-center space-x-1 text-xs text-gray-500 mt-3">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Comece a escrever agora</span>
          </div>
        </div>
      </div>
    </div>
  );
}