import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { DIRECTORS } from "@jarvis/shared";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useJarvisStore } from "../../state/store";
import { useDashboardData } from "../../hooks/useDashboardData";
import { GlassPanel } from "../common/GlassPanel";
import { DataStateBadge } from "../dashboard/DataStateBadge";
import { NotConnectedPanel } from "../dashboard/panels/NotConnectedPanel";

/**
 * Director-specific content lives here; the conversation itself lives in the global
 * CommsDock (AppShell) so it never disappears when navigating between directors. This
 * page just scopes the dock to this director and shows what's really wired for them.
 */
export function DirectorPanel() {
  const { id } = useParams<{ id: string }>();
  const director = DIRECTORS.find((d) => d.id === id);
  const setActiveDirectorId = useJarvisStore((s) => s.setActiveDirectorId);
  const setCommsDockOpen = useJarvisStore((s) => s.setCommsDockOpen);
  const { snapshot } = useDashboardData();

  useEffect(() => {
    if (!director) return;
    setActiveDirectorId(director.id);
    setCommsDockOpen(true);
    return () => setActiveDirectorId(null);
  }, [director, setActiveDirectorId, setCommsDockOpen]);

  if (!director) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-white/50">
        <span>Diretor não encontrado.</span>
        <Link to="/agentes" className="text-jarvis-cyan hover:underline">
          Voltar
        </Link>
      </div>
    );
  }

  const relatedWorkflows =
    snapshot?.n8n.data?.workflows.filter((w) =>
      w.name.toLowerCase().includes(director.name.split(" ")[0].toLowerCase())
    ) ?? [];

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-center gap-3 border-b border-jarvis-border px-5 py-4">
        <Link to="/agentes" className="text-white/40 transition-colors hover:text-white">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-jarvis-cyan/30 bg-jarvis-cyan/10 text-xs font-semibold text-jarvis-cyanBright">
          {director.name.slice(0, 2)}
        </div>
        <div>
          <div className="font-display text-sm font-medium text-white">{director.name}</div>
          <div className="text-xs text-white/40">{director.title}</div>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full border border-jarvis-border bg-jarvis-surface px-3 py-1 text-[10px] uppercase tracking-wider text-white/50">
          <MessageSquare size={11} /> converse pelo dock à direita
        </span>
      </div>

      <div className="grid gap-4 p-5 md:grid-cols-2">
        <GlassPanel
          title="Workflow no n8n"
          action={<DataStateBadge status={snapshot?.n8n.status ?? "unavailable"} lastUpdated={snapshot?.n8n.lastUpdated ?? null} />}
        >
          {relatedWorkflows.length === 0 ? (
            <NotConnectedPanel reason="Nenhum workflow correspondente encontrado no snapshot atual do n8n" />
          ) : (
            <ul className="space-y-1.5 text-xs">
              {relatedWorkflows.map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-2 text-white/70">
                  <span className="truncate">{w.name.replace("[G-TECH AI OS] ", "")}</span>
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
          )}
        </GlassPanel>

        <GlassPanel title="Sobre este diretor">
          <p className="text-xs leading-relaxed text-white/60">
            Especialista de IA da Diretoria Executiva do G-TECH AI OS, acessível diretamente aqui ou via AURORA CORE
            ("fale com o {director.name.replace(" AI", "")}"). Perguntas enviadas pelo dock de conversa chegam com o
            contexto deste painel.
          </p>
        </GlassPanel>
      </div>
    </div>
  );
}
