let csrf: Promise<Response> | undefined;

function csrfToken(): string | undefined {
  const cookie = document.cookie.split("; ").find((part) => part.startsWith("XSRF-TOKEN="));
  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : undefined;
}

export async function apiRequest(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.method && !["GET", "HEAD", "OPTIONS"].includes(init.method)) {
    if (!csrfToken()) {
      csrf ??= fetch("/sanctum/csrf-cookie", { credentials: "same-origin" }).finally(() => { csrf = undefined; });
      await csrf;
    }
    const token = csrfToken();
    if (token) headers.set("X-XSRF-TOKEN", token);
    if (init.body !== undefined) headers.set("Content-Type", "application/json");
  }
  return fetch(url, { ...init, headers, credentials: "same-origin" });
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function errorMessage(response: Response, fallback: string): Promise<string> {
  const value: unknown = await response.json().catch(() => null);
  return isObject(value) && typeof value.message === "string" ? value.message : fallback;
}
