'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AuthForm from '@/components/AuthForm';
import WelcomeMessage from '@/components/WelcomeMessage';

interface FormData {
  email: string;
  password: string;
  nickname?: string;
  confirmPassword?: string;
}

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeNickname, setWelcomeNickname] = useState('');
  const router = useRouter();

  const handleAuth = async (formData: FormData) => {
    setIsLoading(true);
    setMessage('');

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) throw error;

        // Atualizar metadata com nickname se existir
        if (formData.nickname) {
          await supabase.auth.updateUser({
            data: { display_name: formData.nickname }
          });
        }

        router.push('/');
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              display_name: formData.nickname,
              full_name: formData.nickname
            }
          }
        });

        if (error) throw error;

        // Mostrar mensagem de boas-vindas
        setWelcomeNickname(formData.nickname || '');
        setShowWelcome(true);
        setMessage('Conta criada com sucesso! Verifique seu e-mail para confirmar.');
        setMode('login');
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
          redirectTo: `${window.location.origin}/login`
        });

        if (error) throw error;

        setMessage('Link de recuperação enviado para seu e-mail!');
        setMode('login');
      }
    } catch (error: unknown) {
      setMessage(error instanceof Error ? error.message : 'Ocorreu um erro. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-blue-dark flex items-center justify-center px-4 sm:px-6 lg:px-8">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Welcome Message (após criar conta) */}
      <WelcomeMessage
        nickname={welcomeNickname}
        show={showWelcome}
        onHide={() => setShowWelcome(false)}
      />

       {/* Success Message */}
       {message && (
         <div className="fixed top-4 right-4 z-50 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fadeIn">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {message}
        </div>
      )}

      {/* Main Content */}
      <div className="relative w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/20">
          <AuthForm
            mode={mode}
            onModeChange={setMode}
            onSubmit={handleAuth}
            isLoading={isLoading}
          />
        </div>

        

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            Ao continuar, você concorda com nossos{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800">Termos de Serviço</a>{' '}
            e{' '}
            <a href="#" className="text-blue-600 hover:text-blue-800">Política de Privacidade</a>
          </p>
        </div>
      </div>
    </div>
  );
}