export interface UserInfo {
  username: string;
  ip: string;
  scope: string;
  issuedAt: number;
  expiresAt: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface FileMeta {
  id: string;
  originalName: string;
  mimeType: string;
  uploadedAt: string;
  size: number;
}

export interface UploadResponse {
  id: string;
  originalName: string;
  mimeType: string;
  uploadedAt: string;
}

function getAuthHeader() {
  const token = localStorage.getItem('art-gallery-token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchUserInfo(): Promise<UserInfo> {
  const res = await fetch(`${API_URL}/api/user/info`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Authentication required. Please enter a valid access token.');
    }
    throw new Error('Failed to fetch user info');
  }

  return res.json();
}

export async function fetchFiles(): Promise<FileMeta[]> {
  const res = await fetch(`${API_URL}/api/files`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Authentication required. Please enter a valid access token.');
    }
    throw new Error('Failed to fetch files');
  }

  return res.json();
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_URL}/api/upload`, {
    method: 'POST',
    headers: getAuthHeader(),
    body: formData,
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Authentication required. Please enter a valid access token.');
    }
    throw new Error('Failed to upload file');
  }

  return res.json();
}

export async function deleteFile(fileId: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/files/${fileId}`, {
    method: 'DELETE',
    headers: getAuthHeader(),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Authentication required. Please enter a valid access token.');
    }
    throw new Error('Failed to delete file');
  }
}

export function getImageUrl(fileId: string, token: string): string {
  return `${API_URL}/api/files/${fileId}/raw?token=${encodeURIComponent(token)}`;
}

export function saveToken(token: string) {
  localStorage.setItem('art-gallery-token', token);
}

export function getToken(): string | null {
  return localStorage.getItem('art-gallery-token');
}

export function clearToken() {
  localStorage.removeItem('art-gallery-token');
}
