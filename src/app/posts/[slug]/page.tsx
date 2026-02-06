'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Header from '@/components/Header';
import LikeButton from '@/components/LikeButton';
import CommentsSection from '@/components/CommentsSection';

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: string;
  author_id: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  author?: {
    email: string;
  } | null;
}

export default function PostPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (slug) {
      fetchPost(slug as string);
    }
  }, [slug]);

  const fetchPost = async (postSlug: string) => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:author_id (email)
        `)
        .eq('slug', postSlug)
        .single();

      if (error) throw error;

      // Verificar se o post está publicado ou se o usuário é o autor
      if (data.status === 'published' || (user && user.id === data.author_id)) {
        setPost(data);
      } else {
        setError('Post não encontrado ou acesso não autorizado');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar post');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!post || !user || user.id !== post.author_id) return;

    if (confirm('Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.')) {
      try {
        const { error } = await supabase
          .from('posts')
          .delete()
          .eq('id', post.id);

        if (error) throw error;
        router.push('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir post');
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-white">Carregando...</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {error || 'Post não encontrado'}
          </h1>
          <Link
            href="/"
            className="text-blue-400 hover:text-blue-300"
          >
            Voltar para página inicial
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Header />

      {/* Post Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <article className="bg-gray-900 rounded-lg shadow-blue-lg border border-gray-700">
          <div className="p-6">
            {/* Post Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">
                {post.title}
              </h1>
              
              <div className="flex items-center justify-between text-sm text-gray-400">
                <div>
                  <span>Por </span>
                  <span className="font-medium text-gray-300">{post.author?.email || 'Autor desconhecido'}</span>
                  <span className="mx-2">•</span>
                  <time>{formatDate(post.created_at)}</time>
                  {post.updated_at !== post.created_at && (
                    <>
                      <span className="mx-2">•</span>
                      <span>Atualizado em {formatDate(post.updated_at)}</span>
                    </>
                  )}
                </div>
                
                {post.status === 'draft' && (
                  <span className="bg-yellow-900 text-yellow-300 border border-yellow-700 px-2 py-1 rounded text-xs font-medium">
                    Rascunho
                  </span>
                )}
              </div>
            </div>

             {/* Engagement Bar */}
             <div className="flex items-center justify-between py-4 border-t border-b border-gray-700 mb-6">
               <LikeButton postId={post.id} />
               
               {user && user.id === post.author_id && (
                 <div className="flex space-x-2">
                   <Link
                     href={`/posts/edit/${post.id}`}
                     className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                   >
                     Editar
                   </Link>
                   <button
                     onClick={handleDelete}
                     className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                   >
                     Excluir
                   </button>
                 </div>
               )}
             </div>

            {/* Post Content */}
            <div className="prose prose-lg max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {post.content}
              </ReactMarkdown>
            </div>

           </div>
         </article>

         {/* Comments Section */}
         <CommentsSection postId={post.id} />

         {/* Post Footer */}
         <div className="mt-8 text-center">
           <Link
             href="/"
             className="text-blue-400 hover:text-blue-300 inline-flex items-center"
           >
             <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
             </svg>
             ← Voltar para lista de posts
           </Link>
         </div>
       </main>
     </div>
   );
 }