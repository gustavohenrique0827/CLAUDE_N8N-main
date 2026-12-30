import { DIRECTORS } from "@jarvis/shared";
import type { N8nWorkflowSummary } from "@jarvis/shared";
import { GlassPanel } from "../components/common/GlassPanel";
import { DataStateBadge } from "../components/dashboard/DataStateBadge";
import { NotConnectedPanel } from "../components/dashboard/panels/NotConnectedPanel";
import { LoadingPulse } from "../components/common/LoadingPulse";
import { useDashboardData } from "../hooks/useDashboardData";

function classify(w: N8nWorkflowSummary): "Diretoria Executiva" | "Gerências" | "Robôs de Pesquisa" | "Outros" {
  const name = w.name.replace("[G-TECH AI OS] ", "");
  if (DIRECTORS.some((d) => d.name === name)) return "Diretoria Executiva";
  if (/ger[eê]ncia/i.test(name)) return "Gerências";
  if (/rob[oô] pesquisa/i.test(name)) return "Robôs de Pesquisa";
  return "Outros";
}

const GROUP_ORDER = ["Diretoria Executiva", "Gerências", "Robôs de Pesquisa", "Outros"] as const;

export function AutomacoesPage() {
  const { snapshot, socketConnected } = useDashboardData();

  if (!socketConnected || !snapshot) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingPulse label="Conectando à Aurora..." />
      </div>
    );
  }

  const { n8n } = snapshot;

  if (!n8n.data) {
    return (
      <div className="p-4">
        <GlassPanel title="Automações (n8n)" action={<DataStateBadge status={n8n.status} lastUpdated={n8n.lastUpdated} />}>
          <NotConnectedPanel reason={n8n.error ?? "Sem credencial de API do n8n configurada"} />
        </GlassPanel>
      </div>
    );
  }

  const groups = GROUP_ORDER.map((label) => ({
    label,
    workflows: n8n.data!.workflows.filter((w) => classify(w) === label),
  })).filter((g) => g.workflows.length > 0);

  return (
    <div className="h-full space-y-4 overflow-y-auto p-4">
      <div className="flex items-center gap-4">
        <div className="font-display text-lg text-white">Automações</div>
        <DataStateBadge status={n8n.status} lastUpdated={n8n.lastUpdated} />
        <span className="text-xs text-white/40">
          {n8n.data.activeCount} ativos · {n8n.data.inactiveCount} inativos · {n8n.data.workflows.length} no total
        </span>
      </div>

      {groups.map((group) => (
        <GlassPanel key={group.label} title={group.label}>
          <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {group.workflows.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-jarvis-border/40 bg-jarvis-surface px-3 py-2 text-xs"
              >
                <span className="truncate text-white/75">{w.name.replace("[G-TECH AI OS] ", "")}</span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] ${
                    w.active ? "bg-jarvis-green/15 text-jarvis-green" : "bg-white/5 text-white/30"
                  }`}
                >
                  {w.active ? "ativo" : "inativo"}
                </span>
              </li>
            ))}
          </ul>
        </GlassPanel>
      ))}
    </div>
  );
}
