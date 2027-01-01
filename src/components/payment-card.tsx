"use client";

import { CreditCard, Info } from "lucide-react";
import { PAYMENT_META, type PaymentStatus } from "@/lib/order-status";
import { StatusPill, TONE_STYLES } from "@/components/status-pill";

interface PaymentCardProps {
  status: PaymentStatus;
}

export default function PaymentCard({ status }: PaymentCardProps) {
  const meta = PAYMENT_META[status];
  const tone = TONE_STYLES[meta.tone];

  return (
    <section
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="payment-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`grid h-9 w-9 place-items-center rounded-xl border ${tone.soft} ${tone.border} ${tone.text}`}
          >
            <CreditCard className="h-4 w-4" />
          </span>
          <div>
            <div
              id="payment-title"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
            >
              Оплата
            </div>
            <div className="mt-0.5 text-xs font-bold text-ink">
              Статус счёта
            </div>
          </div>
        </div>
        <StatusPill tone={meta.tone}>{meta.shortLabel}</StatusPill>
      </div>

      <p className="mt-3.5 text-[12px] leading-relaxed text-ink-soft">
        {meta.description}
      </p>

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-line bg-surface-muted p-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        <p className="text-[11px] leading-relaxed text-muted">
          Оплата и обработка заявки — разные процессы. Изменение статуса оплаты
          не сдвигает этапы подбора и наоборот.
        </p>
      </div>
    </section>
  );
}
