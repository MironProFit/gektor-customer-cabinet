"use client";

import { FlaskConical } from "lucide-react";
import {
  DEMO_STATES,
  getDemoState,
  type DemoStateId,
} from "@/lib/order-status";

interface DemoBarProps {
  value: DemoStateId;
  onChange: (value: DemoStateId) => void;
}

export default function DemoBar({ value, onChange }: DemoBarProps) {
  const active = getDemoState(value);

  return (
    <section
      aria-label="Демонстрация состояний прототипа"
      className="rounded-[22px] border border-surface-demo bg-paper/85 px-3 py-3 shadow-card backdrop-blur sm:px-4"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-soft text-amber ring-1 ring-amber-line">
            <FlaskConical className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber">
              Демо-режим · {active.label}
            </div>
            <p className="mt-0.5 text-[12px] leading-relaxed text-muted sm:text-xs">
              {active.hint}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap xl:justify-end">
          {DEMO_STATES.map((state) => {
            const selected = state.id === value;
            return (
              <button
                key={state.id}
                type="button"
                onClick={() => onChange(state.id)}
                aria-pressed={selected}
                className={`rounded-full border px-2.5 py-2 text-[11px] font-bold leading-tight transition sm:shrink-0 sm:px-3 sm:py-1.5 sm:text-xs ${
                  selected
                    ? "border-brand-solid bg-brand-solid text-white shadow-[0_6px_16px_-8px_rgba(14,111,92,0.8)]"
                    : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover"
                }`}
              >
                {state.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
