import { Link } from "react-router-dom";
import { GlassPanel } from "../components/common/GlassPanel";
import { DataStateBadge } from "../components/dashboard/DataStateBadge";
import { NotConnectedPanel } from "../components/dashboard/panels/NotConnectedPanel";
import { LoadingPulse } from "../components/common/LoadingPulse";
import { useDashboardData } from "../hooks/useDashboardData";

const CRM_TABLES = ["leads", "clientes"];
const TABLE_LABEL: Record<string, string> = { leads: "Leads", clientes: "Clientes" };

export function CrmPage() {
  const { snapshot, socketConnected } = useDashboardData();

  if (!socketConnected || !snapshot) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingPulse label="Conectando à Aurora..." />
      </div>
    );
  }

  const { axis } = snapshot;

  return (
    <div className="h-full space-y-4 overflow-y-auto p-4">
      <div className="flex items-center gap-4">
        <div className="font-display text-lg text-white">CRM &amp; Clientes</div>
        <DataStateBadge status={axis.status} lastUpdated={axis.lastUpdated} />
        <Link to="/directors/cco" className="ml-auto text-xs text-jarvis-cyan hover:underline">
          falar com o CCO AI →
        </Link>
      </div>

      {!axis.data ? (
        <GlassPanel title="Axis (CRM/ERP G-TECH)">
          <NotConnectedPanel reason={axis.error ?? "Credencial do Axis não configurada"} />
        </GlassPanel>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {axis.data.counts
              .filter((c) => CRM_TABLES.includes(c.table))
              .map((c) => (
                <div key={c.table} className="rounded-xl border border-jarvis-border bg-jarvis-surface px-4 py-3.5">
                  <div className="font-display text-2xl font-semibold text-white">{c.count}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-wider text-white/40">{TABLE_LABEL[c.table]}</div>
                </div>
              ))}
          </div>

          <GlassPanel title="Registros recentes">
            {axis.data.recent.filter((r) => CRM_TABLES.includes(r.table)).length === 0 ? (
              <NotConnectedPanel reason="Nenhum lead/cliente cadastrado ainda no Axis" />
            ) : (
              <ul className="space-y-1.5 text-xs">
                {axis.data.recent
                  .filter((r) => CRM_TABLES.includes(r.table))
                  .map((row) => (
                    <li key={`${row.table}-${row.id}`} className="flex items-center justify-between gap-2 border-b border-jarvis-border/40 pb-1.5 last:border-0">
                      <span className="truncate text-white/75">{row.label}</span>
                      <span className="shrink-0 text-white/30">{TABLE_LABEL[row.table]}</span>
                    </li>
                  ))}
              </ul>
            )}
          </GlassPanel>

          <div className="rounded-xl border border-jarvis-border/60 bg-jarvis-surface px-4 py-3 text-xs text-white/40">
            Funil (crm_funis / crm_pipeline_stages) ainda não está conectado ao dashboard — apenas contagens e
            registros recentes de leads/clientes.
          </div>
        </>
      )}
    </div>
  );
}
