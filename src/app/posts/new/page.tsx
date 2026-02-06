'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';
import MarkdownEditor from '@/components/MarkdownEditor';

interface FormData {
  title: string;
  excerpt: string;
  content: string;
  status: 'draft' | 'published';
}

export default function CreatePostPage() {
  const router = useRouter();
  const authUser = useAuth();
  const user = authUser.user; // Renomear para evitar conflito
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<FormData>({
    title: '',
    excerpt: '',
    content: '',
    status: 'draft'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!authUser.user) {
      setError('Você precisa estar autenticado para criar um post');
      setLoading(false);
      return;
    }

    // Verificar token do usuário
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      console.error('Erro ao obter sessão:', sessionError);
      setError(`Erro de sessão: ${sessionError.message}`);
      setLoading(false);
      return;
    }
    
    if (!session) {
      setError('Sessão não encontrada. Por favor, faça login novamente.');
      setLoading(false);
      return;
    }

    console.log('Sessão do usuário:', {
      user_id: session.user.id,
      email: session.user.email,
      token_expires_at: session.expires_at,
      access_token_length: session.access_token?.length,
      refresh_token_length: session.refresh_token?.length
    });
    
    // Verificar se o ID da sessão bate com o ID do contexto
    if (session.user.id !== authUser.user?.id) {
      console.error('⚠️ IDs diferentes! Sessão:', session.user.id, 'Contexto:', authUser.user?.id);
      setError('Inconsistência de autenticação. Por favor, faça login novamente.');
      setLoading(false);
      return;
    }
    
    console.log('Usuário autenticado (contexto):', {
      id: authUser.user?.id,
      email: authUser.user?.email,
      aud: authUser.user?.aud,
      role: authUser.user?.role
    });

    if (!formData.title.trim()) {
      setError('O título é obrigatório');
      setLoading(false);
      return;
    }

    if (!formData.content.trim()) {
      setError('O conteúdo é obrigatório');
      setLoading(false);
      return;
    }

    try {
      // Método mais simples possível - deixar o trigger cuidar do slug
      console.log('🚀 Tentando inserir post...');
      
      const postData: Record<string, string> = {
        title: formData.title,
        excerpt: formData.excerpt,
        content: formData.content,
        status: formData.status,
        author_id: authUser.user!.id // Usar ! pois já verificamos que user existe
      };
      
      // Adicionar published_at só se for published
      if (formData.status === 'published') {
        postData.published_at = new Date().toISOString();
      }
      
      console.log('📋 Dados para inserir:', postData);

      // Tentar primeiro sem .select() para ver se o erro está no select
      console.log('🧪 Tentando insert simples...');
      const { data, error } = await supabase
        .from('posts')
        .insert(postData);

      console.log('📊 Resultado insert simples:', { data, error });

      if (error) {
        console.error('❌ Erro no insert simples:', error);
        throw error;
      }

      console.log('✅ Post criado com sucesso (sem select)!');
      
      // Tentar buscar o post recém-criado
      console.log('🔍 Buscando post recém-criado...');
      const { data: newPost, error: fetchError } = await supabase
        .from('posts')
        .select('*')
        .eq('title', formData.title)
        .eq('author_id', authUser.user!.id)
        .single();
        
      if (fetchError) {
        console.warn('⚠️ Não foi possível buscar o post criado:', fetchError);
      } else {
        console.log('✅ Post encontrado:', newPost);
      }

      router.push('/');
      
    } catch (err: unknown) {
      console.error('❌ Erro completo ao criar post:', err);
      console.error('Tipo do erro:', typeof err);
      console.error('É Error?', err instanceof Error);
      
      // Analisar o objeto erro mais profundamente
      if (typeof err === 'object' && err !== null) {
        console.error('Chaves do erro:', Object.keys(err));
        for (const [key, value] of Object.entries(err)) {
          console.error(`${key}:`, value);
        }
      }
      
      // Mensagem mais detalhada
      let errorMessage = 'Erro ao criar post';
      if (err instanceof Error && err.message) {
        errorMessage = `${err.message}`;
        
        // Tentar dar mais contexto baseado no erro
        if (err.message.includes('permission')) {
          errorMessage += ' (Verifique se você está logado corretamente)';
        } else if (err.message.includes('column') || err.message.includes('field')) {
          errorMessage += ' (Problema com campos da tabela)';
        } else if (err.message.includes('constraint')) {
          errorMessage += ' (Violação de regra do banco)';
        }
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else if (typeof err === 'object' && err !== null) {
        // Tentar extrair informação de objetos desconhecidos
        const possibleError = err as Record<string, unknown>;
        if (possibleError.error && typeof possibleError.error === 'object' && (possibleError.error as Record<string, unknown>).message) {
          errorMessage = String((possibleError.error as Record<string, unknown>).message);
        } else if (possibleError.message) {
          errorMessage = String(possibleError.message);
        } else {
          errorMessage = `Erro desconhecido: ${JSON.stringify(err)}`;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-900 rounded-lg shadow-blue-lg border border-gray-700 p-6">
          <h1 className="text-3xl font-bold text-white mb-8">Criar Novo Post</h1>
          
          {error && (
            <div className="bg-red-900/50 border border-red-800 text-red-300 px-4 py-3 rounded-md mb-6">
              <strong>Erro:</strong> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                Título
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white bg-gray-800 placeholder-gray-400"
                placeholder="Digite um título atraente..."
              />
            </div>

            <div>
              <label htmlFor="excerpt" className="block text-sm font-medium text-gray-300 mb-2">
                Resumo <span className="text-gray-500 text-xs">(opcional)</span>
              </label>
              <textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white bg-gray-800 placeholder-gray-400 resize-none"
                placeholder="Um breve resumo do seu post que aparecerá nos cards..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Este texto será exibido nos cards de preview dos posts
              </p>
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-300 mb-2">
                Conteúdo
              </label>
              <MarkdownEditor
                value={formData.content}
                onChange={(value) => setFormData(prev => ({ ...prev, content: value }))}
                placeholder="Escreva o conteúdo do seu post em Markdown..."
                height={400}
              />
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white bg-gray-800"
              >
                <option value="draft">Rascunho</option>
                <option value="published">Publicado</option>
              </select>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-600 transition-colors shadow-lg hover:shadow-blue"
              >
                {loading ? 'Salvando...' : 'Criar Post'}
              </button>
              
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}