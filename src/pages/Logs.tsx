import { useMemo } from "react";
import { Download, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useLogs } from "../store/LogsContext";
import FilterBar from "../components/FilterBar";
import ApiTable from "../components/ApiTable";
import type { ApiLog } from "../types";

// ─── CSV Export ───────────────────────────────────────────────────────────────
function exportToCSV(logs: ApiLog[]) {
  // Use proper CSV quoting for fields that might contain commas
  const quote = (str: any) => `"${String(str).replace(/"/g, '""')}"`;
  
  const header = ["Timestamp", "URL", "Endpoint Path", "Method", "Status", "Response Time (ms)", "Success", "Error Message"].join(",");
  
  const rows = logs.map((l) => {
    // Format timestamp as "YYYY-MM-DD HH:MM:SS" instead of raw ISO format
    const formattedTime = l.timestamp.toLocaleString('en-GB', { 
      year: 'numeric', month: '2-digit', day: '2-digit', 
      hour: '2-digit', minute: '2-digit', second: '2-digit' 
    }).replace(',', '');
    
    return [
      quote(formattedTime),
      quote(l.url),
      quote(l.endpoint),
      quote(l.method),
      quote(l.status),
      quote(l.responseTime),
      quote(l.success ? "true" : "false"),
      quote(l.error || "")
    ].join(",");
  });
  
  const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: `api-logs-${Date.now()}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Logs Page ────────────────────────────────────────────────────────────────
export default function Logs() {
  const { logs, filters, setFilters, clearLogs } = useLogs();

  // Client-side filtering — only re-runs when logs or filters change
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (filters.status === "success" && !log.success) return false;
      if (filters.status === "error"   &&  log.success) return false;
      if (
        filters.endpoint &&
        !log.endpoint.toLowerCase().includes(filters.endpoint.toLowerCase())
      ) return false;
      return true;
    });
  }, [logs, filters]);

  function handleClear() {
    clearLogs();
    toast.success("All logs cleared");
  }

  function handleExport() {
    if (filteredLogs.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    exportToCSV(filteredLogs);
    toast.success(`${filteredLogs.length} log${filteredLogs.length !== 1 ? "s" : ""} exported`);
  }

  return (
    <main className="px-6 py-7 max-w-[1400px] mx-auto w-full">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">
            Request Logs
          </h1>
          <p className="text-[0.8rem] text-zinc-500 mt-0.5">
            Every tracked API call, in real time
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            id="btn-export"
            onClick={handleExport}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 text-[0.82rem] font-medium px-3.5 py-1.5 rounded-md border border-app-border bg-app-surface text-zinc-400 hover:text-zinc-100 hover:border-app-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download size={13} strokeWidth={2} />
            Export CSV
          </button>
          <button
            id="btn-clear"
            onClick={handleClear}
            disabled={logs.length === 0}
            className="flex items-center gap-1.5 text-[0.82rem] font-medium px-3.5 py-1.5 rounded-md border border-red-500/20 bg-red-500/8 text-red-400 hover:bg-red-500/15 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={13} strokeWidth={2} />
            Clear
          </button>
        </div>
      </div>

      {/* ── Filters ── */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        totalShown={filteredLogs.length}
        totalAll={logs.length}
      />

      {/* ── Table ── */}
      <ApiTable logs={filteredLogs} />
    </main>
  );
}
