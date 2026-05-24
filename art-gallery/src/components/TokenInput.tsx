'use client';

import { useState } from 'react';

interface TokenInputProps {
  onSubmit: (token: string) => void;
  initialToken?: string;
}

export default function TokenInput({ onSubmit, initialToken = '' }: TokenInputProps) {
  const [token, setToken] = useState(initialToken);
  const [showToken, setShowToken] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim()) {
      onSubmit(token.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-2xl p-8 w-full max-w-md shadow-2xl border border-gallery-800">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎨</div>
          <h1 className="text-3xl font-serif text-gallery-100 mb-2">Private Gallery</h1>
          <p className="text-gallery-400 text-sm">
            Enter your access token to view the gallery
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gallery-300 mb-2">
              Access Token
            </label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your token here..."
                className="w-full px-4 py-3 bg-gallery-900/50 border border-gallery-700 rounded-lg
                         text-gallery-100 placeholder-gallery-500 focus:outline-none
                         focus:ring-2 focus:ring-accent focus:border-transparent
                         font-mono text-sm"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gallery-400
                         hover:text-gallery-200 transition-colors"
              >
                {showToken ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!token.trim()}
            className="w-full py-3 px-4 bg-accent hover:bg-accent-light
                     text-gallery-950 font-semibold rounded-lg
                     transition-all duration-200 disabled:opacity-50
                     disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            Enter Gallery
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-gallery-800">
          <p className="text-xs text-gallery-500 text-center">
            Generate a token using{' '}
            <code className="bg-gallery-800 px-2 py-1 rounded text-accent">
              art-keygen generate
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
