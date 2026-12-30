import { Workflow, Users, Wallet, ListChecks, MessageCircle } from "lucide-react";
import { EnergySphere } from "../components/sphere/EnergySphere";
import { TranscriptOverlay } from "../components/voice/TranscriptOverlay";
import { StatTile } from "../components/dashboard/StatTile";
import { AgentRosterPanel } from "../components/dashboard/AgentRosterPanel";
import { SystemStatusPanel } from "../components/dashboard/SystemStatusPanel";
import { QuickAccessGrid } from "../components/dashboard/QuickAccessGrid";
import { LoadingPulse } from "../components/common/LoadingPulse";
import { useDashboardData } from "../hooks/useDashboardData";

function axisCount(counts: { table: string; count: number }[] | undefined, table: string) {
  return counts?.find((c) => c.table === table)?.count ?? null;
}

/**
 * "Central de Comando" — merges what used to be two separate routes (Home + Dashboard)
 * into the one persistent command-center view the product spec asks for. Every number here
 * is a StatTile bound to a real DataState; there is no code path that renders a fabricated
 * revenue/pipeline/lead figure (see .claude/context/design-system.md).
 */
export function HomePage() {
  const { snapshot, socketConnected } = useDashboardData();

  if (!socketConnected || !snapshot) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingPulse label="Conectando à Aurora..." />
      </div>
    );
  }

  const axis = snapshot.axis;
  const n8n = snapshot.n8n;

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile
          label="Workflows ativos"
          icon={Workflow}
          value={n8n.data ? n8n.data.activeCount : null}
          status={n8n.status}
          hint={n8n.data ? `${n8n.data.inactiveCount} inativos` : undefined}
          href="/automacoes"
        />
        <StatTile
          label="Leads (Axis)"
          icon={Users}
          value={axisCount(axis.data?.counts, "leads")}
          status={axis.status}
          href="/crm"
        />
        <StatTile
          label="Clientes (Axis)"
          icon={Users}
          value={axisCount(axis.data?.counts, "clientes")}
          status={axis.status}
          href="/crm"
        />
        <StatTile
          label="Lançamentos financeiros"
          icon={Wallet}
          value={axisCount(axis.data?.counts, "finance_entries")}
          status={axis.status}
          href="/directors/cfo"
        />
        <StatTile
          label="Tarefas de sprint"
          icon={ListChecks}
          value={axisCount(axis.data?.counts, "dev_sprint_tasks")}
          status={axis.status}
          href="/directors/coo"
        />
        <StatTile
          label="WhatsApp"
          icon={MessageCircle}
          value={snapshot.waha.data?.status === "WORKING" ? "conectado" : snapshot.waha.data?.status ?? null}
          status={snapshot.waha.status}
        />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="relative min-h-[320px] overflow-hidden rounded-2xl border border-jarvis-border bg-jarvis-panel/40">
          <EnergySphere />
          <TranscriptOverlay />
        </div>
        <div className="flex flex-col gap-4">
          <AgentRosterPanel state={n8n} compact />
          <SystemStatusPanel snapshot={snapshot} />
        </div>
      </div>

      <QuickAccessGrid snapshot={snapshot} />
    </div>
  );
}
