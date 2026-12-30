import type { HTMLAttributes, ReactNode } from "react";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string;
  action?: ReactNode;
}

export function GlassPanel({ children, title, action, className = "", ...rest }: GlassPanelProps) {
  return (
    <div
      className={`rounded-2xl border border-jarvis-border bg-jarvis-panel/70 shadow-glowSoft backdrop-blur-md ${className}`}
      {...rest}
    >
      {title && (
        <div className="flex items-center justify-between border-b border-jarvis-border/70 px-4 py-2.5">
          <h3 className="text-xs font-medium uppercase tracking-wider text-white/60">{title}</h3>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}
