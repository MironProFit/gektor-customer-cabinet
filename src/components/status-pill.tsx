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
    pill: "bg-sky-soft text-sky border-[#c8dcf4]",
    dot: "bg-sky",
    soft: "bg-sky-soft",
    border: "border-[#c8dcf4]",
    text: "text-sky",
    bar: "bg-sky",
  },
  emerald: {
    pill: "bg-brand-soft text-brand border-[#bfe0d5]",
    dot: "bg-brand",
    soft: "bg-brand-soft",
    border: "border-[#bfe0d5]",
    text: "text-brand",
    bar: "bg-brand",
  },
  amber: {
    pill: "bg-amber-soft text-amber border-amber-line",
    dot: "bg-amber",
    soft: "bg-amber-soft",
    border: "border-amber-line",
    text: "text-amber",
    bar: "bg-amber",
  },
  rose: {
    pill: "bg-[#fcebf0] text-rose border-[#f0cbd6]",
    dot: "bg-rose",
    soft: "bg-[#fcebf0]",
    border: "border-[#f0cbd6]",
    text: "text-rose",
    bar: "bg-rose",
  },
  slate: {
    pill: "bg-[#eef1ed] text-ink-soft border-[#d8dfd8]",
    dot: "bg-[#7f8c85]",
    soft: "bg-[#f0f3ef]",
    border: "border-line-strong",
    text: "text-ink-soft",
    bar: "bg-[#8a9790]",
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
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold tracking-[-0.01em] ${styles.pill} ${className}`}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${styles.dot} ${pulse ? "status-dot-live" : ""}`}
      />
      {children}
    </span>
  );
}
