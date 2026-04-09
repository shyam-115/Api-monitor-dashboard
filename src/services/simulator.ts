import { trackedFetch } from "./apiClient";
import type { SimulatorConfig } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Simulator State ──────────────────────────────────────────────────────────
let intervalId: ReturnType<typeof setInterval> | null = null;
let currentConfig: SimulatorConfig | null = null;

async function runCycle() {
  if (!currentConfig || (!currentConfig.targets || currentConfig.targets.length === 0)) return;

  // Cache config for this specific run cycle so it stays consistent during retries
  const config = currentConfig;
  const target = pickRandom(config.targets);
  const baseUrl = config.baseUrl.replace(/\/$/, "");
  const path = target.endpoint.startsWith("/") ? target.endpoint : `/${target.endpoint}`;
  const url = `${baseUrl}${path}`;

  let customHeaders: Record<string, string> = {};
  if (config.headers) {
    try {
      customHeaders = JSON.parse(config.headers);
    } catch {
      // optionally log bad header JSON, but silenty failing allows the run to continue
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...customHeaders
  };

  if (config.token) {
    headers['Authorization'] = `Bearer ${config.token}`;
  }

  let attempt = 0;
  const maxRetries = config.retries >= 0 ? config.retries : 0;

  while (attempt <= maxRetries) {
    // If simulator was stopped during a delay, bail out early
    if (!currentConfig) break;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs);

    const fetchOptions: any = { 
      method: target.method,
      headers, 
      signal: controller.signal,
      expectedStatusCode: target.expectedStatusCode
    };

    if (target.method !== "GET" && target.payload) {
      fetchOptions.body = target.payload;
    }

    const result = await trackedFetch(url, fetchOptions);

    clearTimeout(timeoutId);

    // If fetch succeeded based on expected status code, we stop retrying
    if (result.success) {
      break; 
    }

    // Wait before the next retry (if it's not the last attempt)
    if (attempt < maxRetries) {
       await new Promise(r => setTimeout(r, config.retryDelayMs));
    }

    attempt++;
  }
}

// ─── Public Controls ──────────────────────────────────────────────────────────
export function startSimulator(config: SimulatorConfig) {
  stopSimulator(); // Ensure no overlapping intervals
  currentConfig = config;
  runCycle(); 
  intervalId = setInterval(runCycle, config.intervalMs || 4000);
}

export function stopSimulator() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  currentConfig = null; // Kills any pending retry loops
}

export function isSimulatorRunning(): boolean {
  return intervalId !== null;
}
