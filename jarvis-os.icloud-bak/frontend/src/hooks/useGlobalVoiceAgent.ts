import { useEffect, useRef } from "react";
import { useJarvisChat } from "./useJarvisChat";
import { useVoiceEngine } from "./useVoiceEngine";
import { useWakeWord } from "./useWakeWord";
import { useJarvisStore } from "../state/store";

/**
 * Owns the entire voice lifecycle (wake-word, push-to-talk, auto-speak) as a SINGLE
 * instance, mounted once at the app-shell level — not inside ChatPanel, which
 * unmounts whenever the comms dock is collapsed or the active director changes.
 * "Fica no sistema inteiro" — voice must survive both.
 */
export function useGlobalVoiceAgent() {
  const activeDirectorId = useJarvisStore((s) => s.activeDirectorId) ?? undefined;
  const { messages, sendMessage } = useJarvisChat();
  const lastSpokenIdRef = useRef<string | null>(null);

  const handleSend = (text: string) => sendMessage(text, activeDirectorId);

  const { startPushToTalk, stopPushToTalk, speak, interrupt, primeSpeech } = useVoiceEngine(handleSend);

  useWakeWord(() => startPushToTalk());

  // Speak newly arrived assistant responses automatically, regardless of whether the
  // comms dock is open or which page is on screen.
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant" || last.error) return;
    if (lastSpokenIdRef.current === last.id) return;
    lastSpokenIdRef.current = last.id;
    speak(last.content);
  }, [messages, speak]);

  const handleComposerSend = (text: string) => {
    primeSpeech();
    handleSend(text);
  };

  return { startPushToTalk, stopPushToTalk, interrupt, handleComposerSend };
}
