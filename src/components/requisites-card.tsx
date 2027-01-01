"use client";

import { Building2, Info, Mail, MapPin } from "lucide-react";
import type { Payer } from "@/lib/order-data";

interface RequisitesCardProps {
  payer: Payer;
}

export default function RequisitesCard({ payer }: RequisitesCardProps) {
  return (
    <section
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="requisites-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface-icon text-brand ring-1 ring-line">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="requisites-title"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
            >
              Реквизиты
            </h2>
            <div className="mt-0.5 text-xs font-bold text-ink">
              Покупатель / плательщик
            </div>
          </div>
        </div>
        <span className="rounded-full border border-line bg-surface-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
          Учебные
        </span>
      </div>

      <div className="mt-4">
        <div className="text-sm font-extrabold leading-snug tracking-[-0.02em] text-ink">
          {payer.name}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
              ИНН
            </div>
            <div className="mt-1 font-mono text-[12px] font-semibold tabular-nums text-ink">
              {payer.inn}
            </div>
          </div>
          <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
              КПП
            </div>
            <div className="mt-1 font-mono text-[12px] font-semibold tabular-nums text-ink">
              {payer.kpp}
            </div>
          </div>
        </div>

        <div className="mt-2.5 space-y-2.5 text-[12px] leading-relaxed">
          <div className="flex gap-2.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
            <span className="text-ink-soft">{payer.address}</span>
          </div>
          <div className="flex gap-2.5">
            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
            <a
              href={`mailto:${payer.email}`}
              className="font-semibold text-brand hover:underline"
            >
              {payer.email}
            </a>
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2.5 rounded-2xl border border-amber-line bg-amber-soft p-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
        <p className="text-[11px] leading-relaxed text-amber-ink">
          {payer.note}
        </p>
      </div>
    </section>
  );
}
