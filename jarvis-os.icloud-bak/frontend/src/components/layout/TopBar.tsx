import { useEffect, useState } from "react";
import { Bell, Search, LogOut } from "lucide-react";
import { api } from "../../lib/api";
import { useJarvisStore } from "../../state/store";
import { useDashboardData } from "../../hooks/useDashboardData";
import { CommandPalette } from "./CommandPalette";

const DATE_FMT = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long" });

/**
 * Every stat here is either computed client-side (clock/date) or read straight from the
 * DataState snapshot (system status, agent count) — no CPU/memory/weather gauges, because
 * nothing in this stack produces those numbers for real and DataState<T> forbids inventing
 * one just to fill a HUD slot (see .claude/context/design-system.md).
 */
export function TopBar() {
  const [clock, setClock] = useState(() => new Date());
  const [paletteOpen, setPaletteOpen] = useState(false);
  const setAuthenticated = useJarvisStore((s) => s.setAuthenticated);
  const socketConnected = useJarvisStore((s) => s.socketConnected);
  const { snapshot } = useDashboardData();

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleLogout = async () => {
    await api.logout().catch(() => undefined);
    setAuthenticated(false);
  };

  const n8n = snapshot?.n8n;
  const totalAgents = n8n?.data ? n8n.data.activeCount + n8n.data.inactiveCount : null;
  const systemLabel = !socketConnected ? "Reconectando" : n8n?.status === "error" ? "Degradado" : "Online";
  const systemColor = !socketConnected ? "bg-jarvis-red" : n8n?.status === "error" ? "bg-jarvis-amber" : "bg-jarvis-green";

  return (
    <header className="relative z-50 flex items-center justify-between border-b border-jarvis-border px-5 py-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="relative h-3 w-3">
            <span className="absolute inset-0 rounded-full bg-jarvis-cyanBright shadow-glow" />
            <span className="absolute inset-0 animate-breathe rounded-full bg-jarvis-cyanBright" />
          </div>
          <span className="font-display text-sm font-semibold tracking-[0.2em] text-white">AURORA</span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/30">G-TECH AI OS · v3</span>
        </div>

        <div className="hidden items-center gap-3 border-l border-jarvis-border pl-4 md:flex">
          <HudStat label="Sistema" value={systemLabel} dot={systemColor} />
          <HudStat
            label="Agentes"
            value={totalAgents !== null ? `${n8n!.data!.activeCount}/${totalAgents}` : "—"}
            dot={totalAgents ? "bg-jarvis-cyan" : "bg-white/20"}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="hidden items-center gap-2 rounded-full border border-jarvis-border bg-jarvis-surface px-4 py-1.5 text-xs text-white/40 transition-colors hover:border-jarvis-cyan/40 hover:text-white/70 lg:flex"
      >
        <Search size={13} />
        Buscar módulo, diretor...
        <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-white/30">⌘K</kbd>
      </button>

      <div className="flex items-center gap-4">
        <div className="hidden flex-col items-end leading-tight sm:flex">
          <span className="font-mono text-xs text-white/70">{clock.toLocaleTimeString("pt-BR")}</span>
          <span className="text-[10px] capitalize text-white/30">{DATE_FMT.format(clock)}</span>
        </div>

        <button
          type="button"
          title="Nenhuma notificação configurada ainda"
          className="relative text-white/40 transition-colors hover:text-white/70"
        >
          <Bell size={16} />
        </button>

        <div className="flex items-center gap-2 border-l border-jarvis-border pl-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-jarvis-cyan/30 bg-jarvis-cyan/10 text-[11px] font-semibold text-jarvis-cyanBright">
            GH
          </div>
          <div className="hidden leading-tight md:block">
            <div className="text-xs font-medium text-white">Gustavo Henrique</div>
            <div className="text-[10px] text-white/30">CEO &amp; Founder</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sair"
            className="ml-1 text-white/30 transition-colors hover:text-jarvis-red"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  );
}

function HudStat({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="flex items-center gap-1.5 font-mono text-[11px]">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span className="text-white/30">{label}</span>
      <span className="text-white/70">{value}</span>
    </div>
  );
}
