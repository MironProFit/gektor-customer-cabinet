"use client";

import { ChevronRight, FlaskConical, GitBranch, Lock } from "lucide-react";
import {
  DELIVERY_META,
  DELIVERY_STEPS,
  DEMO_STATES,
  getDemoState,
  type DeliveryStatus,
  type DemoStateId,
} from "@/lib/order-status";

interface DemoBarProps {
  value: DemoStateId;
  onChange: (value: DemoStateId) => void;
  deliveryStatus: DeliveryStatus;
  onDeliveryChange: (value: DeliveryStatus) => void;
  hintOverride?: string | null;
}

function controlClass(selected: boolean) {
  return `rounded-full border px-3 py-2 text-xs font-bold leading-tight transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-300 ease-[cubic-bezier(0.22,0.8,0.28,1)] active:scale-[0.98] ${
    selected
      ? "border-brand-solid bg-brand-solid text-white shadow-[0_6px_16px_-8px_rgba(14,111,92,0.8)]"
      : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-line disabled:hover:bg-paper"
  }`;
}

export default function DemoBar({
  value,
  onChange,
  deliveryStatus,
  onDeliveryChange,
  hintOverride = null,
}: DemoBarProps) {
  const active = getDemoState(value);
  const receivedState = DEMO_STATES.find((state) => state.id === "received");
  const selectionStates = DEMO_STATES.filter(
    (state) => state.id === "processing" || state.id === "action_required",
  );
  const offerReadyState = DEMO_STATES.find(
    (state) => state.id === "offer_ready",
  );
  const paymentStates = DEMO_STATES.filter(
    (state) => state.group === "payment",
  );
  const paymentAvailable = active.payment !== "not_invoiced";
  const deliveryAvailable = active.payment === "paid";
  const activeDelivery = deliveryAvailable
    ? DELIVERY_META[deliveryStatus]
    : null;
  const headerKey = `${value}|${deliveryAvailable ? deliveryStatus : "locked"}|${hintOverride ?? ""}`;

  const lockHint = !paymentAvailable
    ? "Оплата и доставка откроются после финального предложения"
    : !deliveryAvailable
      ? "Доставка начнётся после оплаты"
      : null;

  return (
    <section
      aria-label="Демонстрация состояний прототипа"
      className="rounded-[22px] border border-surface-demo bg-paper/85 px-3 py-3 shadow-card backdrop-blur sm:px-4"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-soft text-amber ring-1 ring-amber-line">
          <FlaskConical className="h-4 w-4" />
        </span>
        <div key={headerKey} className="min-w-0 animate-content-swap">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber">
            Демо-режим · {active.label}
            {activeDelivery ? ` · ${activeDelivery.label}` : ""}
          </div>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted sm:text-xs">
            {activeDelivery ? activeDelivery.hint : (hintOverride ?? active.hint)}
          </p>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5">
        {receivedState && (
          <button
            type="button"
            onClick={() => onChange(receivedState.id)}
            aria-pressed={receivedState.id === value}
            className={controlClass(receivedState.id === value)}
          >
            {receivedState.label}
          </button>
        )}

        <ChevronRight
          aria-hidden="true"
          className="mx-0.5 h-3.5 w-3.5 shrink-0 text-line-strong"
        />

        <div
          role="group"
          aria-label="Этап подбора: «Подбираем товары» или «Нужно уточнение»"
          title="«Нужно уточнение» — ветка внутри этапа «Подбираем товары», а не следующий шаг"
          data-demo-stage="selection"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-[22px] border border-dashed border-line-strong bg-surface-muted p-1"
        >
          <span className="inline-flex items-center gap-1 pl-2 pr-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
            <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
            Один этап
          </span>
          {selectionStates.map((state) => {
            const selected = state.id === value;
            return (
              <button
                key={state.id}
                type="button"
                onClick={() => onChange(state.id)}
                aria-pressed={selected}
                className={controlClass(selected)}
              >
                {state.label}
              </button>
            );
          })}
        </div>

        <ChevronRight
          aria-hidden="true"
          className="mx-0.5 h-3.5 w-3.5 shrink-0 text-line-strong"
        />

        {offerReadyState && (
          <button
            type="button"
            onClick={() => onChange(offerReadyState.id)}
            aria-pressed={offerReadyState.id === value}
            className={controlClass(offerReadyState.id === value)}
          >
            {offerReadyState.label}
          </button>
        )}

        <ChevronRight
          aria-hidden="true"
          className="mx-0.5 h-3.5 w-3.5 shrink-0 text-line-strong"
        />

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
              className={controlClass(selected)}
            >
              {state.label}
            </button>
          );
        })}

        <ChevronRight
          aria-hidden="true"
          className="mx-0.5 h-3.5 w-3.5 shrink-0 text-line-strong"
        />

        {DELIVERY_STEPS.map((step) => {
          const selected = deliveryAvailable && step.key === deliveryStatus;
          const disabled = !deliveryAvailable;
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onDeliveryChange(step.key)}
              disabled={disabled}
              aria-pressed={selected}
              title={
                disabled ? "Доставка начнётся после оплаты" : undefined
              }
              className={controlClass(selected)}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      {lockHint && (
        <div
          key={lockHint}
          className="mt-2.5 flex animate-content-swap items-center gap-1.5 text-[10px] font-medium text-muted"
        >
          <Lock className="h-3 w-3 shrink-0" />
          {lockHint}
        </div>
      )}
    </section>
  );
}
