import type { ApiLog } from "../types";

// ─── Callback Registration ────────────────────────────────────────────────────
// The store registers itself here so apiClient doesn't need to import React
type LogCallback = (log: ApiLog) => void;
let logCallback: LogCallback | null = null;

export function registerLogCallback(cb: LogCallback) {
  logCallback = cb;
}

// ─── URL Parser ───────────────────────────────────────────────────────────────
// Extracts just the pathname from a full URL for cleaner display in the table
function parseEndpoint(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

// ─── Drop-in Extended RequestInit ─────────────────────────────────────────────
export interface TrackedFetchOptions extends RequestInit {
  expectedStatusCode?: number | "any";
}

// ─── Core Tracked Fetch ───────────────────────────────────────────────────────
// Logs every request automatically.
// Evaluates success based on expectedStatusCode or fallback to response.ok
export async function trackedFetch(
  url: string,
  options: TrackedFetchOptions = {}
): Promise<{ success: boolean; data: unknown; status?: number | "ERROR"; error?: string }> {
  const method = (options.method ?? "GET").toUpperCase();
  const start = performance.now();
  const expectedStatusCode = options.expectedStatusCode ?? "any";

  try {
    const response = await fetch(url, options);
    const elapsed = Math.round(performance.now() - start);

    // Try to parse JSON — but don't break if the response is not JSON
    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      /* non-JSON body — that's fine */
    }

    // Tier 4 Validation check
    let isSuccess = response.ok;
    if (expectedStatusCode !== "any") {
      isSuccess = response.status === expectedStatusCode;
    }

    const log: ApiLog = {
      id: crypto.randomUUID(),
      url,
      endpoint: parseEndpoint(url),
      method,
      status: response.status,
      responseTime: elapsed,
      success: isSuccess,
      timestamp: new Date(),
    };

    logCallback?.(log);
    return { success: isSuccess, data, status: response.status };
  } catch (err) {
    // Network-level error (no response at all, timeout, cors, etc)
    const errorMsg = err instanceof Error ? err.message : "Network error";
    const log: ApiLog = {
      id: crypto.randomUUID(),
      url,
      endpoint: parseEndpoint(url),
      method,
      status: "ERROR",
      responseTime: 0,
      success: false,
      timestamp: new Date(),
      error: errorMsg,
    };

    logCallback?.(log);
    return { success: false, data: null, status: "ERROR", error: errorMsg };
  }
}
