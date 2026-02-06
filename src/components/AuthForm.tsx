'use client';

import { useState } from 'react';

interface AuthFormProps {
  mode: 'login' | 'signup' | 'forgot';
  onModeChange: (mode: 'login' | 'signup' | 'forgot') => void;
  onSubmit?: (formData: FormData) => void;
  isLoading?: boolean;
}

interface FormData {
  email: string;
  password: string;
  nickname: string;
  confirmPassword: string;
}

export default function AuthForm({ mode, onModeChange, onSubmit, isLoading: externalLoading }: AuthFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nickname: '',
    confirmPassword: ''
  });
  const [internalLoading, setInternalLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const loading = externalLoading ?? internalLoading;
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInternalLoading(true);
    setError('');

    try {
      // Validação de email para todos os modos
      if (!formData.email.trim()) {
        setError('E-mail é obrigatório');
        setInternalLoading(false);
        return;
      }

      if (!validateEmail(formData.email)) {
        setError('Por favor, insira um e-mail válido');
        setInternalLoading(false);
        return;
      }

      // Validações
      if (mode === 'signup') {
        if (!formData.nickname.trim()) {
          setError('Apelido é obrigatório');
          setInternalLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('As senhas não coincidem');
          setInternalLoading(false);
          return;
        }
        if (formData.password.length < 6) {
          setError('A senha deve ter pelo menos 6 caracteres');
          setInternalLoading(false);
          return;
        }
      }

      // Enviar dados para o componente pai
      if (onSubmit) {
        onSubmit(formData);
      }
    } catch (err) {
      setError('Ocorreu um erro. Tente novamente.');
    } finally {
      setInternalLoading(false);
    }
  };

  const getWelcomeMessage = () => {
    switch (mode) {
      case 'login':
        return 'Bem-vindo de volta!';
      case 'signup':
        return 'Junte-se à nossa comunidade!';
      case 'forgot':
        return 'Recupere sua senha';
      default:
        return '';
    }
  };

  const getSubtitle = () => {
    switch (mode) {
      case 'login':
        return 'Entre para continuar criando conteúdo incrível';
      case 'signup':
        return 'Crie sua conta e comece a escrever';
      case 'forgot':
        return 'Enviaremos um link para redefinir sua senha';
      default:
        return '';
    }
  };

  return (
    <div className="w-full max-w-md">
       {/* Header */}
       <div className="text-center mb-8">
         <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl shadow-lg mb-4">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
         <h2 className="text-3xl font-bold text-white mb-2">
           {getWelcomeMessage()}
         </h2>
         <p className="text-gray-300 text-lg">
           {getSubtitle()}
         </p>
      </div>

       {/* Error Message */}
       {error && (
         <div className="mb-6 p-4 bg-red-900/50 border border-red-800 rounded-lg flex items-center gap-2 text-red-300">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nickname (apenas no signup) */}
        {mode === 'signup' && (
          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-gray-300 mb-2">
              Apelido
              <span className="text-red-400 ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
               <input
                 type="text"
                 id="nickname"
                 name="nickname"
                 value={formData.nickname}
                 onChange={handleChange}
                 placeholder="Como você quer ser chamado?"
                 className="w-full pl-10 pr-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white bg-gray-800"
                 required
               />
            </div>
          </div>
        )}

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
            E-mail
            <span className="text-red-400 ml-1">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              className="w-full pl-10 pr-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white bg-gray-800"
              required
            />
          </div>
        </div>

        {/* Password */}
        {mode !== 'forgot' && (
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Senha
              <span className="text-red-400 ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="•••••"
                className="w-full pl-10 pr-12 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white bg-gray-800"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {showPassword ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  )}
                </svg>
              </button>
            </div>
            {mode === 'signup' && (
              <p className="text-xs text-gray-400 mt-1">
                Mínimo 6 caracteres
              </p>
            )}
          </div>
        )}

        {/* Confirm Password (apenas no signup) */}
        {mode === 'signup' && (
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
              Confirmar Senha
              <span className="text-red-400 ml-1">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="•••••"
                className="w-full pl-10 pr-4 py-3 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-white bg-gray-800"
                required
              />
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-base font-medium rounded-lg text-white gradient-blue hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Processando...
            </>
          ) : (
            <>
              {mode === 'login' && 'Entrar'}
              {mode === 'signup' && 'Criar Conta'}
              {mode === 'forgot' && 'Enviar Link'}
            </>
          )}
        </button>
      </form>

      {/* Footer Links */}
      <div className="mt-6 text-center space-y-2">
        {mode === 'login' && (
          <>
            <button
              type="button"
              onClick={() => onModeChange('forgot')}
               className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Esqueceu sua senha?
            </button>
            <div className="text-sm text-gray-400">
              Não tem uma conta?{' '}
              <button
                type="button"
                onClick={() => onModeChange('signup')}
                 className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
              >
                Criar conta agora
              </button>
            </div>
          </>
        )}

        {mode === 'signup' && (
          <div className="text-sm text-gray-600">
            Já tem uma conta?{' '}
            <button
              type="button"
              onClick={() => onModeChange('login')}
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              Fazer login
            </button>
          </div>
        )}

        {mode === 'forgot' && (
          <div className="text-sm text-gray-600">
            Lembrou sua senha?{' '}
            <button
              type="button"
              onClick={() => onModeChange('login')}
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
              Voltar para login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}