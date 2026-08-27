const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: any) {
    super(message);
    this.name = 'ApiError';
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function doRefreshToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const refreshToken =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('arohon_refresh_token') || localStorage.getItem('arohon_refresh_token')
          : null;

      if (!refreshToken) return null;

      const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!refreshRes.ok) return null;

      const resJson = await refreshRes.json().catch(() => ({}));
      const newAccessToken = resJson?.data?.accessToken || resJson?.accessToken;

      if (newAccessToken && typeof window !== 'undefined') {
        sessionStorage.setItem('arohon_access_token', newAccessToken);
        if (localStorage.getItem('arohon_refresh_token') === refreshToken) {
          localStorage.setItem('arohon_access_token', newAccessToken);
        }
        return newAccessToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false,
): Promise<T> {
  // Read sessionStorage first for isolated tab sessions, fallback to localStorage
  let token =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('arohon_access_token') || localStorage.getItem('arohon_access_token')
      : null;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const isAuthEndpoint =
      endpoint.includes('/auth/login') ||
      endpoint.includes('/auth/signup') ||
      endpoint.includes('/auth/refresh');

    // Attempt silent token refresh on 401 if not an auth endpoint and not already retried
    if (response.status === 401 && !isAuthEndpoint && !isRetry && typeof window !== 'undefined') {
      const newToken = await doRefreshToken();
      if (newToken) {
        // Retry original request with newly refreshed token
        return apiClient<T>(endpoint, options, true);
      }

      // If token refresh fails, clear session for this tab and redirect cleanly
      sessionStorage.removeItem('arohon_access_token');
      sessionStorage.removeItem('arohon_refresh_token');
      sessionStorage.removeItem('arohon_user');

      if (localStorage.getItem('arohon_access_token') === token) {
        localStorage.removeItem('arohon_access_token');
        localStorage.removeItem('arohon_refresh_token');
        localStorage.removeItem('arohon_user');
      }

      if (
        window.location.pathname !== '/login' &&
        !window.location.pathname.startsWith('/onboarding')
      ) {
        window.location.href = '/login';
      }
    }

    throw new ApiError(response.status, json.message || 'API request failed', json);
  }

  return json.data !== undefined ? json.data : json;
}

export interface IAttachmentMeta {
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  storageKey?: string;
  attachmentType?: string;
}

export async function uploadFile(file: File): Promise<IAttachmentMeta> {
  const token =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('arohon_access_token') || localStorage.getItem('arohon_access_token')
      : null;

  const formData = new FormData();
  formData.append('file', file);

  const headers: any = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}/storage/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Failed to upload ${file.name}`);
  }

  const uploadedData = json.data !== undefined ? json.data : json;
  return uploadedData;
}

export function triggerFileDownload(url: string, fileName?: string, storageKey?: string) {
  if (!url && !storageKey) return;

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  let targetKey = storageKey;

  if (!targetKey && url) {
    const match = url.match(/(?:attachments|uploads|file|download)\/([^/?#]+)/) || url.match(/\/([a-f0-9-]+_[^/?#]+|[a-f0-9-]{36}-[^/?#]+)/i);
    if (match) {
      targetKey = match[1];
    } else {
      const parts = url.split('?')[0].split('/');
      targetKey = parts.pop() || '';
    }
  }

  const cleanName = encodeURIComponent(fileName || (targetKey ? targetKey.replace(/^[a-f0-9-]+_?/, '') : 'download'));

  let downloadUrl = '';
  if (targetKey) {
    downloadUrl = `${apiBase}/storage/download/${targetKey}?fileName=${cleanName}`;
  } else {
    downloadUrl = url;
  }

  // Direct download click trigger
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = downloadUrl;
  a.download = fileName || 'download';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
  }, 500);
}
