import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Logs from "./pages/Logs";
import { useLogs } from "./store/LogsContext";
import { registerLogCallback } from "./services/apiClient";
import { startSimulator, stopSimulator } from "./services/simulator";

// ─── App Shell ────────────────────────────────────────────────────────────────
// This component sits inside LogsProvider so it can access the store.
// It wires the apiClient's log callback to the store, and manages
// the simulator lifecycle based on the isSimulating flag.
export default function App() {
  const { addLog, isSimulating, simulatorConfig } = useLogs();

  // Register the store's addLog as the callback for every tracked fetch.
  // This runs once on mount — the callback is stable because of useCallback.
  useEffect(() => {
    registerLogCallback(addLog);
  }, [addLog]);

  // Start/stop the simulator whenever the toggle changes
  useEffect(() => {
    if (isSimulating) {
      startSimulator(simulatorConfig);
    } else {
      stopSimulator();
    }

    // Make sure the interval is cleaned up if the component unmounts
    return () => stopSimulator();
  }, [isSimulating, simulatorConfig]);

  return (
    <div className="layout">
      {/* ── Global toast notifications (react-hot-toast) ── */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--bg-card)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            fontSize: "0.84rem",
            borderRadius: "var(--radius-sm)",
          },
          success: { iconTheme: { primary: "#22c55e", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />

      {/* ── Sticky top navigation ── */}
      <Navbar />

      {/* ── Page routes ── */}
      <Routes>
        <Route path="/"     element={<Dashboard />} />
        <Route path="/logs" element={<Logs />} />
      </Routes>
    </div>
  );
}
