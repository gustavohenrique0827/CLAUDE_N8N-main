import { Link } from "react-router-dom";
import type { DirectorMeta } from "@jarvis/shared";

interface DirectorCardProps {
  director: DirectorMeta;
  /** Real n8n workflow activation flag, when known — undefined means "n8n snapshot not loaded yet". */
  active?: boolean;
}

export function DirectorCard({ director, active }: DirectorCardProps) {
  return (
    <Link
      to={`/directors/${director.id}`}
      className="group relative rounded-2xl border border-jarvis-border bg-jarvis-panel/70 p-4 backdrop-blur-md transition-colors hover:border-jarvis-cyan/50 hover:bg-jarvis-cyan/5"
    >
      {active !== undefined && (
        <span
          className={`absolute right-3.5 top-3.5 h-1.5 w-1.5 rounded-full ${active ? "bg-jarvis-green animate-pulseGlow" : "bg-white/20"}`}
          title={active ? "Workflow ativo no n8n" : "Workflow inativo no n8n"}
        />
      )}
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-jarvis-cyan/30 bg-jarvis-cyan/10 text-xs font-semibold text-jarvis-cyanBright">
        {director.name.slice(0, 2)}
      </div>
      <div className="text-sm font-medium text-white group-hover:text-jarvis-cyanBright">{director.name}</div>
      <div className="mt-1 text-xs text-white/40">{director.title}</div>
    </Link>
  );
}
