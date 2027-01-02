const rawApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

export const API_BASE_URL = rawApiUrl || "http://localhost:1324";

export const SESSION_KEY = "user.session";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: unknown };
    return typeof parsed?.token === "string" && parsed.token.trim().length > 0
      ? parsed.token
      : null;
  } catch {
    return null;
  }
}
