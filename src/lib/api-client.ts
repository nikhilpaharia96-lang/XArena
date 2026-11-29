/**
 * Thin typed wrapper around fetch for talking to our own /api routes.
 * Always sends credentials (httpOnly cookies) and unwraps the
 * { success, data } / { success, error, code } envelope every route
 * returns, throwing ApiClientError on failure so React Query's error
 * state "just works" without every call site repeating this logic.
 */

export class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

/** Auth endpoints that must never trigger a silent session refresh (bad password, etc.). */
const NO_REFRESH_PREFIXES = [
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/google",
];

/** Server error codes that mean "the 15-minute access token is gone", not "you may not do this". */
const EXPIRED_CODES = new Set(["UNAUTHENTICATED", "SESSION_EXPIRED"]);

let refreshInFlight: Promise<boolean> | null = null;
let lastRefreshFailedAt = 0;

/**
 * Asks the server for a fresh access token using the long-lived refresh cookie.
 * Shared between concurrent requests (one refresh, many waiters), and a failure is
 * remembered for a few seconds so a logged-out visitor doesn't trigger a refresh storm.
 */
function refreshSession(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  if (Date.now() - lastRefreshFailedAt < 5_000) return Promise.resolve(false);
  refreshInFlight = fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
    .then((r) => {
      if (!r.ok) lastRefreshFailedAt = Date.now();
      return r.ok;
    })
    .catch(() => {
      lastRefreshFailedAt = Date.now();
      return false;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

async function request<T>(path: string, init?: RequestInit, retried = false): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    // FormData needs the browser to set the multipart boundary itself.
    headers:
      init?.body instanceof FormData
        ? { ...init?.headers }
        : {
            "Content-Type": "application/json",
            ...init?.headers,
          },
  });

  // The access token lives only 15 minutes. If it expired, quietly renew it with the
  // refresh cookie and replay the request once, instead of throwing the user out.
  if (res.status === 401 && !retried && !NO_REFRESH_PREFIXES.some((p) => path.startsWith(p))) {
    const code = await res
      .clone()
      .json()
      .then((b: { code?: string }) => b?.code)
      .catch(() => undefined);
    if (code && EXPIRED_CODES.has(code) && (await refreshSession())) {
      return request<T>(path, init, true);
    }
  }

  // CSV/report endpoints return a raw file, not the JSON envelope.
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (!res.ok) throw new ApiClientError(res.status, "Request failed.");
    return res as unknown as T;
  }

  const body: Envelope<T> = await res.json();
  if (!body.success) {
    throw new ApiClientError(res.status, body.error ?? "Something went wrong.", body.code);
  }
  return body.data as T;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  patch: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  delete: <T,>(path: string) => request<T>(path, { method: "DELETE" }),
  postForm: <T,>(path: string, body: FormData) => request<T>(path, { method: "POST", body }),
  putForm: <T,>(path: string, body: FormData) => request<T>(path, { method: "PUT", body }),
};
