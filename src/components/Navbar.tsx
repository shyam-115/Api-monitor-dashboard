import { Activity, LayoutDashboard, ScrollText, Play, Square } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useLogs } from "../store/LogsContext";

// Top navigation bar — minimal, professional, always visible.
export default function Navbar() {
  const { isSimulating, toggleSimulator, stats } = useLogs();

  return (
    <header className="sticky top-0 z-50 h-14 flex items-center gap-5 px-6 bg-app-bg border-b border-app-border">

      {/* ── Brand ── */}
      <div className="flex items-center gap-2 shrink-0">
        <Activity size={17} className="text-blue-500" strokeWidth={2.5} />
        <span className="text-sm font-semibold text-zinc-100 tracking-tight">
          API Monitor
        </span>
      </div>

      {/* Vertical divider */}
      <div className="w-px h-4 bg-app-border shrink-0" />

      {/* ── Page links ── */}
      <nav className="flex items-center gap-0.5" aria-label="Main navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-1.5 text-[0.82rem] font-medium px-3 py-1.5 rounded-md transition-colors no-underline ${
              isActive
                ? "bg-blue-600/15 text-blue-400"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-app-surface"
            }`
          }
        >
          <LayoutDashboard size={14} />
          Dashboard
        </NavLink>

        <NavLink
          to="/logs"
          className={({ isActive }) =>
            `flex items-center gap-1.5 text-[0.82rem] font-medium px-3 py-1.5 rounded-md transition-colors no-underline ${
              isActive
                ? "bg-blue-600/15 text-blue-400"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-app-surface"
            }`
          }
        >
          <ScrollText size={14} />
          Logs
          {stats.total > 0 && (
            <span className="ml-0.5 text-[0.65rem] font-semibold bg-app-surface text-zinc-400 border border-app-border px-1.5 py-0.5 rounded">
              {stats.total}
            </span>
          )}
        </NavLink>
      </nav>

      {/* ── Right side ── */}
      <div className="ml-auto flex items-center gap-4">
        {/* Live / Paused status indicator */}
        <div className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isSimulating ? "bg-green-400 animate-pulse" : "bg-zinc-600"
            }`}
          />
          <span className="text-[0.75rem] text-zinc-500">
            {isSimulating ? "Live" : "Paused"}
          </span>
        </div>

        {/* Simulate / Stop button */}
        <button
          id="simulator-toggle"
          onClick={toggleSimulator}
          className={`flex items-center gap-1.5 text-[0.82rem] font-medium px-3.5 py-1.5 rounded-md transition-colors ${
            isSimulating
              ? "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/15"
              : "bg-blue-600 text-white hover:bg-blue-500"
          }`}
        >
          {isSimulating ? <Square size={12} strokeWidth={2.5} /> : <Play size={12} strokeWidth={2.5} />}
          {isSimulating ? "Stop" : "Simulate"}
        </button>
      </div>
    </header>
  );
}
