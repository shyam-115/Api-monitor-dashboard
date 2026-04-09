import { useState, useEffect, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";
import { TrendingUp, PieChart as PieIcon, BarChart2, Settings } from "lucide-react";
import { useLogs } from "../store/LogsContext";
import { StatsGrid } from "../components/StatCard";
import type { SimulationTarget } from "../types";

// Consistent colour set for all charts
const C = {
  blue:  "#3b82f6",
  green: "#4ade80",
  red:   "#f87171",
  grid:  "rgba(255,255,255,0.04)",
  axis:  "#52525b",
};

// Shared axis tick style — used on every chart so it stays consistent
const TICK = { fill: C.axis, fontSize: 11, fontFamily: "Inter, sans-serif" };

// Custom tooltip — same dark card style as the rest of the app
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-app-surface border border-app-border rounded-md px-3 py-2 text-[0.75rem] shadow-lg">
      <p className="text-zinc-500 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-semibold">{p.value}{p.dataKey === "latency" ? " ms" : ""}</span>
        </p>
      ))}
    </div>
  );
}

// ─── Dashboard Page ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { logs, stats } = useLogs();

  // Last 30 requests, oldest → newest (for left-to-right line chart)
  const latencyData = useMemo(() =>
    [...logs].slice(0, 30).reverse().map((log, i) => ({
      index: i + 1,
      time: log.timestamp.toLocaleTimeString("en-GB", {
        hour: "2-digit", minute: "2-digit", second: "2-digit",
      }),
      latency: log.responseTime,
    })),
    [logs]
  );

  // Pie slices
  const pieData = useMemo(() => [
    { name: "Success", value: stats.successful },
    { name: "Failed",  value: stats.failed },
  ], [stats]);

  // Request volume bucketed by minute, most recent 12 buckets
  const volumeData = useMemo(() => {
    const buckets = new Map<string, number>();
    logs.slice(0, 200).forEach((log) => {
      const key = log.timestamp.toLocaleTimeString("en-GB", {
        hour: "2-digit", minute: "2-digit",
      });
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    });
    return Array.from(buckets.entries())
      .map(([time, count]) => ({ time, count }))
      .slice(-12);
  }, [logs]);

  return (
    <main className="px-6 py-7 max-w-[1400px] mx-auto w-full">

      {/* ── Page header ── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Dashboard</h1>
        <p className="text-[0.9rem] text-zinc-500 mt-1">
          Real-time overview of your API health and performance
        </p>
      </div>

      {/* ── KPI cards ── */}
      <StatsGrid stats={stats} />

      {/* ── Configuration Console ── */}
      <div className="mb-6">
        <SimulatorConfigCard />
      </div>

      {/* ── Analytics Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 mb-6">
        {/* Request volume bar chart */}
        <ChartCard title="Requests over Time" Icon={BarChart2} badge="By minute">
          {volumeData.length === 0 ? (
            <EmptyChart height={220} />
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={volumeData} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.grid} />
                <XAxis dataKey="time" tick={TICK} tickLine={false} axisLine={false} />
                <YAxis tick={TICK} tickLine={false} axisLine={false} allowDecimals={false} width={26} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} />
                <Bar dataKey="count" name="Requests" fill={C.blue} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Pie chart */}
        <ChartCard title="Success vs Failure" Icon={PieIcon}>
          {stats.total === 0 ? (
            <EmptyChart height={220} />
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="46%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                  dataKey="value"
                  strokeWidth={0}
                >
                  <Cell fill={C.green} />
                  <Cell fill={C.red} />
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#18181c",
                    border: "1px solid #2a2a32",
                    borderRadius: 6,
                    fontSize: "0.75rem",
                    color: "#e4e4e7",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => (
                    <span style={{ color: "#71717a", fontSize: "0.75rem" }}>{v}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="mb-6">
        {/* Line chart */}
        <ChartCard title="Latency Trend" Icon={TrendingUp} badge="Last 30 requests">
          {latencyData.length === 0 ? (
            <EmptyChart height={210} />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={latencyData}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.grid} />
                <XAxis dataKey="time" tick={TICK} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={TICK} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}ms`} width={50} />
                <Tooltip content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="latency"
                  name="Latency"
                  stroke={C.blue}
                  strokeWidth={1.8}
                  dot={false}
                  activeDot={{ r: 3.5, fill: C.blue, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

    </main>
  );
}

// ─── Reusable chart card wrapper ──────────────────────────────────────────────
function ChartCard({
  title, Icon, badge, action, children,
}: {
  title: string;
  Icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
  badge?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-app-card border border-app-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <Icon size={18} className="text-zinc-500" strokeWidth={2} />
          <span className="text-[0.85rem] font-bold uppercase tracking-wider text-zinc-400">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {badge && (
            <span className="text-[0.7rem] font-medium text-zinc-500 border border-zinc-700/60 px-2 py-0.5 rounded bg-zinc-800/30">
              {badge}
            </span>
          )}
          {action && action}
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── Empty placeholder ────────────────────────────────────────────────────────
function EmptyChart({ height = 210 }: { height?: number }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-zinc-600 text-[0.78rem] gap-1.5"
      style={{ height }}
    >
      <div className="w-8 h-8 rounded-full bg-app-surface border border-app-border flex items-center justify-center mb-1">
        <BarChart2 size={14} className="text-zinc-600" />
      </div>
      No data — start the simulator
    </div>
  );
}

// ─── configuration UI ─────────────────────────────────────────────────────────
function SimulatorConfigCard() {
  const { simulatorConfig, setSimulatorConfig } = useLogs();
  
  const [baseUrl, setBaseUrl] = useState(simulatorConfig.baseUrl);
  const [headers, setHeaders] = useState(simulatorConfig.headers);
  const [token, setToken] = useState(simulatorConfig.token || "");
  const [intervalMs, setIntervalMs] = useState(simulatorConfig.intervalMs.toString());
  const [timeoutMs, setTimeoutMs] = useState(simulatorConfig.timeoutMs.toString());
  const [retries, setRetries] = useState(simulatorConfig.retries.toString());
  const [retryDelayMs, setRetryDelayMs] = useState(simulatorConfig.retryDelayMs.toString());
  const [targets, setTargets] = useState<SimulationTarget[]>(simulatorConfig.targets || []);

  // Update local state if context changes (e.g., from load)
  useEffect(() => {
    setBaseUrl(simulatorConfig.baseUrl);
    setHeaders(simulatorConfig.headers);
    setToken(simulatorConfig.token || "");
    setIntervalMs(simulatorConfig.intervalMs.toString());
    setTimeoutMs(simulatorConfig.timeoutMs.toString());
    setRetries(simulatorConfig.retries.toString());
    setRetryDelayMs(simulatorConfig.retryDelayMs.toString());
    setTargets(simulatorConfig.targets || []);
  }, [simulatorConfig]);

  const handleSave = () => {
    setSimulatorConfig({
      baseUrl,
      headers,
      token: token.trim() || undefined,
      intervalMs: parseInt(intervalMs, 10) || 4000,
      timeoutMs: parseInt(timeoutMs, 10) || 5000,
      retries: parseInt(retries, 10) || 0,
      retryDelayMs: parseInt(retryDelayMs, 10) || 1000,
      targets: targets.filter(t => t.endpoint.trim() !== "").map(t => ({
        ...t,
        expectedStatusCode: t.expectedStatusCode.toString().trim().toLowerCase() === "any" ? "any" : parseInt(t.expectedStatusCode as any, 10) || "any"
      })),
    });
  };

  const addTarget = () => {
    setTargets([
      ...targets, 
      { id: crypto.randomUUID(), endpoint: "", method: "GET", expectedStatusCode: "any", payload: "" }
    ]);
  };

  const updateTarget = (id: string, updates: Partial<SimulationTarget>) => {
    setTargets(targets.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const removeTarget = (id: string) => {
    setTargets(targets.filter(t => t.id !== id));
  };

  return (
    <ChartCard 
      title="Simulator Configuration" 
      Icon={Settings}
      action={
        <button 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 text-[0.8rem] font-bold rounded transition-colors shadow-sm"
        >
            Save Configuration
        </button>
      }
    >
      <div className="flex flex-col gap-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
        
        {/* Global Configuration */}
        <div className="bg-black/10 rounded border border-app-border p-4">
          <h3 className="text-[0.8rem] font-bold text-zinc-300 mb-4 uppercase tracking-wider flex items-center gap-2">Global Settings</h3>
          
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-[0.75rem] font-medium text-zinc-400 mb-1.5 block">Base URL</label>
              <input 
                type="text" 
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                className="w-full bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 focus:outline-none focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="text-[0.75rem] font-medium text-zinc-400 mb-1.5 block">Headers (JSON)</label>
              <textarea 
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                className="w-full h-[100px] bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 focus:outline-none focus:border-blue-500 resize-none font-mono leading-relaxed"
                placeholder='{"Content-Type": "application/json"}'
              />
            </div>

            <div>
              <label className="text-[0.7rem] text-zinc-400 mb-1 block">Token (Bearer)</label>
              <input 
                 type="password" 
                 value={token} 
                 onChange={(e) => setToken(e.target.value)} 
                 className="w-full bg-app-surface border border-app-border rounded px-3 py-1.5 text-[0.75rem] text-zinc-200 focus:outline-none focus:border-blue-500" 
                 placeholder="Optional JWT Token"
              />
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-1">
              <div>
                <label className="text-[0.7rem] text-zinc-400 mb-1 block">Interval ms</label>
                <input type="number" value={intervalMs} onChange={e => setIntervalMs(e.target.value)} className="w-full bg-app-surface border border-app-border rounded px-3 py-1.5 text-[0.75rem] text-zinc-200 focus:outline-none" />
              </div>
              <div>
                <label className="text-[0.7rem] text-zinc-400 mb-1 block">Timeout ms</label>
                <input type="number" value={timeoutMs} onChange={e => setTimeoutMs(e.target.value)} className="w-full bg-app-surface border border-app-border rounded px-3 py-1.5 text-[0.75rem] text-zinc-200 focus:outline-none" />
              </div>
              <div>
                <label className="text-[0.7rem] text-zinc-400 mb-1 block">Retries</label>
                <input type="number" value={retries} onChange={e => setRetries(e.target.value)} className="w-full bg-app-surface border border-app-border rounded px-3 py-1.5 text-[0.75rem] text-zinc-200 focus:outline-none" />
              </div>
              <div>
                <label className="text-[0.7rem] text-zinc-400 mb-1 block">Retry Delay</label>
                <input type="number" value={retryDelayMs} onChange={e => setRetryDelayMs(e.target.value)} className="w-full bg-app-surface border border-app-border rounded px-3 py-1.5 text-[0.75rem] text-zinc-200 focus:outline-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Targets Configuration */}
        <div className="flex flex-col gap-3 mt-3">
          <div className="flex items-center justify-between pb-2 border-b border-app-border/40">
            <h3 className="text-[0.8rem] font-bold text-zinc-300 uppercase tracking-wider">Simulation Targets</h3>
            <button onClick={addTarget} className="text-[0.75rem] font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded border border-zinc-700 transition">
              + Add Target
            </button>
          </div>
          
          <div className="flex flex-col gap-4 mt-2">
            {targets.length === 0 && <div className="text-zinc-500 text-[0.75rem] italic py-2 text-center">No targets added. Simulator will do nothing.</div>}
            
            {targets.map((target) => (
              <div key={target.id} className="bg-black/20 border border-app-border rounded p-3 flex flex-col gap-3">
                <div className="grid grid-cols-[auto_1fr_75px_auto] gap-3 items-end">
                   <div>
                     <label className="text-[0.75rem] font-medium text-zinc-400 mb-1.5 block">Method</label>
                     <select value={target.method} onChange={(e) => updateTarget(target.id, { method: e.target.value })} className="bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 outline-none focus:border-blue-500 cursor-pointer">
                       <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option><option>PATCH</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-[0.75rem] font-medium text-zinc-400 mb-1.5 block">Endpoint Path</label>
                     <input type="text" placeholder="e.g. /users" value={target.endpoint} onChange={(e) => updateTarget(target.id, { endpoint: e.target.value })} className="w-full bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 outline-none focus:border-blue-500" />
                   </div>
                   <div>
                     <label className="text-[0.75rem] font-medium text-zinc-400 mb-1.5 block">Expected</label>
                     <input type="text" placeholder="any" value={target.expectedStatusCode} onChange={(e) => updateTarget(target.id, { expectedStatusCode: e.target.value as any })} className="w-full bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 outline-none focus:border-blue-500 text-center" />
                   </div>
                   <button onClick={() => removeTarget(target.id)} className="w-[36px] h-[36px] flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded transition border border-red-500/20" title="Remove Target">
                     ✕
                   </button>
                </div>
                {target.method !== "GET" && (
                   <div className="mt-1">
                     <label className="text-[0.7rem] font-medium text-zinc-400 mb-1.5 block">Payload (JSON)</label>
                     <textarea placeholder='{"key":"value"}' value={target.payload || ""} onChange={(e) => updateTarget(target.id, { payload: e.target.value })} className="w-full h-[120px] bg-app-surface border border-app-border rounded px-3 py-2 text-[0.85rem] text-zinc-200 outline-none font-mono resize-none focus:border-blue-500 leading-relaxed" />
                   </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ChartCard>
  );
}
