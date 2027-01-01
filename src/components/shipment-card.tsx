"use client";

import { Info, Package, Truck } from "lucide-react";

export type ShipmentMode = "single" | "partial";

interface ShipmentCardProps {
  mode: ShipmentMode;
  onChange: (mode: ShipmentMode) => void;
}

const OPTIONS = [
  {
    id: "single",
    title: "Одним местом",
    short: "Только после поступления всех позиций на склад",
    description:
      "Все позиции собираются на складе и отправляются одной отгрузкой. Ждём поступления всех позиций на склад.",
    icon: Truck,
  },
  {
    id: "partial",
    title: "По частям",
    short: "По мере поступления на склад",
    description:
      "Каждая позиция отправляется, как только поступает на склад. Остальные уходят следующими отгрузками.",
    icon: Package,
  },
] as const;

export default function ShipmentCard({ mode, onChange }: ShipmentCardProps) {
  const active = OPTIONS.find((option) => option.id === mode) ?? OPTIONS[0];

  return (
    <section
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="shipment-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand-line bg-brand-soft text-brand">
            <Truck className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="shipment-title"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
            >
              Отгрузка
            </h2>
            <div className="mt-0.5 text-xs font-bold text-ink">
              Способ отправки
            </div>
          </div>
        </div>
        <span className="rounded-full border border-line bg-surface-soft px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
          Демо
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Способ отгрузки"
        className="mt-4 grid gap-2"
      >
        {OPTIONS.map((option) => {
          const selected = option.id === mode;
          const Icon = option.icon;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.id)}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                selected
                  ? "border-brand-line bg-brand-soft"
                  : "border-line bg-paper hover:border-line-strong hover:bg-surface-hover"
              }`}
            >
              <span
                className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border ${
                  selected
                    ? "border-brand-line bg-paper text-brand"
                    : "border-line bg-surface-icon text-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-extrabold ${
                      selected ? "text-brand-ink" : "text-ink"
                    }`}
                  >
                    {option.title}
                  </span>
                  {selected && (
                    <span className="rounded-full border border-brand-line bg-paper px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-brand">
                      Выбрано
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold text-muted">
                  {option.short}
                </span>
                <span className="mt-1.5 block text-[11px] leading-relaxed text-ink-soft">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-line bg-surface-muted p-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <p className="text-[11px] leading-relaxed text-muted">
          {active.id === "single"
            ? "Одна отгрузка возможна только после того, как все позиции поступят на склад. Отправка стартует после оплаты заказа."
            : "Позиции отправляются по мере поступления на склад. Оставшиеся позиции уйдут следующими отгрузками после оплаты."}
        </p>
      </div>
    </section>
  );
}
