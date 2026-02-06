'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';
import { toast } from 'react-toastify';

interface LikeButtonProps {
  postId: string;
  initialLikes?: number;
  initialIsLiked?: boolean;
}

export default function LikeButton({ 
  postId, 
  initialLikes = 0, 
  initialIsLiked = false 
}: LikeButtonProps) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      checkIfUserLiked();
      fetchLikesCount();
    } else {
      fetchLikesCount();
    }
  }, [postId, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchLikesCount = async () => {
    try {
      const { count, error } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);

      if (error) throw error;
      setLikes(count || 0);
    } catch (error) {
      console.error('Erro ao carregar quantidade de likes:', error);
    }
  };

  const checkIfUserLiked = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 é o código para "no rows returned"
        throw error;
      }

      setIsLiked(!!data);
    } catch (error) {
      console.error('Erro ao verificar se usuário curtiu:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.info('Faça login para curtir este post');
      return;
    }

    if (loading) return;

    setLoading(true);
    try {
      if (isLiked) {
        // Remover like
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;
        
        setIsLiked(false);
        setLikes(prev => Math.max(0, prev - 1));
        toast.info('💙 Like removido');
      } else {
        // Adicionar like
        const { error } = await supabase
          .from('likes')
          .insert({
            post_id: postId,
            user_id: user.id
          });

        if (error) throw error;
        
        setIsLiked(true);
        setLikes(prev => prev + 1);
        toast.success('💙 Post curtido!');
      }
    } catch (error) {
      console.error('Erro ao processar like:', error);
      toast.error('Erro ao processar sua curtida');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`flex items-center space-x-2 px-3 py-1.5 rounded-full transition-all duration-200 ${
        isLiked
          ? 'bg-blue-900 text-blue-400 hover:bg-blue-800 border border-blue-700'
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700 border border-gray-600'
      } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-blue-800 hover:text-blue-300 hover:border-blue-600'}`}
    >
      <svg
        className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`}
        fill={isLiked ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span className="text-sm font-medium">{likes}</span>
    </button>
  );
}