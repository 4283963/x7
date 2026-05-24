'use client';

import { useState, useEffect, useCallback } from 'react';
import TokenInput from '@/components/TokenInput';
import Header from '@/components/Header';
import GalleryGrid from '@/components/GalleryGrid';
import DynamicWatermark from '@/components/DynamicWatermark';
import {
  fetchFiles,
  fetchUserInfo,
  saveToken,
  getToken,
  clearToken,
  FileMeta,
  UserInfo,
} from '@/lib/api';

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [files, setFiles] = useState<FileMeta[]>([]);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedToken = getToken();
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const loadFiles = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const [filesData, userData] = await Promise.all([
        fetchFiles(),
        fetchUserInfo().catch(() => null),
      ]);
      setFiles(filesData);
      if (userData) {
        setUserInfo(userData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load files');
      if (err instanceof Error && err.message.includes('Authentication')) {
        clearToken();
        setToken(null);
        setUserInfo(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadFiles();
    }
  }, [token, loadFiles]);

  const handleTokenSubmit = (newToken: string) => {
    saveToken(newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    clearToken();
    setToken(null);
    setFiles([]);
    setUserInfo(null);
  };

  const handleUploadComplete = () => {
    loadFiles();
  };

  if (!token) {
    return <TokenInput onSubmit={handleTokenSubmit} />;
  }

  return (
    <div className="min-h-screen">
      {userInfo && (
        <DynamicWatermark username={userInfo.username} ip={userInfo.ip} />
      )}

      <Header
        imageCount={files.length}
        onLogout={handleLogout}
        onUploadComplete={handleUploadComplete}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-800 rounded-lg
                        text-red-300 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-2 border-gallery-700 border-t-accent
                          rounded-full animate-spin mb-4" />
            <p className="text-gallery-400">Loading gallery...</p>
          </div>
        ) : (
          <GalleryGrid files={files} token={token} />
        )}
      </main>

      <footer className="border-t border-gallery-800/50 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-gallery-600">
            Private Gallery · Images are encrypted at rest ·
            <span className="text-accent ml-1">art-vault</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
