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

interface PostCardProps {
  post: Post;
  currentUserId?: string;
}

export default function PostCard({ post, currentUserId }: PostCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getAuthorName = (email?: string) => {
    if (!email) return 'Autor Anônimo';
    return email.split('@')[0];
  };

  return (
    <article className="bg-gray-900 rounded-xl shadow-md hover:shadow-blue-lg border border-gray-700 overflow-hidden hover-lift-blue group transition-all duration-300">
      <div className="p-6">
        {/* Author Section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white font-semibold">
                {(post.author?.email || 'A')[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-white text-sm">{getAuthorName(post.author?.email)}</p>
              <p className="text-xs text-gray-400">Autor</p>
            </div>
          </div>
          
          <time className="text-xs text-gray-400 bg-gray-800 px-3 py-1.5 rounded-full font-medium border border-gray-700">
            {formatDate(post.created_at)}
          </time>
        </div>
        
        {/* Title */}
        <h3 className="text-xl font-bold text-white mb-3 line-clamp-2 leading-tight">
          <Link 
            href={`/posts/${post.slug}`}
            className="hover:text-blue-400 transition-colors duration-300"
          >
            {post.title}
          </Link>
        </h3>
        
        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-gray-300 mb-6 line-clamp-3 text-sm leading-relaxed">
            {post.excerpt}
          </p>
        )}
        
        {/* Engagement and Actions Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div className="flex items-center space-x-2">
            <Link 
              href={`/posts/${post.slug}`}
              className="inline-flex items-center text-blue-400 hover:text-blue-300 font-medium text-sm group-hover:translate-x-1 transition-all"
            >
              Ler mais
              <svg className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            
            {/* Engagement Metrics */}
            <div className="flex items-center space-x-3 text-gray-400">
              <span className="flex items-center text-xs hover:text-blue-400 transition-colors">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span>{post.likes_count || 0}</span>
              </span>
              
              <span className="flex items-center text-xs hover:text-blue-400 transition-colors">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span>{post.comments_count || 0}</span>
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <LikeButton postId={post.id} initialLikes={post.likes_count || 0} />
            {currentUserId === post.author_id && (
              <Link
                href={`/posts/edit/${post.id}`}
                className="inline-flex items-center text-gray-500 hover:text-blue-400 p-2 rounded-lg hover:bg-gray-800 transition-all"
                title="Editar post"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-blue-900/20 to-transparent opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none"></div>
    </article>
  );
}