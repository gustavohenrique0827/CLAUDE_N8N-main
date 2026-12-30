import { LogOut, ExternalLink } from "lucide-react";
import { GlassPanel } from "../components/common/GlassPanel";
import { api } from "../lib/api";
import { useJarvisStore } from "../state/store";

/**
 * Deliberately minimal: there's no backend endpoint yet to read/write config safely (and
 * per project rule, secrets never reach the frontend anyway — see .claude/context/stack.md),
 * so this is informational links + the one real action (logout), not a settings form that
 * would fake having more control than the system actually exposes today.
 */
export function ConfiguracoesPage() {
  const setAuthenticated = useJarvisStore((s) => s.setAuthenticated);

  const handleLogout = async () => {
    await api.logout().catch(() => undefined);
    setAuthenticated(false);
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 overflow-y-auto p-4">
      <GlassPanel title="Sessão">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white/80">Gustavo Henrique</div>
            <div className="text-xs text-white/35">Sessão única, token compartilhado (sem multiusuário)</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full border border-jarvis-border px-3.5 py-1.5 text-xs text-white/60 transition-colors hover:border-jarvis-red/50 hover:text-jarvis-red"
          >
            <LogOut size={13} /> sair
          </button>
        </div>
      </GlassPanel>

      <GlassPanel title="Instâncias conectadas">
        <ul className="space-y-2 text-xs">
          <li className="flex items-center justify-between">
            <span className="text-white/60">n8n</span>
            <a
              href="https://automacao-target-n8n.vr4mar.easypanel.host"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-jarvis-cyan hover:underline"
            >
              abrir <ExternalLink size={11} />
            </a>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-white/60">WAHA (WhatsApp)</span>
            <a
              href="https://automacao-target-waha.vr4mar.easypanel.host"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-jarvis-cyan hover:underline"
            >
              abrir <ExternalLink size={11} />
            </a>
          </li>
        </ul>
      </GlassPanel>

      <GlassPanel title="Sobre">
        <div className="space-y-1 text-xs text-white/40">
          <div>AURORA — G-TECH AI OS v3</div>
          <div>Tema: escuro (padrão único, sem alternância — ver .claude/context/design-system.md)</div>
        </div>
      </GlassPanel>
    </div>
  );
}
