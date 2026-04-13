const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL?.replace(/\/$/, '') || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
const SUPABASE_AUTH_STORAGE_KEY = 'profitlens-supabase-token';

export interface SupabaseAuthUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, any>;
}

export interface SupabaseProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  default_currency?: string | null;
  theme?: string | null;
}

export interface SupabaseAuthResult {
  access_token: string | null;
  refresh_token?: string | null;
  user: SupabaseAuthUser | null;
  requiresEmailConfirmation?: boolean;
}

function hasConfig() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function defaultHeaders(token?: string, extra?: HeadersInit): HeadersInit {
  return {
    apikey: SUPABASE_ANON_KEY,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra || {}),
  };
}

async function safeJson(response: Response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text };
  }
}

function extractError(data: any, fallback: string) {
  return data?.msg || data?.message || data?.error_description || data?.error || fallback;
}

export function isSupabaseConfigured() {
  return hasConfig();
}

export function getStoredSupabaseToken() {
  return localStorage.getItem(SUPABASE_AUTH_STORAGE_KEY);
}

export function clearStoredSupabaseToken() {
  localStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY);
}

export async function supabaseSignUp(email: string, password: string, fullName: string): Promise<SupabaseAuthResult> {
  if (!hasConfig()) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(undefined, { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify({
      email,
      password,
      data: { full_name: fullName },
    }),
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Sign up failed'));
  const accessToken = data?.session?.access_token || null;
  if (accessToken) localStorage.setItem(SUPABASE_AUTH_STORAGE_KEY, accessToken);
  return {
    access_token: accessToken,
    refresh_token: data?.session?.refresh_token,
    user: data?.user || null,
    requiresEmailConfirmation: !data?.session,
  };
}

export async function supabaseSignIn(email: string, password: string): Promise<SupabaseAuthResult> {
  if (!hasConfig()) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(undefined, { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify({ email, password }),
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Login failed'));
  const accessToken = data?.access_token || null;
  if (accessToken) localStorage.setItem(SUPABASE_AUTH_STORAGE_KEY, accessToken);
  return {
    access_token: accessToken,
    refresh_token: data?.refresh_token,
    user: data?.user || null,
  };
}

export async function supabaseGetAuthUser(token?: string): Promise<SupabaseAuthUser> {
  const accessToken = token || getStoredSupabaseToken();
  if (!hasConfig() || !accessToken) throw new Error('No active Supabase session');
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: defaultHeaders(accessToken),
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Unable to restore session'));
  return data as SupabaseAuthUser;
}

export async function supabaseGetProfile(userId: string, token?: string): Promise<SupabaseProfile | null> {
  const accessToken = token || getStoredSupabaseToken();
  if (!hasConfig() || !accessToken) return null;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`, {
    headers: {
      ...defaultHeaders(accessToken),
      Accept: 'application/json',
    },
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Unable to load profile'));
  return Array.isArray(data) ? (data[0] || null) : null;
}

export async function supabaseUpsertProfile(payload: Partial<SupabaseProfile> & { id: string; email?: string | null }, token?: string) {
  const accessToken = token || getStoredSupabaseToken();
  if (!hasConfig() || !accessToken) throw new Error('No active Supabase session');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(accessToken, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      }),
    },
    body: JSON.stringify(payload),
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Unable to save profile'));
  return Array.isArray(data) ? data[0] : data;
}

export async function supabaseSaveUserPreferences(userId: string, token: string, prefs: { default_currency?: string; theme?: string; full_name?: string | null }) {
  return supabaseUpsertProfile({ id: userId, ...prefs }, token);
}

export async function supabaseCreateOrganization(orgName: string, token?: string) {
  const accessToken = token || getStoredSupabaseToken();
  if (!hasConfig() || !accessToken) throw new Error('No active Supabase session');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/create_organization_for_current_user`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(accessToken, { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify({ org_name: orgName }),
  });
  const data = await safeJson(response);
  if (!response.ok) throw new Error(extractError(data, 'Organization bootstrap failed'));
  return data;
}

export async function supabaseListOrganizations(token?: string) {
  const accessToken = token || getStoredSupabaseToken();
  if (!hasConfig() || !accessToken) return [];
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_my_organizations`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(accessToken, { 'Content-Type': 'application/json' }),
    },
    body: JSON.stringify({}),
  });
  const data = await safeJson(response);
  if (!response.ok) return [];
  return Array.isArray(data) ? data : [];
}

export async function supabaseSignOut() {
  const accessToken = getStoredSupabaseToken();
  if (hasConfig() && accessToken) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: defaultHeaders(accessToken),
    }).catch(() => undefined);
  }
  clearStoredSupabaseToken();
}
