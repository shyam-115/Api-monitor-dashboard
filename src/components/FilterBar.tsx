import { Search } from "lucide-react";
import type { LogFilters } from "../types";

// Chevron arrow for the custom select element
const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%2371717a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")";

interface FilterBarProps {
  filters: LogFilters;
  onChange: (updated: Partial<LogFilters>) => void;
  totalShown: number;
  totalAll: number;
}

// Filter bar — endpoint search + status filter dropdown.
export default function FilterBar({
  filters,
  onChange,
  totalShown,
  totalAll,
}: FilterBarProps) {
  // Shared style for both the input and the select
  const fieldClass =
    "bg-app-surface border border-app-border rounded-md text-[0.82rem] text-zinc-300 placeholder-zinc-600 outline-none focus:border-blue-600/50 focus:ring-1 focus:ring-blue-600/20 transition-all font-sans";

  return (
    <div className="flex items-center gap-2.5 mb-4 flex-wrap">

      {/* ── Endpoint search ── */}
      <div className="relative flex-1 min-w-[200px]">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none"
          strokeWidth={2}
        />
        <input
          id="filter-endpoint"
          type="text"
          placeholder="Search endpoint…"
          value={filters.endpoint}
          onChange={(e) => onChange({ endpoint: e.target.value })}
          className={`${fieldClass} w-full pl-8 pr-3 py-2`}
          aria-label="Filter by endpoint"
        />
      </div>

      {/* ── Status dropdown ── */}
      <select
        id="filter-status"
        value={filters.status}
        onChange={(e) =>
          onChange({ status: e.target.value as LogFilters["status"] })
        }
        className={`${fieldClass} cursor-pointer appearance-none px-3 py-2 pr-8`}
        style={{
          backgroundImage: CHEVRON,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 0.6rem center",
        }}
        aria-label="Filter by status"
      >
        <option value="all">All Status</option>
        <option value="success">Success</option>
        <option value="error">Failed</option>
      </select>

      {/* ── Count indicator ── */}
      <span className="text-[0.72rem] text-zinc-500 border border-app-border px-2.5 py-1.5 rounded-md bg-app-surface whitespace-nowrap">
        {totalShown} of {totalAll}
      </span>
    </div>
  );
}
