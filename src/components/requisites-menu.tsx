"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Download, Info, Mail, MapPin, X } from "lucide-react";
import { assetPath, type InvoiceInfo, type Payer } from "@/lib/order-data";

interface RequisitesMenuProps {
  payer: Payer;
  orderNumber: string;
  invoice: InvoiceInfo;
  showInvoice: boolean;
  isPreliminary: boolean;
}

export default function RequisitesMenu({
  payer,
  orderNumber,
  invoice,
  showInvoice,
  isPreliminary,
}: RequisitesMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !wrapperRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-controls="requisites-popover"
        aria-haspopup="dialog"
        data-requisites-trigger="true"
        title="Реквизиты покупателя"
        className={`flex items-center gap-2.5 rounded-full border bg-paper py-1 pl-1 pr-2 transition hover:border-line-strong hover:bg-surface-hover active:scale-[0.98] sm:pr-3 ${
          open ? "border-line-strong bg-surface-hover" : "border-line"
        }`}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[11px] font-extrabold text-canvas">
          УП
        </span>
        <span className="hidden max-w-[170px] truncate text-xs font-bold text-ink sm:block">
          {payer.name}
        </span>
      </button>

      {open && (
        <div
          id="requisites-popover"
          role="dialog"
          aria-label="Реквизиты покупателя"
          data-requisites-popover="true"
          className="dropdown-panel dropdown-panel-down absolute right-0 top-[calc(100%+10px)] z-50 max-h-[min(72vh,620px)] w-[min(360px,calc(100vw-2rem))] overflow-y-auto rounded-[26px] border border-line bg-paper p-4 text-left shadow-lift sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface-icon text-brand ring-1 ring-line">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
                  Реквизиты
                </div>
                <div className="mt-0.5 text-xs font-bold text-ink">
                  Покупатель / плательщик
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="rounded-full border border-line bg-surface-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                Учебные
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть реквизиты"
                data-requisites-close="true"
                className="grid h-8 w-8 place-items-center rounded-full border border-line bg-paper text-muted transition hover:border-line-strong hover:bg-surface-hover hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 text-sm font-extrabold leading-snug tracking-[-0.02em] text-ink">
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

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
              <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                Заявка
              </div>
              <div className="mt-1 text-[12px] font-bold tabular-nums text-ink">
                № {orderNumber}
              </div>
            </div>
            {showInvoice ? (
              <a
                href={assetPath(invoice.url)}
                download={invoice.filename}
                data-requisites-invoice-link="true"
                aria-label={
                  isPreliminary
                    ? "Скачать предварительный расчёт"
                    : "Скачать счёт PDF"
                }
                className="rounded-xl border border-brand-line bg-brand-soft px-3 py-2.5 transition hover:brightness-[0.98]"
              >
                <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand">
                  {isPreliminary ? "Предварительный расчёт" : "Документ"}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-[12px] font-bold text-brand-ink">
                  {invoice.number}
                  <Download className="h-3.5 w-3.5 shrink-0" />
                </div>
              </a>
            ) : (
              <div
                data-requisites-invoice-missing="true"
                className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5"
              >
                <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Документ
                </div>
                <div className="mt-1 text-[12px] font-bold text-muted">
                  Не сформирован
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2.5 rounded-2xl border border-amber-line bg-amber-soft p-3.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            <p className="text-[11px] leading-relaxed text-amber-ink">
              {payer.note}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
