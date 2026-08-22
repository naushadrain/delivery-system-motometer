import type { RoleName } from "@/lib/roles";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
};

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

type StoredAuth = { token: string; user: StoredUser } | null;

// Memoized against the raw localStorage strings so repeated calls with
// unchanged storage return the same object reference. Required by
// useSyncExternalStore (useRequireRole), which re-renders whenever its
// getSnapshot result differs by Object.is from the previous call.
let cachedToken: string | null = null;
let cachedUserRaw: string | null = null;
let cachedAuth: StoredAuth = null;

export function getStoredAuth(): StoredAuth {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem(TOKEN_KEY);
  const userRaw = localStorage.getItem(USER_KEY);

  if (token === cachedToken && userRaw === cachedUserRaw) {
    return cachedAuth;
  }

  cachedToken = token;
  cachedUserRaw = userRaw;

  if (!token || !userRaw) {
    cachedAuth = null;
    return cachedAuth;
  }

  try {
    cachedAuth = { token, user: JSON.parse(userRaw) as StoredUser };
  } catch {
    cachedAuth = null;
  }

  return cachedAuth;
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** fetch() wrapper that attaches the stored bearer token, if any. */
export function authFetch(input: string, init: RequestInit = {}) {
  const auth = getStoredAuth();
  const headers = new Headers(init.headers);
  if (auth) headers.set("Authorization", `Bearer ${auth.token}`);
  return fetch(input, { ...init, headers });
}
