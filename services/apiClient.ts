const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export interface BackendUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

function parseErrorPayload(text: string, status: number): string {
  if (!text) return `API request failed: ${status}`;
  try {
    const data = JSON.parse(text);
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail)) return data.detail.map((x: any) => x?.msg || JSON.stringify(x)).join(', ');
    if (typeof data?.message === 'string') return data.message;
  } catch {
    // ignore and fall back to raw text
  }
  return text;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(parseErrorPayload(text, response.status));
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function loginToBackend(email: string, password: string) {
  return apiRequest<{ access_token: string; token_type: string }>(`/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerInBackend(payload: { email: string; full_name: string; password: string; role?: string }) {
  return apiRequest<BackendUser>(`/auth/register`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCurrentUser(token: string) {
  return apiRequest<BackendUser>(`/auth/me`, { method: 'GET' }, token);
}

export async function listConnectorTypes(token: string) {
  return apiRequest<{ connector_types: string[]; capabilities: any[] }>(`/connectors/types`, { method: 'GET' }, token);
}

export async function testConnector(token: string, payload: {
  connector_type: string;
  base_url: string;
  path?: string;
  headers?: Record<string, string>;
  params?: Record<string, string>;
}) {
  return apiRequest<{ ok: boolean; response?: any; message?: string }>(`/connectors/test`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);
}

export async function listSystemApis(token: string) {
  return apiRequest<{ routes: { path: string; name?: string; methods: string[] }[] }>(`/system/routes`, { method: 'GET' }, token);
}
