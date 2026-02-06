-- Habilitar RLS nas tabelas de engajamento
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Políticas para comments
-- 1. Qualquer um pode ler comentários de posts publicados
CREATE POLICY "Comments are viewable by everyone" ON comments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM posts 
            WHERE posts.id = comments.post_id 
            AND posts.status = 'published'
        )
    );

-- 2. Usuários autenticados podem inserir comentários em posts publicados
CREATE POLICY "Authenticated users can insert comments" ON comments
    FOR INSERT WITH CHECK (
        auth.role() = 'authenticated' AND
        EXISTS (
            SELECT 1 FROM posts 
            WHERE posts.id = comments.post_id 
            AND posts.status = 'published'
        )
    );

-- 3. Usuários só podem editar seus próprios comentários
CREATE POLICY "Users can edit own comments" ON comments
    FOR UPDATE USING (auth.uid() = user_id);

-- 4. Usuários só podem deletar seus próprios comentários
CREATE POLICY "Users can delete own comments" ON comments
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas para likes
-- 1. Qualquer um pode ver os likes (para contagem)
CREATE POLICY "Likes are viewable by everyone" ON likes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM posts 
            WHERE posts.id = likes.post_id 
            AND posts.status = 'published'
        )
    );

-- 2. Usuários autenticados podem dar like em posts publicados
CREATE POLICY "Authenticated users can insert likes" ON likes
    FOR INSERT WITH CHECK (
        auth.role() = 'authenticated' AND
        EXISTS (
            SELECT 1 FROM posts 
            WHERE posts.id = likes.post_id 
            AND posts.status = 'published'
        )
    );

-- 3. Usuários só podem deletar seus próprios likes
CREATE POLICY "Users can delete own likes" ON likes
    FOR DELETE USING (auth.uid() = user_id);