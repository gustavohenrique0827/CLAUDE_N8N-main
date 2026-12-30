import { Link } from "react-router-dom";
import { DirectorGrid } from "../components/directors/DirectorGrid";
import { useDashboardData } from "../hooks/useDashboardData";

export function AgentesPage() {
  const { snapshot } = useDashboardData();
  const workflows = snapshot?.n8n.data?.workflows ?? [];
  const gerenciasCount = workflows.filter((w) => /ger[eê]ncia/i.test(w.name)).length;
  const researchCount = workflows.filter((w) => /rob[oô] pesquisa/i.test(w.name)).length;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-jarvis-border px-5 py-4">
        <div className="font-display text-lg text-white">Diretoria Executiva</div>
        <span className="text-xs text-white/40">10 diretores — clique para conversar</span>
      </div>
      <DirectorGrid />
      {(gerenciasCount > 0 || researchCount > 0) && (
        <div className="border-t border-jarvis-border px-5 py-3 text-xs text-white/40">
          Camada tática também no ar: {gerenciasCount} gerências, {researchCount} robôs de pesquisa autônomos.{" "}
          <Link to="/automacoes" className="text-jarvis-cyan hover:underline">
            ver todos em Automações →
          </Link>
        </div>
      )}
    </div>
  );
}
