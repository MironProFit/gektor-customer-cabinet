"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { StatusPill } from "@/components/status-pill";
import { formatMoney, type OrderItem } from "@/lib/order-data";
import { getDropdownPlacement } from "@/lib/dropdown";
import { COMPLETED_ORDERS, getCompletedOrderItems } from "@/lib/order-history";

export interface CurrentOrderHistoryEntry {
  number: string;
  completedAt: string;
  delivery: string;
  items: OrderItem[];
}

interface HistoryOrderEntry {
  id: string;
  number: string;
  completedAt: string;
  delivery: string;
  items: OrderItem[];
}

function positionsWord(count: number): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;
  if (lastOne === 1 && lastTwo !== 11) return "позиция";
  if (lastOne >= 2 && lastOne <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return "позиции";
  }
  return "позиций";
}

function ordersWord(count: number): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;
  if (lastOne === 1 && lastTwo !== 11) return "заказ";
  if (lastOne >= 2 && lastOne <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return "заказа";
  }
  return "заказов";
}

const STATIC_HISTORY_ORDERS: HistoryOrderEntry[] = COMPLETED_ORDERS.map(
  (order) => ({
    id: order.id,
    number: order.number,
    completedAt: order.completedAt,
    delivery: order.delivery,
    items: getCompletedOrderItems(order),
  }),
);

function CompletedOrderAccordion({ order }: { order: HistoryOrderEntry }) {
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState({
    openUp: false,
    maxHeight: 420,
  });
  const articleRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const items = order.items;
  const total = items.reduce(
    (sum, item) => sum + (item.offer?.lineTotal ?? 0),
    0,
  );
  const detailsId = `history-order-${order.id}`;

  useEffect(() => {
    if (!open) return;
    const updatePosition = () =>
      setDropdown(getDropdownPlacement(triggerRef.current));
    updatePosition();
    const handleResize = () => updatePosition();
    const handleScroll = (event: Event) => {
      if (event.target instanceof Node && articleRef.current?.contains(event.target)) {
        return;
      }
      updatePosition();
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, true);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !articleRef.current?.contains(target)) {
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
    <article
      ref={articleRef}
      data-history-order={order.number}
      className="relative animate-panel-enter"
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (!open) {
            setDropdown(getDropdownPlacement(triggerRef.current));
          }
          setOpen((previous) => !previous);
        }}
        aria-expanded={open}
        aria-controls={detailsId}
        className="flex w-full items-start justify-between gap-3 overflow-hidden rounded-[28px] border border-line bg-paper px-5 py-4 text-left shadow-card transition hover:bg-surface-hover sm:items-center sm:px-6 sm:py-5"
      >
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-brand-line bg-brand-soft text-brand">
            <Check className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
              Заказ
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-extrabold tracking-[-0.03em] text-ink sm:text-lg">
                № {order.number}
              </span>
              <span className="text-sm font-extrabold tabular-nums text-ink-soft sm:text-base">
                {formatMoney(total)}
              </span>
            </div>
            <div className="mt-1 text-[10px] font-medium text-muted">
              Завершён {order.completedAt} · {items.length}{" "}
              {positionsWord(items.length)}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusPill tone="emerald">Выполнен</StatusPill>
          <span className="hidden text-[10px] font-bold text-muted sm:inline">
            {open ? "Скрыть детали" : "Показать детали"}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {open && (
        <div
          id={detailsId}
          data-history-order-panel="true"
          data-dropdown-placement={dropdown.openUp ? "up" : "down"}
          style={{ maxHeight: `${dropdown.maxHeight}px` }}
          className={`dropdown-panel absolute left-0 right-0 z-30 overflow-y-auto rounded-2xl border border-line bg-paper px-5 py-4 shadow-lift sm:px-6 ${
            dropdown.openUp
              ? "dropdown-panel-up bottom-[calc(100%+8px)]"
              : "dropdown-panel-down top-[calc(100%+8px)]"
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted">
            <span>Способ отправки: {order.delivery}</span>
            <span aria-hidden>·</span>
            <span>Завершён {order.completedAt}</span>
          </div>
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface-muted px-3 py-2.5 text-[11px] leading-snug"
              >
                <span className="min-w-0 text-ink-soft">
                  <span className="font-bold text-ink">
                    {item.clientName}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-muted">
                    {item.quantity} {item.unit}
                  </span>
                </span>
                <span className="shrink-0 font-extrabold tabular-nums text-ink">
                  {formatMoney(item.offer?.lineTotal ?? 0)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

interface CompletedOrdersProps {
  currentOrder?: CurrentOrderHistoryEntry | null;
}

export default function CompletedOrders({
  currentOrder = null,
}: CompletedOrdersProps) {
  const historyOrders: HistoryOrderEntry[] = currentOrder
    ? [
        {
          id: `current-${currentOrder.number}`,
          number: currentOrder.number,
          completedAt: currentOrder.completedAt,
          delivery: currentOrder.delivery,
          items: currentOrder.items,
        },
        ...STATIC_HISTORY_ORDERS,
      ]
    : STATIC_HISTORY_ORDERS;

  return (
    <section
      data-order-history="true"
      aria-labelledby="history-title"
      className="relative z-20 min-w-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
            История
          </div>
          <h2
            id="history-title"
            className="mt-1 text-lg font-extrabold tracking-[-0.035em] text-ink sm:text-[22px]"
          >
            История заказов
          </h2>
          <p className="mt-1.5 max-w-[620px] text-xs leading-relaxed text-muted sm:text-[13px]">
            Завершённые заказы в одном месте. Нажмите на заказ, чтобы открыть
            состав и способ отправки.
          </p>
        </div>
        <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-extrabold text-muted">
          {historyOrders.length} {ordersWord(historyOrders.length)}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {historyOrders.map((order) => (
          <CompletedOrderAccordion key={order.id} order={order} />
        ))}
      </div>
    </section>
  );
}
