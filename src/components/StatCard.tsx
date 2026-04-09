import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ApiStats } from "../types";

// ─── Single KPI card ──────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  Icon: LucideIcon;
  iconColor: string;   // Tailwind color class e.g. "text-blue-400"
  valueColor?: string; // inline color for the value number
}

function StatCard({ label, value, Icon, iconColor, valueColor }: StatCardProps) {
  return (
    <div className="bg-app-card border border-app-border rounded-lg p-5 flex flex-col gap-4">
      {/* Top row: label + icon */}
      <div className="flex items-center justify-between">
        <span className="text-[0.72rem] font-semibold uppercase tracking-wider text-zinc-500">
          {label}
        </span>
        <Icon size={15} className={iconColor} strokeWidth={2} />
      </div>

      {/* Value */}
      <span
        className="text-[1.9rem] font-semibold tabular-nums leading-none tracking-tight"
        style={valueColor ? { color: valueColor } : { color: "#e4e4e7" }}
      >
        {value}
      </span>
    </div>
  );
}

// ─── 6-tile grid ──────────────────────────────────────────────────────────────
export function StatsGrid({ stats }: { stats: ApiStats }) {
  // Colour the success rate value dynamically
  const rateColor =
    stats.successRate >= 95
      ? "#4ade80"
      : stats.successRate >= 80
      ? "#fbbf24"
      : "#f87171";

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-5">
      <StatCard
        label="Total Requests"
        value={stats.total}
        Icon={Activity}
        iconColor="text-zinc-400"
      />
      <StatCard
        label="Successful"
        value={stats.successful}
        Icon={CheckCircle2}
        iconColor="text-green-500"
        valueColor="#4ade80"
      />
      <StatCard
        label="Failed"
        value={stats.failed}
        Icon={XCircle}
        iconColor="text-red-500"
        valueColor={stats.failed > 0 ? "#f87171" : undefined}
      />
      <StatCard
        label="Avg Latency"
        value={stats.total ? `${stats.avgResponseTime}ms` : "—"}
        Icon={Clock}
        iconColor="text-blue-400"
        valueColor="#60a5fa"
      />
      <StatCard
        label="Success Rate"
        value={stats.total ? `${stats.successRate}%` : "—"}
        Icon={TrendingUp}
        iconColor="text-zinc-400"
        valueColor={stats.total ? rateColor : undefined}
      />
      <StatCard
        label="Fastest"
        value={stats.total ? `${stats.fastestResponse}ms` : "—"}
        Icon={Zap}
        iconColor="text-zinc-400"
      />
    </div>
  );
}

export default StatCard;
