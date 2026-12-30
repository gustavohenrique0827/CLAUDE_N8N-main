import { useDashboardData } from "../hooks/useDashboardData";
import { N8nWorkflowsPanel } from "../components/dashboard/panels/N8nWorkflowsPanel";
import { AxisKpiPanel } from "../components/dashboard/panels/AxisKpiPanel";
import { WahaStatusPanel } from "../components/dashboard/panels/WahaStatusPanel";
import { LoadingPulse } from "../components/common/LoadingPulse";

/**
 * The full-detail counterpart to the home page's condensed stat row — same three real
 * sources (n8n/Axis/WAHA), no summarization. No trend charts: there's no time-series store
 * behind these numbers yet, so a sparkline here would be decorative fiction.
 */
export function AnalyticsPage() {
  const { snapshot, socketConnected } = useDashboardData();

  if (!socketConnected || !snapshot) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingPulse label="Conectando à Aurora..." />
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-1 gap-4 overflow-y-auto p-4 md:grid-cols-2 xl:grid-cols-3">
      <N8nWorkflowsPanel state={snapshot.n8n} />
      <AxisKpiPanel state={snapshot.axis} />
      <WahaStatusPanel state={snapshot.waha} />
    </div>
  );
}
