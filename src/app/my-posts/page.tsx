'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';
import Header from '@/components/Header';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export default function MyPostsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      fetchUserPosts();
    }
  }, [user, authLoading, router, filter]);

  const fetchUserPosts = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('posts')
        .select('*')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });

      // Aplicar filtro
      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPosts(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar seus posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (confirm('Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.')) {
      try {
        const { error } = await supabase
          .from('posts')
          .delete()
          .eq('id', postId)
          .eq('author_id', user?.id);

        if (error) throw error;
        
        // Atualizar lista de posts
        setPosts(posts.filter(post => post.id !== postId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir post');
      }
    }
  };

  const handlePublish = async (postId: string) => {
    try {
      const { error } = await supabase
        .from('posts')
        .update({ 
          status: 'published',
          published_at: new Date().toISOString()
        })
        .eq('id', postId)
        .eq('author_id', user?.id);

      if (error) throw error;
      
      // Atualizar lista de posts
      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, status: 'published', published_at: new Date().toISOString() }
          : post
      ));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao publicar post');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'all') return true;
    return post.status === filter;
  });

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl">Carregando...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-900 rounded-lg shadow-blue-lg border border-gray-700 p-6 mb-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-white mb-2">Meus Posts</h1>
            <p className="text-gray-300">Gerencie todos os seus posts publicados e rascunhos</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Todos ({posts.length})
            </button>
            <button
              onClick={() => setFilter('published')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                filter === 'published'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Publicados ({posts.filter(p => p.status === 'published').length})
            </button>
            <button
              onClick={() => setFilter('draft')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                filter === 'draft'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Rascunhos ({posts.filter(p => p.status === 'draft').length})
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-300 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Posts List */}
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-gray-900 rounded-lg shadow-blue-lg border border-gray-700 p-8 text-center">
              <h3 className="text-lg font-medium text-white mb-2">
                {filter === 'all' 
                  ? 'Nenhum post criado ainda' 
                  : filter === 'published' 
                    ? 'Nenhum post publicado' 
                    : 'Nenhum rascunho'
                }
              </h3>
              <p className="text-gray-400 mb-4">
                {filter === 'draft' 
                  ? 'Comece escrevendo um novo rascunho!'
                  : filter === 'published'
                    ? 'Publique alguns rascunhos para começar!'
                    : 'Crie seu primeiro post para começar!'
                }
              </p>
              <Link
                href="/posts/new"
                className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
              >
                {filter === 'draft' ? 'Criar Rascunho' : 'Criar Post'}
              </Link>
            </div>
          ) : (
            filteredPosts.map((post) => (
              <div key={post.id} className="bg-gray-900 rounded-lg shadow-blue-lg border border-gray-700 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-white">
                        <Link 
                          href={`/posts/${post.slug}`}
                          className="hover:text-blue-400 transition-colors"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        post.status === 'published' 
                          ? 'bg-green-900 text-green-300 border border-green-700'
                          : 'bg-yellow-900 text-yellow-300 border border-yellow-700'
                      }`}>
                        {post.status === 'published' ? 'Publicado' : 'Rascunho'}
                      </span>
                    </div>
                    
                    {post.excerpt && (
                      <p className="text-gray-400 mb-3 line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                      <span>Criado em {formatDate(post.created_at)}</span>
                      {post.updated_at !== post.created_at && (
                        <span>Atualizado em {formatDate(post.updated_at)}</span>
                      )}
                      {post.status === 'published' && post.published_at && (
                        <span>Publicado em {formatDate(post.published_at)}</span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3">
                      <Link
                        href={`/posts/edit/${post.id}`}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
                      >
                        Editar
                      </Link>
                      
                      <Link
                        href={`/posts/${post.slug}`}
                        className="border border-gray-600 text-gray-300 px-4 py-2 rounded-md hover:bg-gray-800 transition-colors text-sm"
                      >
                        Visualizar
                      </Link>
                      
                      {post.status === 'draft' && (
                        <button
                          onClick={() => handlePublish(post.id)}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                        >
                          Publicar
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}