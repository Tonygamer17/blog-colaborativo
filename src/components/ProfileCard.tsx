'use client';

import { User } from '@supabase/supabase-js';
import { useState } from 'react';

interface ProfileCardProps {
  user: User;
  onEditProfile?: () => void;
  userMetadata?: {
    full_name?: string;
    bio?: string;
    avatar_url?: string;
  };
}

export default function ProfileCard({ user, onEditProfile, userMetadata }: ProfileCardProps) {
  const [imageError, setImageError] = useState(false);

  const displayName = userMetadata?.full_name || user.email?.split('@')[0] || 'Usuário';
  const firstLetter = displayName.charAt(0).toUpperCase();

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 p-8 text-white shadow-xl">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:scale-105 group-hover:border-white/50">
              {userMetadata?.avatar_url && !imageError ? (
                <img 
                  src={userMetadata.avatar_url} 
                  alt={displayName}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <span className="text-3xl font-bold text-white">
                  {firstLetter}
                </span>
              )}
            </div>
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-400 rounded-full border-2 border-white"></div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold mb-1 text-white drop-shadow-sm">
                  {displayName}
                </h1>
                <p className="text-blue-100 text-sm sm:text-base">
                  {user.email}
                </p>
                {userMetadata?.bio && (
                  <p className="mt-3 text-blue-100 text-sm line-clamp-3 max-w-lg">
                    {userMetadata.bio}
                  </p>
                )}
              </div>
              
              {onEditProfile && (
                <button
                  onClick={onEditProfile}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-lg transition-all duration-300 hover:scale-105 flex items-center gap-2 text-white"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Editar Perfil
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 flex flex-wrap gap-4">
          <div className="flex items-center gap-2 text-white/80">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">Membro desde {new Date(user.created_at || '').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}