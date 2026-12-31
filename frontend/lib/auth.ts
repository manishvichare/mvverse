// lib/auth.ts
// Stores the admin JWT in localStorage and exposes helpers to read/attach it.
// This is a simple client-side token store — swap for httpOnly cookies if
// you need CSRF-hardened auth in production.

const TOKEN_KEY = "mvverse_admin_token";

export function saveToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

/** Returns the Authorization header object to spread into a fetch call, or {} if logged out. */
export function authHeader(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
