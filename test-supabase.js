// Teste simples de conexão com Supabase
import { supabase } from '../lib/supabase';

async function testConnection() {
  console.log('🧪 Testando conexão com Supabase...');
  
  try {
    // Teste 1: Verificar se consegue fazer uma query simples
    console.log('Teste 1: Query na tabela posts...');
    const { data, error } = await supabase
      .from('posts')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Erro na query:', error);
      return;
    }
    
    console.log('✅ Conexão OK! Resultado:', data);
    
    // Teste 2: Ver posts publicados
    console.log('\nTeste 2: Buscando posts publicados...');
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'published');
    
    if (postsError) {
      console.error('❌ Erro ao buscar posts:', postsError);
      return;
    }
    
    console.log('✅ Posts encontrados:', posts?.length || 0);
    if (posts && posts.length > 0) {
      console.log('Primeiro post:', posts[0].title);
    } else {
      console.log('⚠️ Nenhum post publicado encontrado');
    }
    
  } catch (err) {
    console.error('❌ Erro geral:', err);
  }
}

testConnection();
