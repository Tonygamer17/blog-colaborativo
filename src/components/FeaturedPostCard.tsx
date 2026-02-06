'use client';

import Link from 'next/link';
import LikeButton from './LikeButton';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: string;
  author_id: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  author?: {
    email: string;
  } | null;
  likes_count?: number;
  comments_count?: number;
}

interface FeaturedPostCardProps {
  post: Post;
  currentUserId?: string;
}

export default function FeaturedPostCard({ post, currentUserId }: FeaturedPostCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const getAuthorName = (email?: string) => {
    if (!email) return 'Autor Anônimo';
    return email.split('@')[0];
  };

  return (
    <article className="relative bg-gray-900 rounded-2xl shadow-blue-lg border-2 border-blue-600 overflow-hidden hover-lift-blue group">
      
      {/* Featured Badge */}
      <div className="absolute top-4 left-4 z-10">
        <span className="badge-featured flex items-center space-x-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span>POST MAIS RECENTE</span>
        </span>
      </div>

      {/* Card Content */}
      <div className="p-8">
        {/* Author Section */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">
                {(post.author?.email || 'A')[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-semibold text-white">{getAuthorName(post.author?.email)}</p>
              <p className="text-sm text-gray-400">Autor</p>
            </div>
          </div>
          
          <div className="text-right">
            <time className="text-sm text-gray-400">{formatDate(post.created_at)}</time>
            <div className="flex items-center space-x-2 mt-1 justify-end">
              <span className="text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded-full border border-blue-700">
                Publicado
              </span>
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
          <Link 
            href={`/posts/${post.slug}`}
            className="hover:text-blue-400 transition-colors duration-300"
          >
            {post.title}
          </Link>
        </h1>
        
        {/* Excerpt - Longer for featured */}
        {post.excerpt && (
          <p className="text-lg text-gray-300 mb-8 leading-relaxed line-clamp-4">
            {post.excerpt}
          </p>
        )}

        {/* Engagement Bar */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-700">
          <div className="flex items-center space-x-6">
            <Link 
              href={`/posts/${post.slug}`}
              className="inline-flex items-center text-blue-400 hover:text-blue-300 font-semibold text-base group"
            >
              Ler artigo completo
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            
            {/* Engagement Metrics */}
            <div className="flex items-center space-x-4">
              <span className="flex items-center text-gray-400 hover:text-blue-400 transition-colors">
                <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span className="font-medium">{post.likes_count || 0}</span>
              </span>
              
              <span className="flex items-center text-gray-400 hover:text-blue-400 transition-colors">
                <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span className="font-medium">{post.comments_count || 0}</span>
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <LikeButton postId={post.id} initialLikes={post.likes_count || 0} />
            {currentUserId === post.author_id && (
              <Link
                href={`/posts/edit/${post.id}`}
                className="inline-flex items-center text-gray-500 hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-gray-800 transition-all"
              >
                <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none"></div>
    </article>
  );
}