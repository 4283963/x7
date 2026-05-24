'use client';

import { useState, useRef } from 'react';
import { uploadFile } from '@/lib/api';

interface UploadButtonProps {
  onUploadComplete: () => void;
}

export default function UploadButton({ onUploadComplete }: UploadButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError('File size must be less than 50MB');
      return;
    }

    setError('');
    setIsUploading(true);
    setUploadProgress(0);

    try {
      await new Promise((resolve) => setTimeout(resolve, 100));
      setUploadProgress(30);

      await uploadFile(file);
      setUploadProgress(100);

      setTimeout(() => {
        setIsUploading(false);
        setIsOpen(false);
        setUploadProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        onUploadComplete();
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-light
                 text-gallery-950 font-medium rounded-lg transition-all
                 duration-200 shadow-lg hover:shadow-xl"
      >
        <span>📤</span>
        <span>Upload</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4
                   bg-black/70 backdrop-blur-sm"
          onClick={() => !isUploading && setIsOpen(false)}
        >
          <div
            className="glass rounded-2xl p-6 w-full max-w-md border border-gallery-800
                     fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-serif text-gallery-100 mb-4">
              Upload Image
            </h3>

            {isUploading ? (
              <div className="space-y-4">
                <div className="h-2 bg-gallery-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-center text-gallery-400 text-sm">
                  Encrypting and uploading... {uploadProgress}%
                </p>
              </div>
            ) : (
              <>
                <div
                  className="border-2 border-dashed border-gallery-700 rounded-xl
                           p-8 text-center hover:border-accent/50 transition-colors
                           cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="text-4xl mb-3">📁</div>
                  <p className="text-gallery-300 mb-1">Click to select an image</p>
                  <p className="text-xs text-gallery-500">
                    PNG, JPG, GIF, WebP up to 50MB
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {error && (
                  <p className="mt-4 text-sm text-red-400 text-center">{error}</p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-2 px-4 bg-gallery-800 hover:bg-gallery-700
                             text-gallery-200 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 px-4 bg-accent hover:bg-accent-light
                             text-gallery-950 font-medium rounded-lg
                             transition-colors"
                  >
                    Select File
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
