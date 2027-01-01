"use client";

import { Info, Truck } from "lucide-react";
import { StatusPill } from "@/components/status-pill";
import {
  DELIVERY_META,
  DELIVERY_STEPS,
  type DeliveryStatus,
} from "@/lib/order-status";
import type { ShipmentMode } from "@/lib/delivery";

interface DeliveryCardProps {
  status: DeliveryStatus | null;
  mode?: ShipmentMode | null;
}

export default function DeliveryCard({
  status,
  mode = null,
}: DeliveryCardProps) {
  const meta = status ? DELIVERY_META[status] : null;
  const isPartial = mode === "partial";

  const headerTitle = !meta
    ? "Начнётся после оплаты"
    : !mode
      ? "Выберите способ отправки"
      : isPartial
        ? "Доставка по частям"
        : "Отслеживание заказа";

  const description = !meta
    ? "После оплаты здесь появится цепочка доставки: отправка, путь и получение. После получения можно оставить отзыв и оценку."
    : !mode
      ? "Оплата получена. Выберите способ отправки в карточке статуса — одним местом или по частям. После выбора здесь появится отслеживание."
      : isPartial
        ? status === "shipping"
          ? "Заказ отправляется по частям по мере поступления на склад."
          : status === "in_transit"
            ? "Части заказа переданы в доставку и находятся в пути."
            : "Все части заказа доставлены и получены."
        : meta.description;

  const hint = !meta
    ? "Цепочка доставки: отправка → в пути → получено. После получения можно оставить отзыв и оценку."
    : !mode
      ? "Выберите способ отправки в карточке статуса — после этого здесь появится отслеживание."
      : isPartial
        ? "Статусы частей и их состав — в блоке «Детали доставки» в основной карточке."
        : meta.hint;

  return (
    <section
      id="delivery"
      data-delivery-mode={mode ?? "unset"}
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
              {headerTitle}
            </div>
          </div>
        </div>
        {meta && mode ? (
          <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
        ) : meta && !mode ? (
          <StatusPill tone="amber">Нужен выбор</StatusPill>
        ) : (
          <span className="rounded-full border border-line bg-surface-soft px-2.5 py-1 text-[10px] font-extrabold text-muted">
            Ожидает оплаты
          </span>
        )}
      </div>

      <p className="mt-3.5 text-[12px] leading-relaxed text-ink-soft">
        {description}
      </p>

      {!meta && (
        <ol className="mt-4 grid grid-cols-3 gap-2">
          {DELIVERY_STEPS.map((step, index) => (
            <li
              key={step.key}
              className="rounded-xl border border-line bg-surface-muted p-2.5"
            >
              <div className="text-[10px] font-extrabold text-muted/70">
                {index + 1}
              </div>
              <div className="mt-1 text-[11px] font-bold text-ink-soft">
                {step.label}
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-line bg-surface-muted p-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <p className="text-[11px] leading-relaxed text-muted">{hint}</p>
      </div>
    </section>
  );
}
