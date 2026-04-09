import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import type { ApiLog, ApiStats, LogFilters, SimulatorConfig } from "../types";

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_LOGS = 500;               // cap memory + localStorage usage
const STORAGE_KEY = "api_monitor_logs";
const STORAGE_KEY_CONFIG = "api_monitor_config";

// ─── State Shape ──────────────────────────────────────────────────────────────
interface LogsState {
  logs: ApiLog[];
  filters: LogFilters;
  isSimulating: boolean;
  simulatorConfig: SimulatorConfig;
}

type LogsAction =
  | { type: "ADD_LOG"; payload: ApiLog }
  | { type: "CLEAR_LOGS" }
  | { type: "SET_FILTERS"; payload: Partial<LogFilters> }
  | { type: "SET_SIMULATOR_CONFIG"; payload: SimulatorConfig }
  | { type: "TOGGLE_SIMULATOR" }
  | { type: "LOAD_LOGS"; payload: ApiLog[] };

// ─── Stats Computation ────────────────────────────────────────────────────────
// Pure function — computes summary stats from the current log array
export function computeStats(logs: ApiLog[]): ApiStats {
  if (logs.length === 0) {
    return {
      total: 0,
      successful: 0,
      failed: 0,
      avgResponseTime: 0,
      successRate: 0,
      fastestResponse: 0,
      slowestResponse: 0,
    };
  }

  const successful = logs.filter((l) => l.success).length;
  const times = logs.filter((l) => l.responseTime > 0).map((l) => l.responseTime);

  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;

  return {
    total: logs.length,
    successful,
    failed: logs.length - successful,
    avgResponseTime: Math.round(avg),
    successRate: parseFloat(((successful / logs.length) * 100).toFixed(1)),
    fastestResponse: times.length ? Math.round(Math.min(...times)) : 0,
    slowestResponse: times.length ? Math.round(Math.max(...times)) : 0,
  };
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function logsReducer(state: LogsState, action: LogsAction): LogsState {
  switch (action.type) {
    case "ADD_LOG": {
      // Newest log at the top, trimmed to MAX_LOGS
      const updated = [action.payload, ...state.logs].slice(0, MAX_LOGS);
      return { ...state, logs: updated };
    }
    case "CLEAR_LOGS":
      return { ...state, logs: [] };

    case "SET_FILTERS":
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case "SET_SIMULATOR_CONFIG":
      return { ...state, simulatorConfig: action.payload };

    case "TOGGLE_SIMULATOR":
      return { ...state, isSimulating: !state.isSimulating };

    case "LOAD_LOGS":
      return { ...state, logs: action.payload };

    default:
      return state;
  }
}

// ─── localStorage helpers ─────────────────────────────────────────────────────
function loadStoredLogs(): ApiLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Re-hydrate Date objects that were serialised as ISO strings
    return parsed.map((l: ApiLog & { timestamp: string }) => ({
      ...l,
      timestamp: new Date(l.timestamp),
    }));
  } catch {
    return []; // corrupted storage — start fresh
  }
}

function loadStoredConfig(): SimulatorConfig {
  const defaultCfg: SimulatorConfig = {
    baseUrl: "/api-v1",
    headers: "",
    token: "",
    intervalMs: 4000,
    timeoutMs: 5000,
    retries: 3,
    retryDelayMs: 1000,
    targets: [
      { id: "1", endpoint: "/health", method: "GET", expectedStatusCode: "any" },
      { id: "2", endpoint: "/topics", method: "GET", expectedStatusCode: "any" },
      { id: "3", endpoint: "/concepts", method: "GET", expectedStatusCode: "any" }
    ]
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) return defaultCfg;
    const parsed = JSON.parse(raw);

    return { ...defaultCfg, ...parsed };
  } catch {
    return defaultCfg;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
interface LogsContextValue {
  logs: ApiLog[];
  stats: ApiStats;
  filters: LogFilters;
  isSimulating: boolean;
  simulatorConfig: SimulatorConfig;
  addLog: (log: ApiLog) => void;
  clearLogs: () => void;
  setFilters: (filters: Partial<LogFilters>) => void;
  setSimulatorConfig: (config: SimulatorConfig) => void;
  toggleSimulator: () => void;
}

const LogsContext = createContext<LogsContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────
export function LogsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(logsReducer, {
    logs: loadStoredLogs(), // hydrate from localStorage on first render
    filters: { status: "all", endpoint: "" },
    isSimulating: false,
    simulatorConfig: loadStoredConfig(),
  });

  // Persist logs to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.logs));
    } catch {
      // localStorage full — fail silently, no crash
    }
  }, [state.logs]);

  // Persist config to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(state.simulatorConfig));
    } catch {
      // ignore
    }
  }, [state.simulatorConfig]);

  const addLog = useCallback((log: ApiLog) => {
    dispatch({ type: "ADD_LOG", payload: log });
  }, []);

  const clearLogs = useCallback(() => {
    dispatch({ type: "CLEAR_LOGS" });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const setFilters = useCallback((filters: Partial<LogFilters>) => {
    dispatch({ type: "SET_FILTERS", payload: filters });
  }, []);

  const setSimulatorConfig = useCallback((config: SimulatorConfig) => {
    dispatch({ type: "SET_SIMULATOR_CONFIG", payload: config });
  }, []);

  const toggleSimulator = useCallback(() => {
    dispatch({ type: "TOGGLE_SIMULATOR" });
  }, []);

  const stats = computeStats(state.logs);

  return (
    <LogsContext.Provider
      value={{
        logs: state.logs,
        stats,
        filters: state.filters,
        isSimulating: state.isSimulating,
        simulatorConfig: state.simulatorConfig,
        addLog,
        clearLogs,
        setFilters,
        setSimulatorConfig,
        toggleSimulator,
      }}
    >
      {children}
    </LogsContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useLogs() {
  const ctx = useContext(LogsContext);
  if (!ctx) throw new Error("useLogs must be used inside <LogsProvider>");
  return ctx;
}
