-- SQL para criar tabela de posts no Supabase
-- Execute este comando no SQL Editor do seu projeto Supabase

-- Criar tabela de posts
CREATE TABLE posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT,
  excerpt TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  published_at TIMESTAMP WITH TIME ZONE
);

-- Criar índices para performance
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_slug ON posts(slug);

-- Criar trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_posts_updated_at 
    BEFORE UPDATE ON posts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Habilitar Row Level Security (RLS)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Criar políticas de segurança
-- 1. Usuários podem ver posts publicados
CREATE POLICY "Published posts are viewable by everyone"
    ON posts FOR SELECT
    USING (status = 'published');

-- 2. Usuários podem ver seus próprios drafts
CREATE POLICY "Users can view their own draft posts"
    ON posts FOR SELECT
    USING (auth.uid() = author_id);

-- 3. Usuários podem inserir seus próprios posts
CREATE POLICY "Users can insert their own posts"
    ON posts FOR INSERT
    WITH CHECK (auth.uid() = author_id);

-- 4. Usuários podem atualizar seus próprios posts
CREATE POLICY "Users can update their own posts"
    ON posts FOR UPDATE
    USING (auth.uid() = author_id)
    WITH CHECK (auth.uid() = author_id);

-- 5. Usuários podem deletar seus próprios posts
CREATE POLICY "Users can delete their own posts"
    ON posts FOR DELETE
    USING (auth.uid() = author_id);

-- Função auxiliar para gerar slugs únicos
CREATE OR REPLACE FUNCTION create_slug(title TEXT)
RETURNS TEXT AS $$
DECLARE
    base_slug TEXT;
    slug TEXT;
    counter INTEGER := 1;
BEGIN
    -- Converter para lowercase e substituir caracteres especiais
    base_slug := lower(trim(title));
    base_slug := regexp_replace(base_slug, '[^a-z0-9\s-]', '', 'g');
    base_slug := regexp_replace(base_slug, '\s+', '-', 'g');
    base_slug := regexp_replace(base_slug, '-+', '-', 'g');
    base_slug := trim(both '-' from base_slug);
    
    -- Verificar se o slug base já existe
    slug := base_slug;
    WHILE EXISTS (SELECT 1 FROM posts WHERE slug = slug) LOOP
        slug := base_slug || '-' || counter;
        counter := counter + 1;
    END LOOP;
    
    RETURN slug;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para gerar slug automaticamente
CREATE OR REPLACE FUNCTION generate_post_slug()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.slug IS NULL OR NEW.slug = '' THEN
        NEW.slug := create_slug(NEW.title);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_post_slug_trigger
    BEFORE INSERT ON posts
    FOR EACH ROW
    EXECUTE FUNCTION generate_post_slug();

-- Inserir dados de exemplo (opcional)
INSERT INTO posts (title, content, excerpt, status, author_id) VALUES
('Primeiro Post', '# Meu Primeiro Post

Este é o conteúdo do meu primeiro post no blog colaborativo.

## Recursos

- Editor Markdown
- Sistema de autenticação
- Posts colaborativos

**Parabéns pela configuração!', 'Post de exemplo para testar o sistema', 'published'),
('Post em Rascunho', '# Este é um Draft

Este post ainda não foi publicado e só pode ser visto pelo autor.

## Recursos do Draft

- Visibilidade limitada
- Edição contínua
- Publicação futura', 'Post de exemplo em status de rascunho', 'draft');