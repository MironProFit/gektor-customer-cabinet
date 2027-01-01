"use client";

import { Check, Info, MapPin, Package, Truck } from "lucide-react";
import { StatusPill, TONE_STYLES } from "@/components/status-pill";
import {
  DELIVERY_META,
  DELIVERY_STEPS,
  type DeliveryStatus,
  type StatusTone,
} from "@/lib/order-status";

interface DeliveryCardProps {
  status: DeliveryStatus | null;
}

const STEP_ICONS = {
  shipping: Package,
  in_transit: Truck,
  received: MapPin,
} as const;

function DeliveryStepIcon({
  state,
  tone,
  icon,
  index,
}: {
  state: "done" | "current" | "future";
  tone: StatusTone;
  icon: DeliveryStatus;
  index: number;
}) {
  if (state === "done") {
    return (
      <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-solid text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.8)]">
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
    );
  }
  if (state === "current") {
    const styles = TONE_STYLES[tone];
    const Icon = STEP_ICONS[icon];
    return (
      <span
        className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-paper text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.7)] ring-4 ring-step-ring ${styles.bar}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line-strong bg-paper text-[10px] font-extrabold text-muted">
      {index + 1}
    </span>
  );
}

export default function DeliveryCard({ status }: DeliveryCardProps) {
  const meta = status ? DELIVERY_META[status] : null;
  const current = meta ? meta.stepIndex : -1;

  return (
    <section
      id="delivery"
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="delivery-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`grid h-9 w-9 place-items-center rounded-xl border ${
              meta
                ? "border-brand-line bg-brand-soft text-brand"
                : "border-line bg-surface-soft text-muted"
            }`}
          >
            <Truck className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="delivery-title"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
            >
              Доставка
            </h2>
            <div className="mt-0.5 text-xs font-bold text-ink">
              {meta ? "Отслеживание заказа" : "Начнётся после оплаты"}
            </div>
          </div>
        </div>
        {meta ? (
          <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
        ) : (
          <span className="rounded-full border border-line bg-surface-soft px-2.5 py-1 text-[10px] font-extrabold text-muted">
            Ожидает оплаты
          </span>
        )}
      </div>

      <p className="mt-3.5 text-[12px] leading-relaxed text-ink-soft">
        {meta
          ? meta.description
          : "После оплаты здесь появится цепочка доставки: отправка, путь и получение. После получения можно оставить отзыв и оценку."}
      </p>

      <ol className="mt-4">
        {DELIVERY_STEPS.map((step, index) => {
          const state =
            index < current ? "done" : index === current ? "current" : "future";
          const lineDone = index < current;
          return (
            <li
              key={step.key}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {index < DELIVERY_STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute left-[15px] top-8 h-[calc(100%-24px)] w-[2px] rounded-full ${
                    lineDone ? "bg-brand/50" : "bg-line"
                  }`}
                />
              )}
              <DeliveryStepIcon
                state={state}
                tone={meta?.tone ?? "slate"}
                icon={step.key}
                index={index}
              />
              <div className="pt-1">
                <div
                  className={`text-xs font-bold ${
                    state === "future" ? "text-muted" : "text-ink"
                  }`}
                >
                  {step.label}
                </div>
                <div className="mt-0.5 text-[10px] text-muted">
                  {step.caption}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-line bg-surface-muted p-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <p className="text-[11px] leading-relaxed text-muted">
          {meta
            ? meta.hint
            : "Цепочка доставки: отправка → в пути → получено. После получения можно оставить отзыв и оценку."}
        </p>
      </div>
    </section>
  );
}
