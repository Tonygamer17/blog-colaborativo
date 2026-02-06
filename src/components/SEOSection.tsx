'use client';

import { useState, useEffect } from 'react';

interface SEOData {
  slug: string;
  metaDescription: string;
  metaTitle: string;
}

interface SEOSectionProps {
  title: string;
  content: string;
  onChange: (seoData: SEOData) => void;
}

export default function SEOSection({ title, content, onChange }: SEOSectionProps) {
  const [seoData, setSeoData] = useState<SEOData>({
    slug: '',
    metaDescription: '',
    metaTitle: ''
  });

  // Gerar slug automaticamente
  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // Gerar meta description automaticamente
  const generateMetaDescription = (text: string) => {
    const cleanText = text
      .replace(/[#*`_~\[\]()]/g, '') // Remove markdown
      .replace(/\s+/g, ' ')
      .trim();
    
    return cleanText.length > 160 
      ? cleanText.substring(0, 157) + '...'
      : cleanText;
  };

  // Atualizar dados SEO quando título ou conteúdo mudar
  useEffect(() => {
    const newSlug = generateSlug(title);
    const newMetaTitle = title.length > 60 ? title.substring(0, 57) + '...' : title;

    const timeoutId = setTimeout(() => {
      setSeoData(prev => ({
        slug: prev.slug || newSlug,
        metaDescription: prev.metaDescription || generateMetaDescription(content),
        metaTitle: prev.metaTitle || newMetaTitle
      }));
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [title, content]);

  const handleChange = (field: keyof SEOData, value: string) => {
    const newData = { ...seoData, [field]: value };
    setSeoData(newData);
    onChange(newData);
  };

  const validateSlug = (slug: string) => {
    return /^[a-z0-9-]*$/.test(slug) && slug.length > 0;
  };

  const getSlugError = (slug: string) => {
    if (!slug) return 'Slug é obrigatório';
    if (!validateSlug(slug)) return 'Slug inválido (use apenas letras, números e hifens)';
    if (slug.length > 100) return 'Slug muito longo (máx. 100 caracteres)';
    return null;
  };

  const slugError = getSlugError(seoData.slug);
  const metaTitleLength = seoData.metaTitle.length;
  const metaDescriptionLength = seoData.metaDescription.length;

  return (
    <div className="bg-gray-50 rounded-lg p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Otimização SEO
        </h3>
        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
          Opcional
        </span>
      </div>

      {/* URL Slug */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          URL Slug
          <span className="text-gray-400 text-xs ml-1">(permanente)</span>
        </label>
        <div className="relative">
          <div className="absolute left-3 top-2.5 text-gray-500 text-sm">
            /posts/
          </div>
          <input
            type="text"
            value={seoData.slug}
            onChange={(e) => handleChange('slug', e.target.value)}
            placeholder="url-do-post"
            className={`w-full pl-16 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
              slugError ? 'border-red-300' : 'border-gray-300'
            }`}
          />
        </div>
        {slugError && (
          <p className="text-red-500 text-xs mt-1">{slugError}</p>
        )}
        <p className="text-gray-500 text-xs mt-1">
          Use apenas letras minúsculas, números e hifens. Ex: meu-post-incrivel
        </p>
      </div>

      {/* Meta Título */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Meta Título
          <span className={`text-xs ml-1 ${
            metaTitleLength > 60 ? 'text-red-500' : 'text-gray-400'
          }`}>
            ({metaTitleLength}/60)
          </span>
        </label>
        <input
          type="text"
          value={seoData.metaTitle}
          onChange={(e) => handleChange('metaTitle', e.target.value)}
          placeholder="Título que aparece no Google"
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all ${
            metaTitleLength > 60 ? 'border-red-300' : 'border-gray-300'
          }`}
        />
        <p className="text-gray-500 text-xs mt-1">
          Título exibido nos resultados de busca. Ideal: 50-60 caracteres
        </p>
      </div>

      {/* Meta Descrição */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Meta Descrição
          <span className={`text-xs ml-1 ${
            metaDescriptionLength > 160 ? 'text-red-500' : 'text-gray-400'
          }`}>
            ({metaDescriptionLength}/160)
          </span>
        </label>
        <textarea
          value={seoData.metaDescription}
          onChange={(e) => handleChange('metaDescription', e.target.value)}
          placeholder="Resumo que aparece nos resultados de busca"
          rows={3}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none ${
            metaDescriptionLength > 160 ? 'border-red-300' : 'border-gray-300'
          }`}
        />
        <p className="text-gray-500 text-xs mt-1">
          Resumo exibido nos resultados de busca. Ideal: 150-160 caracteres
        </p>
      </div>

      {/* Preview Google */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Preview Google</h4>
        
        {/* URL */}
        <div className="text-xs text-green-700 mb-1 truncate">
          https://seusite.com/posts/{seoData.slug || 'url-do-post'}
        </div>
        
        {/* Título */}
        <div className={`text-sm font-medium text-blue-800 mb-1 ${
          metaTitleLength > 60 ? 'line-clamp-2' : ''
        }`}>
          {seoData.metaTitle || 'Título do seu post'}
        </div>
        
        {/* Descrição */}
        <div className="text-xs text-gray-600 line-clamp-2">
          {seoData.metaDescription || 'Resumo do seu post que aparecerá nos resultados de busca...'}
        </div>
      </div>

      {/* Dicas */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Dicas SEO
        </h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Use palavras-chave relevantes no início do título</li>
          <li>• Crie descrições que incentivem cliques</li>
          <li>• Mantenha URLs curtas e descritivas</li>
          <li>• Evite caracteres especiais no slug</li>
        </ul>
      </div>
    </div>
  );
}