import type { LoginInput, RegisterOrganizationInput } from '@school-erp/shared';
import {
  clearSession,
  getAccessToken,
  redirectToLogin,
  saveSession,
  type SessionPayload,
} from './session';
import {
  trackNavigationRequestEnd,
  trackNavigationRequestStart,
} from './navigation-loading';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

const GET_CACHE_TTL_MS = 20_000;
const MAX_CACHE_ENTRIES = 120;

type CacheEntry = {
  data: unknown;
  expiresAt: number;
};

const getCache = new Map<string, CacheEntry>();
const inFlightGets = new Map<string, Promise<unknown>>();

export function invalidateApiCache() {
  getCache.clear();
  inFlightGets.clear();
}

function cacheKey(path: string, token: string | null) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${token ?? 'anon'}::${normalized}`;
}

function setCachedValue(key: string, data: unknown) {
  if (getCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = getCache.keys().next().value;
    if (oldestKey !== undefined) getCache.delete(oldestKey);
  }
  getCache.set(key, {
    data,
    expiresAt: Date.now() + GET_CACHE_TTL_MS,
  });
}

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

type ApiFetchOptions = RequestInit & {
  auth?: boolean;
  json?: unknown;
  /** Skip 401 -> login redirect (used by refresh itself). */
  skipAuthRedirect?: boolean;
  /** Bypass the in-memory GET cache for this call. */
  skipCache?: boolean;
};

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    auth = true,
    json,
    headers,
    skipAuthRedirect = false,
    skipCache = false,
    ...rest
  } = options;
  const method = (rest.method ?? (json !== undefined ? 'POST' : 'GET')).toUpperCase();
  const token = auth ? getAccessToken() : null;
  const isCacheableGet = method === 'GET' && !skipCache && rest.cache !== 'no-store';
  const key = isCacheableGet ? cacheKey(path, token) : null;

  if (key) {
    const cached = getCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    if (cached) {
      getCache.delete(key);
    }
    const existing = inFlightGets.get(key);
    if (existing) {
      return existing as Promise<T>;
    }
  } else if (method !== 'GET' && method !== 'HEAD') {
    // Any write invalidates cached reads immediately so updated state is always visible.
    invalidateApiCache();
  }

  const run = async (): Promise<T> => {
    const finalHeaders = new Headers(headers);

    if (json !== undefined) {
      finalHeaders.set('Content-Type', 'application/json');
    }

    if (auth && token) {
      finalHeaders.set('Authorization', `Bearer ${token}`);
    }

    trackNavigationRequestStart();
    try {
      const response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, {
        ...rest,
        method,
        credentials: rest.credentials ?? 'include',
        headers: finalHeaders,
        body: json !== undefined ? JSON.stringify(json) : rest.body,
      });

      const text = await response.text();
      let data: unknown = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      if (!response.ok) {
        let message = `Request failed (${response.status})`;
        if (typeof data === 'object' && data) {
          const errObj =
            'message' in data &&
            typeof (data as { message: unknown }).message === 'object' &&
            (data as { message: unknown }).message !== null
              ? (data as { message: Record<string, unknown> }).message
              : (data as Record<string, unknown>);

          if ('fieldErrors' in errObj && typeof errObj.fieldErrors === 'object' && errObj.fieldErrors) {
            const fe = errObj.fieldErrors as Record<string, string[]>;
            const details = Object.entries(fe)
              .map(([f, errs]) => `${f}: ${Array.isArray(errs) ? errs.join(', ') : String(errs)}`)
              .join(' · ');
            if (details) message = details;
          } else if ('message' in data) {
            const msg = (data as { message: unknown }).message;
            if (Array.isArray(msg)) {
              message = msg.join(', ');
            } else if (typeof msg === 'string') {
              message = msg;
            }
          }
        }

        if (
          auth &&
          !skipAuthRedirect &&
          (response.status === 401 || /invalid access token|missing access token/i.test(message))
        ) {
          invalidateApiCache();
          redirectToLogin('session_expired');
        }

        throw new ApiError(message, response.status, data);
      }

      if (key) {
        setCachedValue(key, data);
      }

      return data as T;
    } finally {
      trackNavigationRequestEnd();
    }
  };

  if (!key) {
    return run();
  }

  const promise = run().finally(() => {
    inFlightGets.delete(key);
  });
  inFlightGets.set(key, promise);
  return promise;
}

export async function login(input: LoginInput): Promise<SessionPayload> {
  invalidateApiCache();
  const data = await apiFetch<SessionPayload>('/auth/login', {
    method: 'POST',
    auth: false,
    json: input,
  });
  saveSession(data);
  return data;
}

export async function register(input: RegisterOrganizationInput): Promise<SessionPayload> {
  invalidateApiCache();
  const data = await apiFetch<SessionPayload>('/auth/register', {
    method: 'POST',
    auth: false,
    json: input,
  });
  saveSession(data);
  return data;
}

export async function refreshSession(): Promise<SessionPayload> {
  const data = await apiFetch<SessionPayload | { accessToken: null }>('/auth/refresh', {
    method: 'POST',
    auth: false,
    skipAuthRedirect: true,
    json: {},
  });
  if (!data || !('accessToken' in data) || !data.accessToken) {
    invalidateApiCache();
    redirectToLogin('session_expired');
    throw new ApiError('Refresh failed', 401, data);
  }
  const session = data as SessionPayload;
  saveSession(session);
  return session;
}

export async function logout(): Promise<void> {
  invalidateApiCache();
  try {
    await apiFetch('/auth/logout', { method: 'POST', auth: false, skipAuthRedirect: true });
  } catch {
    // clear local session regardless of API result
  }
  clearSession();
}
