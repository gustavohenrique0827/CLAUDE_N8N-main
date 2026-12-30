import { Brain } from "lucide-react";
import { GlassPanel } from "../components/common/GlassPanel";

/**
 * Honest roadmap page, not a stub pretending to work: the Aurora Memory System (long-term
 * memory via Supabase + pgvector, 6 categories, semantic search) is specced but blocked on
 * deciding which Supabase project hosts it — see [[gtech-jarvis-roadmap]]. Nothing here
 * should imply memory is already being captured.
 */
export function MemoriaPage() {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <GlassPanel className="max-w-md text-center" title="Memória">
        <Brain size={28} className="mx-auto mb-3 text-white/25" strokeWidth={1.5} />
        <p className="text-sm text-white/60">
          O sistema de memória de longo prazo da Aurora (individual, compartilhada, episódica) ainda não está
          conectado.
        </p>
        <p className="mt-2 text-xs text-white/35">
          Especificado, mas bloqueado até decidir qual projeto Supabase vai hospedar essas tabelas — para não
          misturar memória interna da G-TECH com dados de cliente. Cada agente hoje opera sem memória entre
          chamadas, como já é disclosed no system prompt de cada um.
        </p>
      </GlassPanel>
    </div>
  );
}
