import { useEffect } from "react";
import { EnergySphere } from "../components/sphere/EnergySphere";
import { TranscriptOverlay } from "../components/voice/TranscriptOverlay";
import { useJarvisStore } from "../state/store";

/**
 * Focus mode: AURORA CORE full-bleed, no dashboard chrome competing for attention. Distinct
 * from "/" (the command-center overview) — this is for when Gustavo just wants to talk to
 * the core, not look at metrics.
 */
export function AuroraPage() {
  const setActiveDirectorId = useJarvisStore((s) => s.setActiveDirectorId);
  const setCommsDockOpen = useJarvisStore((s) => s.setCommsDockOpen);

  useEffect(() => {
    setActiveDirectorId(null);
    setCommsDockOpen(true);
  }, [setActiveDirectorId, setCommsDockOpen]);

  return (
    <div className="relative h-full">
      <EnergySphere />
      <TranscriptOverlay />
    </div>
  );
}
