'use client';

import UploadButton from './UploadButton';

interface HeaderProps {
  imageCount: number;
  onLogout: () => void;
  onUploadComplete: () => void;
}

export default function Header({ imageCount, onLogout, onUploadComplete }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 glass border-b border-gallery-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎨</span>
            <div>
              <h1 className="text-lg font-serif text-gallery-100 leading-tight">
                Private Gallery
              </h1>
              <p className="text-xs text-gallery-500">
                {imageCount} {imageCount === 1 ? 'image' : 'images'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <UploadButton onUploadComplete={onUploadComplete} />

            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 text-gallery-400
                       hover:text-gallery-200 hover:bg-gallery-800/50
                       rounded-lg transition-colors"
              title="Sign out"
            >
              <span>🚪</span>
              <span className="hidden sm:inline text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
