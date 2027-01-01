"use client";

import { Download, FileText, Info, Lock } from "lucide-react";
import AnimatedNumber from "@/components/animated-number";
import { assetPath, formatMoney, type InvoiceInfo } from "@/lib/order-data";

interface SummaryCardProps {
  showOffers: boolean;
  showInvoice: boolean;
  totalAmount: number;
  matchedCount: number;
  totalCount: number;
  pendingCount: number;
  invoice: InvoiceInfo;
  isPaid?: boolean;
  isCompleted?: boolean;
}

export default function SummaryCard({
  showOffers,
  showInvoice,
  totalAmount,
  matchedCount,
  totalCount,
  pendingCount,
  invoice,
  isPaid = false,
  isCompleted = false,
}: SummaryCardProps) {
  const progress = Math.round((matchedCount / Math.max(totalCount, 1)) * 100);
  const isPreliminary = showOffers && pendingCount > 0;
  const summaryNoteKey = !showOffers
    ? "waiting"
    : isPreliminary
      ? "preliminary"
      : "final";

  return (
    <section
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="summary-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div
            id="summary-title"
            className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
          >
            Итог по заявке
          </div>
          <div className="mt-1 text-[11px] font-semibold text-muted">
            {showOffers
              ? `По ${matchedCount} подобранным позициям`
              : "Пока не рассчитан"}
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold transition-colors duration-300 ${
            showOffers && pendingCount > 0
              ? "border-amber-line bg-amber-soft text-amber"
              : showOffers
                ? "border-brand-line bg-brand-soft text-brand"
                : "border-line bg-surface-chip text-muted"
          }`}
        >
          {isPreliminary
            ? "Предварительный"
            : showOffers
              ? "Финальный"
              : "Ожидает подбора"}
        </span>
      </div>

      <div className="mt-3 flex items-end gap-2">
        <div className="text-[38px] font-extrabold leading-none tracking-[-0.055em] tabular-nums text-ink sm:text-[42px]">
          <AnimatedNumber
            value={showOffers ? totalAmount : 0}
            format={(value) => (showOffers ? formatMoney(value) : "—")}
          />
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
          <span className="text-muted">Подобрано позиций</span>
          <span className="tabular-nums text-ink">
            {showOffers ? `${matchedCount} из ${totalCount}` : `0 из ${totalCount}`}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-track">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${showOffers ? progress : 0}%` }}
          />
        </div>
      </div>

      <div key={summaryNoteKey} className="animate-content-swap">
        {showOffers && pendingCount > 0 ? (
          <div className="mt-4 flex gap-2.5 rounded-2xl border border-amber-line bg-amber-soft p-3.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            <p className="text-[11px] leading-relaxed text-amber-ink">
              <span className="font-bold text-amber">Итог предварительный.</span>{" "}
              Позиция №10 ещё подбирается и не входит в сумму — после её подбора
              стоимость может измениться.
            </p>
          </div>
        ) : showOffers ? (
          <div className="mt-4 flex gap-2.5 rounded-2xl border border-brand-line bg-brand-soft p-3.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <p className="text-[11px] leading-relaxed text-brand-ink">
              Все позиции закрыты, стоимость зафиксирована.
            </p>
          </div>
        ) : (
          <div className="mt-4 flex gap-2.5 rounded-2xl border border-line bg-surface-soft p-3.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            <p className="text-[11px] leading-relaxed text-muted">
              Менеджер проверяет список. Цены, сроки и счёт появятся после начала
              подбора.
            </p>
          </div>
        )}
      </div>

      {!isCompleted && (
        <div
          data-summary-document="true"
          className="mt-5 border-t border-line pt-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-surface-icon text-brand ring-1 ring-line">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  Документ
                </div>
                <div className="text-xs font-bold text-ink">{invoice.number}</div>
              </div>
            </div>
            <span className="rounded-full border border-line bg-surface-soft px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-muted">
              PDF
            </span>
          </div>

          {showInvoice ? (
            <>
              <a
                href={assetPath(invoice.url)}
                download={invoice.filename}
                data-summary-invoice-link="true"
                className={`group flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition active:scale-[0.99] ${
                  isPaid
                    ? "border border-brand-line bg-paper text-brand-ink hover:bg-brand-soft"
                    : "bg-brand-solid text-white shadow-[0_14px_28px_-18px_rgba(14,111,92,0.9)] hover:bg-brand-solid-hover"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-xl ${
                      isPaid ? "bg-brand-soft text-brand" : "bg-white/15"
                    }`}
                  >
                    <Download className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-xs font-extrabold">
                      {isPreliminary
                        ? "Скачать предварительный расчёт"
                        : "Скачать счёт PDF"}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10px] font-medium ${
                        isPaid ? "text-muted" : "text-white/75"
                      }`}
                    >
                      {isPaid
                        ? "Оплачен (демо) · документ для бухгалтерии"
                        : isPreliminary
                          ? "Предварительный расчёт · не для оплаты"
                          : "Учебный счёт · демо-оплата"}
                    </span>
                  </span>
                </span>
                <span
                  className={`text-lg leading-none transition group-hover:translate-x-0.5 ${
                    isPaid ? "text-brand" : "text-white/80"
                  }`}
                >
                  →
                </span>
              </a>
              <p className="mt-2.5 text-[10px] leading-relaxed text-muted">
                {isPreliminary
                  ? "Документ предварительный: позиция №10 в него не входит. Финальный счёт появится после завершения подбора."
                  : invoice.note}
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-surface-disabled px-4 py-3.5 text-xs font-extrabold text-muted"
              >
                <Lock className="h-4 w-4" />
                Счёт пока не сформирован
              </button>
              <p className="mt-2.5 text-[10px] leading-relaxed text-muted">
                Документ появится после проверки заявки менеджером.
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
