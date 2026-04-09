import type { ApiLog } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(date: Date): string {
  return date.toLocaleString('en-GB', { 
    year: 'numeric', month: '2-digit', day: '2-digit', 
    hour: '2-digit', minute: '2-digit', second: '2-digit' 
  }).replace(',', '');
}

// Latency colouring thresholds: green < 300ms / amber < 800ms / red above
function latencyColor(ms: number): string {
  if (ms < 300) return "text-green-400";
  if (ms < 800) return "text-amber-400";
  return "text-red-400";
}

// ─── Component ────────────────────────────────────────────────────────────────
interface ApiTableProps {
  logs: ApiLog[];
}

export default function ApiTable({ logs }: ApiTableProps) {
  // Empty state
  if (logs.length === 0) {
    return (
      <div className="bg-app-card border border-app-border rounded-lg">
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-600 text-sm">
          <div className="w-10 h-10 rounded-full bg-app-surface border border-app-border flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-zinc-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776" />
            </svg>
          </div>
          <p className="text-zinc-500">No requests captured yet.</p>
          <p className="text-zinc-600 text-xs">Press <span className="text-zinc-400 font-medium">Simulate</span> in the toolbar to start.</p>
        </div>
      </div>
    );
  }

  const HEADERS = ["Status", "Method", "Endpoint", "HTTP Code", "Latency", "Timestamp"];

  return (
    <div className="bg-app-card border border-app-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse" aria-label="API request logs">

          {/* ── Head ── */}
          <thead className="bg-app-surface border-b border-app-border">
            <tr>
              {HEADERS.map((h) => (
                <th
                  key={h}
                  className="px-4 py-2.5 text-left text-[0.68rem] font-semibold uppercase tracking-widest text-zinc-500"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          {/* ── Body ── */}
          <tbody className="divide-y divide-app-border">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-app-surface/40 transition-colors">

                {/* Status */}
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[0.72rem] font-semibold ${
                      log.success ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        log.success ? "bg-green-400" : "bg-red-400"
                      }`}
                    />
                    {log.success ? "OK" : "Failed"}
                  </span>
                </td>

                {/* Method */}
                <td className="px-4 py-3">
                  <span className="font-mono text-[0.72rem] font-semibold bg-app-surface border border-app-border text-zinc-400 px-2 py-0.5 rounded">
                    {log.method}
                  </span>
                </td>

                {/* Endpoint — truncated, full URL on hover */}
                <td className="px-4 py-3 max-w-[260px]">
                  <span
                    className="font-mono text-[0.78rem] text-zinc-300 truncate block"
                    title={log.url}
                  >
                    {log.endpoint}
                  </span>
                </td>

                {/* HTTP code */}
                <td className="px-4 py-3">
                  <span
                    className={`text-[0.72rem] font-semibold font-mono ${
                      log.status === "ERROR"
                        ? "text-red-400"
                        : log.success
                        ? "text-green-400"
                        : "text-amber-400"
                    }`}
                  >
                    {log.status}
                  </span>
                </td>

                {/* Response time */}
                <td className={`px-4 py-3 font-mono text-[0.78rem] ${log.responseTime > 0 ? latencyColor(log.responseTime) : "text-red-400"}`}>
                  {log.responseTime > 0 ? `${log.responseTime} ms` : "—"}
                </td>

                {/* Timestamp */}
                <td className="px-4 py-3 text-[0.72rem] text-zinc-600 whitespace-nowrap font-mono">
                  {formatTime(log.timestamp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
