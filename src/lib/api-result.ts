/**
 * Reads a JSON `{ ok, error }` response from our API routes in the browser.
 * Also copes with non-JSON replies from a reverse proxy in front of the app
 * (e.g. nginx's HTML "413 Request Entity Too Large" page), which would
 * otherwise surface as a confusing "Unexpected token <" error.
 */
export type ApiResult<T = Record<string, unknown>> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

export async function readApiResult<T = Record<string, unknown>>(res: Response): Promise<ApiResult<T>> {
  if (res.status === 413) {
    return {
      ok: false,
      error: "The file is too large for the server to accept. Please choose a smaller file (images up to 5 MB, videos up to 50 MB).",
    };
  }
  let data: ({ ok?: boolean; error?: string } & T) | null = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (res.status === 401) return { ok: false, error: data?.error || "Your session has expired. Please sign in again." };
  if (!res.ok || !data?.ok) {
    return {
      ok: false,
      error: data?.error || `Something went wrong (error ${res.status}). Please try again.`,
    };
  }
  return data as { ok: true } & T;
}
