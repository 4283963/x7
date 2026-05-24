'use client';

import { useState } from 'react';
import { FileMeta } from '@/lib/api';
import ImageCard from './ImageCard';
import ImageLightbox from './ImageLightbox';

interface GalleryGridProps {
  files: FileMeta[];
  token: string;
}

export default function GalleryGrid({ files, token }: GalleryGridProps) {
  const [selectedImage, setSelectedImage] = useState<FileMeta | null>(null);

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🖼️</div>
        <h2 className="text-xl font-serif text-gallery-200 mb-2">
          No images yet
        </h2>
        <p className="text-gallery-400 text-sm max-w-md">
          Your private gallery is empty. Upload images using the upload button
          to start building your collection.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="masonry-grid">
        {files.map((file) => (
          <div key={file.id} className="masonry-item fade-in">
            <ImageCard
              file={file}
              token={token}
              onClick={() => setSelectedImage(file)}
            />
          </div>
        ))}
      </div>

      {selectedImage && (
        <ImageLightbox
          file={selectedImage}
          token={token}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </>
  );
}
