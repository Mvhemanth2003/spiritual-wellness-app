import { ApiError, type Api, type Shloka, type Song, type SuggestResponse } from "./types";
import { getToken } from "../session";

const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

async function call<T>(path: string, init: RequestInit = {}, allowMissing = false): Promise<T> {
  const token = await getToken();
  let response: Response;
  try {
    response = await fetch(base + path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("offline", "Could not reach the server");
  }
  if (response.status === 401) throw new ApiError("signed_out", "Signed out");
  if (response.status === 429) throw new ApiError("limit", "Limit reached");
  if (response.status === 404 && allowMissing) return null as T;
  if (!response.ok) throw new ApiError("server", `Server returned ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

const query = (values: Record<string, string | undefined>) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
  const text = params.toString();
  return text ? `?${text}` : "";
};

export const httpApi: Api = {
  suggest: (request, signal) => call<SuggestResponse>("/suggest", { method: "POST", body: JSON.stringify(request), signal }),
  shlokas: async (q) => (await call<{ items: Shloka[] }>(`/shlokas${query(q)}`)).items,
  shloka: (id) => call<Shloka | null>(`/shlokas/${encodeURIComponent(id)}`, {}, true),
  songs: async (q) => (await call<{ items: Song[] }>(`/songs${query({ q })}`)).items,
  daily: () => call<Shloka>("/daily"),
  saveReminder: (reminder) => call<void>("/reminder", { method: "PUT", body: JSON.stringify(reminder) }),
  deleteAccount: () => call<void>("/account", { method: "DELETE" }),
};
