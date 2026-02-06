import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/contexts/AuthContext';

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: {
    email: string;
    user_metadata?: {
      name?: string;
    };
  };
}

export function useComments(postId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          author:user_id (email, user_metadata)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setComments(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar comentários');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (content: string) => {
    const { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        content: content.trim()
      })
      .select(`
        *,
        author:user_id (email, user_metadata)
      `)
      .single();

    if (error) throw error;
    
    setComments(prev => [...prev, data]);
    return data;
  };

  const updateComment = async (commentId: string, content: string) => {
    const { data, error } = await supabase
      .from('comments')
      .update({ content: content.trim() })
      .eq('id', commentId)
      .select(`
        *,
        author:user_id (email, user_metadata)
      `)
      .single();

    if (error) throw error;
    
    setComments(prev => 
      prev.map(comment => 
        comment.id === commentId ? data : comment
      )
    );
    return data;
  };

  const deleteComment = async (commentId: string) => {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    if (error) throw error;
    
    setComments(prev => prev.filter(comment => comment.id !== commentId));
  };

  return {
    comments,
    loading,
    error,
    refetch: fetchComments,
    addComment,
    updateComment,
    deleteComment
  };
}

export function useLikes(postId: string) {
  const { user } = useAuth();
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchLikesData = useCallback(async () => {
    try {
      // Buscar quantidade de likes
      const { count, error: countError } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);

      if (countError) throw countError;
      setLikesCount(count || 0);

      // Verificar se o usuário atual curtiu
      if (user) {
        const { data, error: userLikeError } = await supabase
          .from('likes')
          .select('id')
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .single();

        if (userLikeError && userLikeError.code !== 'PGRST116') {
          throw userLikeError;
        }

        setIsLiked(!!data);
      }
    } catch (err) {
      console.error('Erro ao buscar dados de likes:', err);
    }
  }, [postId, user]);

  useEffect(() => {
    fetchLikesData();
  }, [fetchLikesData]);

  const toggleLike = async () => {
    if (!user || loading) return;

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
        setLikesCount(prev => Math.max(0, prev - 1));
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
        setLikesCount(prev => prev + 1);
      }
    } catch (err) {
      console.error('Erro ao processar like:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    likesCount,
    isLiked,
    loading,
    toggleLike,
    refetch: fetchLikesData
  };
}