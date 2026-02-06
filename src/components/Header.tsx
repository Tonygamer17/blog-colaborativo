'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/contexts/AuthContext';

interface HeaderProps {
  showNewPostButton?: boolean;
}

export default function Header({ showNewPostButton = true }: HeaderProps) {
  const { user, signOut } = useAuth();

  return (
    <header className="bg-gray-950 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-2xl font-bold text-gradient-blue hover:scale-105 transition-transform">
            🔷 Blog Colaborativo
          </Link>
          
          <nav className="flex items-center space-x-4">
            {user ? (
              <>
                {showNewPostButton && (
                  <Link
                    href="/posts/new"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-md hover:shadow-blue"
                  >
                    ✍️ Novo Post
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="text-gray-400 hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-gray-800 transition-all"
                >
                  👤 Perfil
                </Link>
                <Link
                  href="/my-posts"
                  className="text-gray-400 hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-gray-800 transition-all"
                >
                  📝 Meus Posts
                </Link>
                <span className="text-gray-500 text-sm font-medium hidden sm:block">{user.email?.split('@')[0]}</span>
                <button
                  onClick={signOut}
                  className="text-gray-400 hover:text-red-400 px-3 py-2 rounded-lg hover:bg-gray-800 transition-all"
                >
                  🚪 Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-md hover:shadow-blue font-medium"
                >
                  🚀 Entrar
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}