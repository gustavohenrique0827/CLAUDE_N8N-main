import { useRef, useState } from "react";
import { MicButton } from "../voice/MicButton";
import { VoiceSupportGate } from "../voice/VoiceSupportGate";
import { FileAttachment } from "./FileAttachment";
import { useJarvisStore } from "../../state/store";

interface ChatComposerProps {
  onSend: (message: string) => void;
  startPushToTalk: () => void;
  stopPushToTalk: () => void;
  interrupt: () => void;
}

export function ChatComposer({ onSend, startPushToTalk, stopPushToTalk, interrupt }: ChatComposerProps) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSpeaking = useJarvisStore((s) => s.isSpeaking);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  };

  const handleMicStart = () => {
    if (isSpeaking) interrupt();
    startPushToTalk();
  };

  return (
    <div className="border-t border-jarvis-border bg-jarvis-panel/80 p-3 backdrop-blur-md">
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((file, idx) => (
            <FileAttachment key={`${file.name}-${idx}`} file={file} onRemove={() => setAttachments((a) => a.filter((_, i) => i !== idx))} />
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-jarvis-border bg-jarvis-panel text-white/60 hover:border-jarvis-cyan/60 hover:text-white"
          aria-label="Anexar arquivo"
        >
          +
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) setAttachments((a) => [...a, ...Array.from(e.target.files!)]);
            e.target.value = "";
          }}
        />

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          rows={1}
          placeholder="Fale com a Aurora..."
          className="max-h-32 flex-1 resize-none rounded-2xl border border-jarvis-border bg-black/20 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-jarvis-cyan/60 focus:outline-none"
        />

        <VoiceSupportGate>
          <MicButton onStart={handleMicStart} onStop={stopPushToTalk} />
        </VoiceSupportGate>

        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-jarvis-cyan/40 bg-jarvis-cyan/15 text-jarvis-cyanBright transition-opacity disabled:opacity-30"
          aria-label="Enviar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
