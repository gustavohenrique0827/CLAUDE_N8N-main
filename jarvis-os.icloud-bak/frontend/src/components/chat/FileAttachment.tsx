interface FileAttachmentProps {
  file: File;
  onRemove: () => void;
}

/**
 * v1 scope: local preview only. AURORA CORE's webhook doesn't yet accept binary input,
 * so honestly label this as "not sent" instead of silently dropping it or pretending
 * it was processed — see the plan's anti-fabrication rule.
 */
export function FileAttachment({ file, onRemove }: FileAttachmentProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-jarvis-amber/30 bg-jarvis-amber/10 px-2.5 py-1.5 text-xs text-jarvis-amber">
      <span className="max-w-[160px] truncate">{file.name}</span>
      <span className="text-jarvis-amber/70">(anexo — ainda não enviado à Aurora)</span>
      <button type="button" onClick={onRemove} className="text-jarvis-amber/70 hover:text-jarvis-amber">
        ×
      </button>
    </div>
  );
}
