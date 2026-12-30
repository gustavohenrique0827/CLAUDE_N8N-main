import type { LucideIcon } from "lucide-react";
import type { DataStatus } from "@jarvis/shared";
import { Link } from "react-router-dom";

interface StatTileProps {
  label: string;
  icon: LucideIcon;
  value: string | number | null;
  status: DataStatus;
  hint?: string;
  href?: string;
}

const STATUS_RING: Record<DataStatus, string> = {
  live: "border-jarvis-border",
  stale: "border-jarvis-amber/30",
  error: "border-jarvis-red/30",
  unavailable: "border-jarvis-border/50",
};

/**
 * One metric, DataState-honest: unavailable/error never render a number, only "live"/"stale"
 * do — same contract as AxisKpiPanel/N8nWorkflowsPanel, just condensed to a single tile for
 * the home stat row. See .claude/context/design-system.md.
 */
export function StatTile({ label, icon: Icon, value, status, hint, href }: StatTileProps) {
  const hasValue = (status === "live" || status === "stale") && value !== null;

  const content = (
    <div className={`rounded-xl border ${STATUS_RING[status]} bg-jarvis-surface px-4 py-3.5 transition-colors ${href ? "hover:bg-jarvis-surfaceHover hover:border-jarvis-cyan/40" : ""}`}>
      <div className="mb-2 flex items-center justify-between">
        <Icon size={15} className="text-white/35" strokeWidth={1.75} />
        {status === "stale" && <span className="h-1.5 w-1.5 rounded-full bg-jarvis-amber" title="Dado desatualizado" />}
        {status === "error" && <span className="h-1.5 w-1.5 rounded-full bg-jarvis-red" title="Falha ao buscar" />}
      </div>
      {hasValue ? (
        <div className="font-display text-2xl font-semibold text-white">{value}</div>
      ) : (
        <div className="text-sm text-white/25">{status === "error" ? "erro" : "não conectado"}</div>
      )}
      <div className="mt-1 text-[10px] uppercase tracking-wider text-white/40">{label}</div>
      {hint && <div className="mt-0.5 truncate text-[10px] text-white/25">{hint}</div>}
    </div>
  );

  return href ? <Link to={href}>{content}</Link> : content;
}
