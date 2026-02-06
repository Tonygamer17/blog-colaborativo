// Tipos compartilhados do Blog
// Centraliza todas as interfaces para evitar duplicação

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  author_id: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  author?: {
    email: string;
  };
  likes_count?: number;
  comments_count?: number;
}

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

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface UserMetadata {
  full_name?: string;
  display_name?: string;
  bio?: string;
  avatar_url?: string;
}

export interface PostStats {
  total: number;
  published: number;
  drafts: number;
}
