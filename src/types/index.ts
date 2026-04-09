// ─── Core data shape for a single tracked API request ─────────────────────────
export interface ApiLog {
  id: string;

  url: string;       // full URL e.g. https://api.example.com/users
  endpoint: string;  // path only  e.g. /users
  method: string;    // HTTP verb  e.g. GET, POST

  status: number | "ERROR"; // HTTP status code or "ERROR" for network failures
  responseTime: number;     // round-trip time in milliseconds
  success: boolean;         // true if status 2xx

  timestamp: Date;
  error?: string; // only set when success === false
}

// ─── Aggregated stats computed from the full logs array ───────────────────────
export interface ApiStats {
  total: number;
  successful: number;
  failed: number;
  avgResponseTime: number;  // ms
  successRate: number;      // 0–100
  fastestResponse: number;  // ms
  slowestResponse: number;  // ms
}

// ─── Filter state for the Logs page ───────────────────────────────────────────
export interface LogFilters {
  status: "all" | "success" | "error";
  endpoint: string; // free-text search against the endpoint field
}

// ─── Configuration for the Simulator ───────────────────────────────────────────
export interface SimulationTarget {
  id: string; // unique ID for React mapping
  endpoint: string; // e.g. /users
  method: string;
  payload?: string; // JSON string payload for POST/PUT
  expectedStatusCode: number | "any";
}

export interface SimulatorConfig {
  baseUrl: string;
  headers: string; // JSON string format
  token?: string;
  intervalMs: number;
  timeoutMs: number;
  retries: number;
  retryDelayMs: number;
  targets: SimulationTarget[];
}
