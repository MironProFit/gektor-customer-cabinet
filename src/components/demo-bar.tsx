"use client";

import { FlaskConical, Lock } from "lucide-react";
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
  const processingStates = DEMO_STATES.filter(
    (state) => state.group === "processing",
  );
  const paymentStates = DEMO_STATES.filter(
    (state) => state.group === "payment",
  );
  const paymentAvailable = active.payment !== "not_invoiced";

  return (
    <section
      aria-label="Демонстрация состояний прототипа"
      className="rounded-[22px] border border-surface-demo bg-paper/85 px-3 py-3 shadow-card backdrop-blur sm:px-4"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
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

        <div className="flex flex-col gap-2.5 xl:items-end">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
            <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Этап обработки
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
              {processingStates.map((state) => {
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

          <div className="flex flex-wrap items-center gap-2">
            <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
              Оплата
            </span>
            {paymentStates.map((state) => {
              const selected = state.id === value;
              const disabled = !paymentAvailable && !selected;
              return (
                <button
                  key={state.id}
                  type="button"
                  onClick={() => onChange(state.id)}
                  disabled={disabled}
                  aria-pressed={selected}
                  title={
                    disabled
                      ? "Оплата откроется после финального предложения"
                      : undefined
                  }
                  className={`rounded-full border px-2.5 py-2 text-[11px] font-bold leading-tight transition sm:shrink-0 sm:px-3 sm:py-1.5 sm:text-xs ${
                    selected
                      ? "border-brand-solid bg-brand-solid text-white shadow-[0_6px_16px_-8px_rgba(14,111,92,0.8)]"
                      : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:bg-paper"
                  }`}
                >
                  {state.label}
                </button>
              );
            })}
            {!paymentAvailable && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted">
                <Lock className="h-3 w-3 shrink-0" />
                Оплата недоступна до финального предложения
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
