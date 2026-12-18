const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export class HttpError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new HttpError(
      `Could not connect to the API${API_BASE_URL ? ` at ${API_BASE_URL}` : ""}. Check the server and try again.`,
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new HttpError("The API returned an unreadable response.", {
      status: response.status,
    });
  }

  if (!response.ok) {
    const apiError = payload?.error;
    throw new HttpError(apiError?.message || `Request failed (${response.status}).`, {
      status: response.status,
      code: apiError?.code,
      details: apiError?.details,
    });
  }

  if (payload?.success !== true || !("data" in payload)) {
    throw new HttpError("The API response did not match the expected format.", {
      status: response.status,
    });
  }
  return { data: payload.data, meta: payload.meta ?? null };
}
