import type { ReactNode } from "react";
import type { StatusTone } from "@/lib/order-status";

export const TONE_STYLES: Record<
  StatusTone,
  {
    pill: string;
    dot: string;
    soft: string;
    border: string;
    text: string;
    bar: string;
  }
> = {
  sky: {
    pill: "bg-sky-soft text-sky border-sky-line",
    dot: "bg-sky",
    soft: "bg-sky-soft",
    border: "border-sky-line",
    text: "text-sky",
    bar: "bg-sky-solid",
  },
  emerald: {
    pill: "bg-brand-soft text-brand border-brand-line",
    dot: "bg-brand",
    soft: "bg-brand-soft",
    border: "border-brand-line",
    text: "text-brand",
    bar: "bg-brand-solid",
  },
  amber: {
    pill: "bg-amber-soft text-amber border-amber-line",
    dot: "bg-amber",
    soft: "bg-amber-soft",
    border: "border-amber-line",
    text: "text-amber",
    bar: "bg-amber-solid",
  },
  rose: {
    pill: "bg-rose-soft text-rose border-rose-line",
    dot: "bg-rose",
    soft: "bg-rose-soft",
    border: "border-rose-line",
    text: "text-rose",
    bar: "bg-rose-solid",
  },
  slate: {
    pill: "bg-slate-soft text-ink-soft border-slate-line",
    dot: "bg-slate-dot",
    soft: "bg-slate-soft",
    border: "border-slate-line",
    text: "text-ink-soft",
    bar: "bg-slate-solid",
  },
};

interface StatusPillProps {
  tone: StatusTone;
  children: ReactNode;
  pulse?: boolean;
  className?: string;
}

export function StatusPill({
  tone,
  children,
  pulse = false,
  className = "",
}: StatusPillProps) {
  const styles = TONE_STYLES[tone];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold tracking-[-0.01em] transition-colors duration-300 ${styles.pill} ${className}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${styles.dot} ${pulse ? "status-dot-live" : ""}`}
      />
      {children}
    </span>
  );
}
