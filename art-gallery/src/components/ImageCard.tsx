'use client';

import { useState } from 'react';
import { FileMeta, getImageUrl } from '@/lib/api';

interface ImageCardProps {
  file: FileMeta;
  token: string;
  onClick: () => void;
}

export default function ImageCard({ file, token, onClick }: ImageCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const imageUrl = getImageUrl(file.id, token);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div
      className="group relative overflow-hidden rounded-xl bg-gallery-900/50
                 border border-gallery-800/50 cursor-pointer
                 transition-all duration-300 hover:border-accent/50
                 hover:shadow-xl hover:shadow-black/20"
      onClick={onClick}
    >
      <div className="aspect-square bg-gallery-800/50 relative">
        {!loaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gallery-600 border-t-accent
                          rounded-full animate-spin" />
          </div>
        )}

        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center
                        text-gallery-500 p-4">
            <div className="text-3xl mb-2">🔒</div>
            <p className="text-xs text-center">Access denied</p>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={file.originalName}
            className={`w-full h-full object-cover transition-opacity duration-500
                      ${loaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            loading="lazy"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent
                      to-transparent opacity-0 group-hover:opacity-100
                      transition-opacity duration-300" />

        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full
                      group-hover:translate-y-0 transition-transform duration-300">
          <p className="text-xs text-gallery-200 truncate font-medium">
            {file.originalName}
          </p>
        </div>
      </div>

      <div className="p-3 flex items-center justify-between">
        <span className="text-xs text-gallery-500">{formatDate(file.uploadedAt)}</span>
        <span className="text-xs text-gallery-600">{formatSize(file.size)}</span>
      </div>
    </div>
  );
}
