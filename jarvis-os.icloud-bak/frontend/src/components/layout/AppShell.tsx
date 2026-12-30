import type { ReactNode } from "react";
import { TopBar } from "./TopBar";
import { SideNav } from "./SideNav";
import { HudOverlay } from "./HudOverlay";
import { CommsDock } from "./CommsDock";
import { useGlobalVoiceAgent } from "../../hooks/useGlobalVoiceAgent";

export function AppShell({ children }: { children: ReactNode }) {
  // Mounted once here, at the top of the whole authenticated app — survives comms
  // dock collapse and director-scope switches, which ChatPanel itself does not.
  const voice = useGlobalVoiceAgent();

  return (
    <div className="relative flex h-screen flex-col">
      <HudOverlay />
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <SideNav />
        <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
        <CommsDock voice={voice} />
      </div>
    </div>
  );
}
