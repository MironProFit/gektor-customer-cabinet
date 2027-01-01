"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  CreditCard,
  Info,
  PackageSearch,
  ReceiptText,
  Truck,
  X,
} from "lucide-react";

const STEPS = [
  {
    icon: PackageSearch,
    title: "Подбор товаров",
    text: "Менеджер ищет позиции у поставщиков. Подобранная строка показывает исходное название и предложенный товар с ценой и сроком.",
  },
  {
    icon: ReceiptText,
    title: "Предложение и счёт",
    text: "Пока позиция не закрыта, итог предварительный. После подтверждения или исключения позиции формируется финальное предложение и счёт, готовый к оплате.",
  },
  {
    icon: CreditCard,
    title: "Оплата после предложения",
    text: "Оплата доступна только после финального предложения. Статус оплаты отдельный: после оплаты заказ переходит к отгрузке.",
  },
  {
    icon: Truck,
    title: "Отгрузка и доставка",
    text: "Выберите отправку одним местом после поступления всех позиций на склад или по частям. После оплаты заказ проходит этапы «Отправка», «В пути» и «Получено», затем можно оставить отзыв.",
  },
];

interface StatusHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export default function StatusHelpModal({
  open,
  onClose,
}: StatusHelpModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const computedPaddingRight =
        parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      document.removeEventListener("keydown", handleKeyDown);
      const previous = previouslyFocused.current;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="animate-modal-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="status-help-title"
        aria-describedby="status-help-description"
        data-status-help-modal="true"
        className="animate-modal-panel relative max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] border border-line bg-paper p-5 text-ink shadow-lift sm:rounded-[28px] sm:p-6"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Закрыть подсказку"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-paper text-muted transition hover:border-line-strong hover:bg-surface-hover hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 pr-10">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-brand-line bg-brand-soft text-brand">
            <Info className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand">
              Подсказка
            </div>
            <h2
              id="status-help-title"
              className="mt-0.5 text-xl font-extrabold tracking-[-0.035em] text-ink sm:text-[22px]"
            >
              Как читать статусы
            </h2>
            <p
              id="status-help-description"
              className="mt-1 text-[12px] leading-relaxed text-muted"
            >
              Этапы заявки: подбор → предложение → оплата → доставка
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="flex gap-3 rounded-2xl border border-line bg-surface-muted p-3.5"
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper text-brand ring-1 ring-line">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-ink">
                    {step.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    {step.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-xl bg-brand-solid px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-solid-hover active:scale-[0.99]"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
