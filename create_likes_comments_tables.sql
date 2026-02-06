-- SQL para criar tabelas de likes e comments no Supabase
-- Execute este comando no SQL Editor do seu projeto Supabase

-- ============================================
-- TABELA DE LIKES (Curtidas)
-- ============================================
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Criar índices para performance
CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);
CREATE INDEX idx_likes_created_at ON likes(created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
-- 1. Todos podem ver os likes
CREATE POLICY "Likes are viewable by everyone"
    ON likes FOR SELECT
    USING (true);

-- 2. Usuários podem curtir posts
CREATE POLICY "Users can insert their own likes"
    ON likes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 3. Usuários podem remover suas próprias curtidas
CREATE POLICY "Users can delete their own likes"
    ON likes FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- TABELA DE COMMENTS (Comentários)
-- ============================================
CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para performance
CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);

-- Habilitar Row Level Security (RLS)
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
-- 1. Todos podem ver os comentários
CREATE POLICY "Comments are viewable by everyone"
    ON comments FOR SELECT
    USING (true);

-- 2. Usuários podem adicionar comentários
CREATE POLICY "Users can insert their own comments"
    ON comments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 3. Usuários podem atualizar seus próprios comentários
CREATE POLICY "Users can update their own comments"
    ON comments FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 4. Usuários podem deletar seus próprios comentários
CREATE POLICY "Users can delete their own comments"
    ON comments FOR DELETE
    USING (auth.uid() = user_id);

-- Criar trigger para atualizar updated_at automaticamente nos comentários
CREATE TRIGGER update_comments_updated_at 
    BEFORE UPDATE ON comments 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNÇÃO PARA CONTAR LIKES DE UM POST
-- ============================================
CREATE OR REPLACE FUNCTION get_post_likes_count(post_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM likes WHERE post_id = post_uuid);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNÇÃO PARA CONTAR COMMENTS DE UM POST
-- ============================================
CREATE OR REPLACE FUNCTION get_post_comments_count(post_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM comments WHERE post_id = post_uuid);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- DADOS DE EXEMPLO (Opcional)
-- ============================================
-- Nota: Execute apenas após ter posts e usuários criados
-- Exemplo de como inserir likes:
-- INSERT INTO likes (post_id, user_id) VALUES 
-- ('UUID_DO_POST', 'UUID_DO_USUARIO');

-- Exemplo de como inserir comentários:
-- INSERT INTO comments (post_id, user_id, content) VALUES 
-- ('UUID_DO_POST', 'UUID_DO_USUARIO', 'Ótimo post! Muito informativo.');

-- ============================================
-- INSTRUÇÕES:
-- ============================================
-- 1. Execute este script no SQL Editor do Supabase
-- 2. As tabelas serão criadas automaticamente
-- 3. O sistema de likes e comentários estará pronto para uso
-- 4. As políticas RLS garantem que usuários só manipulem seus próprios dados
-- ============================================
