'use client';

import { useEffect } from 'react';
import { FileMeta, getImageUrl } from '@/lib/api';

interface ImageLightboxProps {
  file: FileMeta;
  token: string;
  onClose: () => void;
}

export default function ImageLightbox({ file, token, onClose }: ImageLightboxProps) {
  const imageUrl = getImageUrl(file.id, token);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4
                 bg-black/90 backdrop-blur-sm fade-in"
      onClick={onClose}
    >
      <div
        className="relative max-w-6xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-gallery-300 hover:text-white
                   transition-colors text-3xl leading-none"
          aria-label="Close"
        >
          &times;
        </button>

        <div className="flex-1 flex items-center justify-center overflow-hidden">
          <img
            src={imageUrl}
            alt={file.originalName}
            className="max-w-full max-h-[80vh] object-contain rounded-lg"
          />
        </div>

        <div className="mt-4 glass rounded-xl p-4 border border-gallery-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gallery-100 font-medium">{file.originalName}</h3>
              <p className="text-sm text-gallery-400 mt-1">
                {formatDate(file.uploadedAt)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-gallery-500 block">{file.mimeType}</span>
              <span className="text-xs text-gallery-500">{formatSize(file.size)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
