'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import FeaturedPostCard from '@/components/FeaturedPostCard';
import PostCard from '@/components/PostCard';

// Usando o tipo compartilhado
import type { Post } from '@/lib/types';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredPosts(posts);
    } else {
      const filtered = posts.filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPosts(filtered);
    }
  }, [searchTerm, posts]);

  const fetchPosts = async () => {
    try {
      console.log('🔄 Buscando posts...');
      
      // Query simplificada sem joins para testar
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      console.log('📊 Resposta do Supabase:', { data, error, count: data?.length });

      if (error) {
        console.error('❌ Erro do Supabase:', error);
        setError(`Erro: ${error.message}`);
        setPosts([]);
        setFilteredPosts([]);
        return;
      }
      
      console.log('✅ Posts encontrados:', data?.length || 0);
      
      if (!data || data.length === 0) {
        console.log('⚠️ Nenhum post encontrado no banco');
        setPosts([]);
        setFilteredPosts([]);
        return;
      }
      
      setPosts(data);
      setFilteredPosts(data);
    } catch (err: unknown) {
      console.error('❌ Erro ao carregar posts:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar posts');
      setPosts([]);
      setFilteredPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-blue-dark">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-400 mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold mb-2">Carregando conteúdo incrível...</h2>
          <p className="text-blue-100">Preparando os melhores posts para você</p>
        </div>
      </div>
    );
  }

  // Separate featured post (most recent) and other posts
  const featuredPost = filteredPosts.length > 0 ? filteredPosts[0] : null;
  const otherPosts = filteredPosts.length > 1 ? filteredPosts.slice(1) : [];

  return (
    <div className="min-h-screen bg-black">
      <Header showNewPostButton={false} />
      
      {/* Hero Section with Dark Blue Gradient */}
      <section className="gradient-blue-dark text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-600 via-transparent to-transparent"></div>
          <div className="absolute top-20 right-10 w-64 h-64 bg-blue-500 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Descubra
              <span className="text-gradient-blue block">Conhecimento Extraordinário</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-blue-100 max-w-4xl mx-auto mb-12 leading-relaxed">
              Explore uma coleção vibrante de artigos, ideias e histórias compartilhadas por nossa comunidade apaixonada por conhecimento
            </p>
            
            {/* Main Search Bar */}
            <div className="mb-10">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="🔍 Buscar posts incríveis, artigos e conhecimento..."
              />
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <>
                  <Link
                    href="/posts/new"
                    className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-all transform hover:scale-105 shadow-2xl border-2 border-blue-500"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Criar Novo Post
                  </Link>
                  <a
                    href="#explore"
                    className="inline-flex items-center justify-center px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-2xl hover:bg-white hover:text-blue-600 transition-all transform hover:scale-105"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Explorar Conteúdo
                  </a>
                </>
              ) : (
                <>
                  <a
                    href="/login"
                    className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-all transform hover:scale-105 shadow-2xl border-2 border-blue-500"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                    Entrar na Comunidade
                  </a>
                  <a
                    href="#explore"
                    className="inline-flex items-center justify-center px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-2xl hover:bg-white hover:text-blue-600 transition-all transform hover:scale-105"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Explorar Posts
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#000000"/>
          </svg>
        </div>
      </section>

      {/* Main Content */}
      <main id="explore" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Search Results Info */}
        {searchTerm && (
          <div className="mb-8 p-4 bg-blue-900/50 border border-blue-800 rounded-xl text-center">
            <p className="text-blue-200 font-medium">
              📊 Encontramos <span className="font-bold text-blue-400">{filteredPosts.length}</span> {filteredPosts.length === 1 ? 'post' : 'posts'} para 
              <span className="font-bold text-blue-400"> &ldquo;{searchTerm}&rdquo;</span>
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/50 border border-red-800 text-red-300 px-6 py-4 rounded-xl mb-8 text-center">
            {error}
          </div>
        )}

        {filteredPosts.length === 0 && searchTerm ? (
          <div className="text-center py-20 bg-gray-900 rounded-2xl shadow-lg border border-gray-700">
            <div className="mb-8">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-3xl font-bold text-white mb-4">
                Nenhum post encontrado
              </h3>
              <p className="text-lg text-gray-300 mb-8 max-w-md mx-auto">
                Não encontramos posts para <span className="font-semibold">&ldquo;{searchTerm}&rdquo;</span>.
                Tente usar outros termos ou explore outros conteúdos!
              </p>
              <button
                onClick={() => setSearchTerm('')}
                className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all transform hover:scale-105"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Limpar busca
              </button>
            </div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20 bg-gray-900 rounded-2xl shadow-lg border border-gray-700">
            <div className="mb-8">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-3xl font-bold text-white mb-4">
                Nenhum post publicado ainda
              </h3>
              <p className="text-lg text-gray-300 mb-8 max-w-md mx-auto">
                Seja o primeiro a compartilhar conhecimento incrível com nossa comunidade!
              </p>
              {user ? (
                <Link
                  href="/posts/new"
                  className="inline-flex items-center gradient-blue text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all transform hover:scale-105 font-medium text-lg shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Criar Primeiro Post
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gradient-blue text-white px-8 py-4 rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all transform hover:scale-105 font-medium text-lg shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Entrar e Publicar
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Post */}
            {featuredPost && (
              <div className="mb-16">
                <div className="text-center mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    🌟 Post em <span className="text-gradient-blue">Destaque</span>
                  </h2>
                  <p className="text-lg text-gray-300 max-w-2xl mx-auto">
                    O conteúdo mais recente e relevante da nossa comunidade
                  </p>
                </div>
                <FeaturedPostCard post={featuredPost} currentUserId={user?.id} />
              </div>
            )}

            {/* Other Posts */}
            {otherPosts.length > 0 && (
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                    📚 Mais Posts <span className="text-blue-400">Incríveis</span>
                  </h2>
                  <p className="text-gray-300">
                    Continue explorando os melhores conteúdos da comunidade
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    {otherPosts.length} {otherPosts.length === 1 ? 'post disponível' : 'posts disponíveis'}
                  </p>
                </div>
                
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {otherPosts.map((post) => (
                    <PostCard key={post.id} post={post} currentUserId={user?.id} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-950 text-white py-12 mt-20 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-gradient-blue mb-2">🔷 Blog Colaborativo</h3>
            <p className="text-gray-400">Compartilhando conhecimento, conectando mentes</p>
          </div>
          <div className="text-gray-500 text-sm">
            © 2024 Blog Colaborativo. Criado com 💙 e conhecimento.
          </div>
        </div>
      </footer>
    </div>
  );
}