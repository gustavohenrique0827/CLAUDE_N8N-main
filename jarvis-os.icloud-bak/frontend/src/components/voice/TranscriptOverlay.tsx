import { AnimatePresence, motion } from "framer-motion";
import { useJarvisStore } from "../../state/store";

export function TranscriptOverlay() {
  const isListening = useJarvisStore((s) => s.isListening);
  const interimTranscript = useJarvisStore((s) => s.interimTranscript);

  return (
    <AnimatePresence>
      {isListening && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="pointer-events-none absolute bottom-24 left-1/2 w-full max-w-md -translate-x-1/2 px-4 text-center text-sm text-white/70"
        >
          {interimTranscript || "Ouvindo..."}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
