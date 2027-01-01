"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Clock,
  Info,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  GROUP_META,
  formatMoney,
  formatPricePerUnit,
  itemsTotal,
  type OrderItem,
} from "@/lib/order-data";
import { StatusPill } from "@/components/status-pill";

interface OrderItemsProps {
  items: OrderItem[];
  showOffers: boolean;
  pendingAttention?: boolean;
  excludedNote?: string;
  orderNumber?: string;
  completed?: boolean;
}

type FilterKey = "all" | "matched" | "pending";
type SortKey =
  | "clientName"
  | "quantity"
  | "unitPrice"
  | "lineTotal"
  | "shippingEta";
type SortDirection = "asc" | "desc";

const SORT_COLUMNS: Array<{
  key: SortKey;
  label: string;
  mobileLabel: string;
  align: "left" | "right";
}> = [
  {
    key: "clientName",
    label: "Позиция покупателя и товар поставщика",
    mobileLabel: "Позиция",
    align: "left",
  },
  { key: "quantity", label: "Кол-во", mobileLabel: "Количество", align: "right" },
  { key: "unitPrice", label: "Цена", mobileLabel: "Цена", align: "right" },
  { key: "lineTotal", label: "Сумма", mobileLabel: "Сумма", align: "right" },
  { key: "shippingEta", label: "Отгрузка", mobileLabel: "Отгрузка", align: "right" },
];

const DEFAULT_SORT_DIRECTION: Record<SortKey, SortDirection> = {
  clientName: "asc",
  quantity: "desc",
  unitPrice: "desc",
  lineTotal: "desc",
  shippingEta: "asc",
};

function getSortValue(item: OrderItem, key: SortKey): string | number | null {
  switch (key) {
    case "clientName":
      return item.clientName.toLocaleLowerCase("ru");
    case "quantity":
      return item.quantity;
    case "unitPrice":
      return item.offer?.unitPrice ?? null;
    case "lineTotal":
      return item.offer?.lineTotal ?? null;
    case "shippingEta": {
      if (!item.offer || !item.shippingEta) return null;
      const days = item.shippingEta.match(/\d+/);
      return days ? Number(days[0]) : item.shippingEta;
    }
    default:
      return null;
  }
}

function compactEta(eta: string | null): string {
  if (!eta) return "Уточняется";
  const range = eta.match(/^(\d+[-–]\d+)/);
  return range ? `${range[1]} дн.` : eta;
}

function ItemTile({ item }: { item: OrderItem }) {
  const meta = GROUP_META[item.group];
  return (
    <span
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-[13px] text-[10px] font-extrabold tracking-[0.04em] ring-1 ${meta.tone}`}
      title={meta.label}
    >
      {meta.short}
    </span>
  );
}

function OfferBlock({
  item,
  showOffers,
  attentionPending,
}: {
  item: OrderItem;
  showOffers: boolean;
  attentionPending: boolean;
}) {
  if (item.offer && showOffers) {
    return (
      <div className="mt-2.5 rounded-2xl border border-brand-line bg-surface-muted px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand">
          <ArrowRight className="h-3 w-3 rotate-90" />
          Товар поставщика
        </div>
        <div className="mt-1 break-words text-[13px] font-semibold leading-snug text-ink">
          {item.offer.supplierName}
        </div>
        <div className="mt-1 text-[10px] font-medium text-muted">
          Артикул: {item.offer.supplierSku}
        </div>
      </div>
    );
  }

  const attention = !showOffers ? false : Boolean(item.offer === null);
  const title = attention
    ? attentionPending
      ? "Нужно ваше подтверждение"
      : "Товар ещё подбирается"
    : "Ожидает подбора";
  const description = attention
    ? attentionPending
      ? "Подтвердите актуальность позиции №10 в карточке статуса — после этого менеджер продолжит подбор."
      : "Менеджер подбирает поставщика. Эта позиция пока не входит в предварительный итог — цена и срок появятся после подбора."
    : "Позиция проверяется менеджером. Цена и срок появятся после начала подбора.";

  return (
    <div
      className={`mt-2.5 flex gap-2.5 rounded-2xl border border-dashed px-3 py-2.5 ${
        attention
          ? "border-amber-line bg-amber-soft"
          : "border-line bg-surface-muted"
      }`}
    >
      <span
        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
          attention
            ? "bg-paper/70 text-amber"
            : "bg-paper text-muted ring-1 ring-line"
        }`}
      >
        {attention ? (
          <RefreshCw className="h-3.5 w-3.5 animate-spin [animation-duration:2.8s]" />
        ) : (
          <Clock className="h-3.5 w-3.5" />
        )}
      </span>
      <div className="min-w-0">
        <div
          className={`text-[11px] font-extrabold ${
            attention ? "text-amber" : "text-ink-soft"
          }`}
        >
          {title}
        </div>
        <p
          className={`mt-0.5 text-[11px] leading-relaxed ${
            attention ? "text-amber-ink" : "text-muted"
          }`}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

function PendingValue({
  attention,
  showOffers,
}: {
  attention: boolean;
  showOffers: boolean;
}) {
  if (!showOffers) {
    return <span className="text-[11px] font-medium text-muted">—</span>;
  }
  return (
    <span
      className={`inline-flex max-w-full items-center justify-end rounded-full border border-amber-line bg-amber-soft px-2 py-1 text-[9px] font-extrabold leading-tight text-amber`}
    >
      {attention ? "Ждёт подтверждения" : "Ожидает подбора"}
    </span>
  );
}

export default function OrderItems({
  items,
  showOffers,
  pendingAttention = false,
  excludedNote,
  orderNumber,
  completed = false,
}: OrderItemsProps) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [sortOpen, setSortOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(() => new Set());
  const [orderExpanded, setOrderExpanded] = useState(false);

  useEffect(() => {
    if (completed) setOrderExpanded(false);
  }, [completed]);

  const matchedCount = showOffers
    ? items.filter((item) => Boolean(item.offer)).length
    : 0;
  const pendingCount = showOffers
    ? items.filter((item) => !item.offer).length
    : items.length;
  const total = useMemo(() => itemsTotal(items), [items]);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleItems = items.filter((item) => {
    const isMatched = Boolean(item.offer);
    const matchesFilter =
      filter === "all" ||
      (filter === "matched" && isMatched) ||
      (filter === "pending" && !isMatched);
    if (!matchesFilter) return false;
    if (!normalizedQuery) return true;
    const offer = showOffers ? item.offer : null;
    return (
      item.clientName.toLowerCase().includes(normalizedQuery) ||
      (offer?.supplierName.toLowerCase().includes(normalizedQuery) ?? false) ||
      (offer?.supplierSku.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });

  const orderedItems = sortKey
    ? [...visibleItems].sort((a, b) => {
        const left = getSortValue(a, sortKey);
        const right = getSortValue(b, sortKey);
        if (left === null && right === null) return a.id - b.id;
        if (left === null) return 1;
        if (right === null) return -1;
        const bothNumbers = typeof left === "number" && typeof right === "number";
        const diff = bothNumbers
          ? Number(left) - Number(right)
          : String(left).localeCompare(String(right), "ru");
        if (diff === 0) return a.id - b.id;
        return sortDir === "asc" ? diff : -diff;
      })
    : visibleItems;

  const handleSort = (key: SortKey | null) => {
    if (key === null) {
      setSortKey(null);
      setSortDir("asc");
      return;
    }
    if (sortKey === key) {
      setSortDir((previous) => (previous === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir(DEFAULT_SORT_DIRECTION[key]);
  };

  const toggleItem = (id: number) => {
    setExpandedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allVisibleExpanded =
    orderedItems.length > 0 &&
    orderedItems.every((item) => expandedIds.has(item.id));

  const toggleAllVisible = () => {
    setExpandedIds((previous) => {
      const next = new Set(previous);
      if (allVisibleExpanded) {
        orderedItems.forEach((item) => next.delete(item.id));
      } else {
        orderedItems.forEach((item) => next.add(item.id));
      }
      return next;
    });
  };

  const filterButtons: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: "all", label: "Все", count: items.length },
    { key: "matched", label: "Подобраны", count: matchedCount },
    { key: "pending", label: "Ожидают", count: pendingCount },
  ];

  const resetFilters = () => {
    setFilter("all");
    setQuery("");
  };

  const footerNote = showOffers
    ? pendingCount > 0
      ? `Итог рассчитан по ${matchedCount} подобранным позициям. Позиция №10 «Тройник DN160/110 45°» ожидает подбора, не считается бесплатной и не входит в сумму — после её подбора итог может измениться.`
      : excludedNote
        ? `${excludedNote} Итог рассчитан по ${items.length} подобранным позициям и зафиксирован.`
        : `Итог рассчитан по ${items.length} подобранным позициям.`
    : "Пока идёт первичная проверка, цены не рассчитаны. После начала подбора для каждой позиции появится товар поставщика со стоимостью и сроком отгрузки.";
  const contentAnimationKey = `${showOffers ? "offers" : "no-offers"}|${
    pendingAttention ? "attention" : "normal"
  }|${excludedNote ?? "no-note"}|${items
    .map((item) => `${item.id}:${item.offer ? 1 : 0}`)
    .join(",")}`;

  return (
    <section
      className="overflow-hidden rounded-[28px] border border-line bg-paper shadow-card"
      aria-labelledby={completed ? "completed-order-title" : "items-title"}
    >
      {completed && (
        <button
          type="button"
          onClick={() => setOrderExpanded((previous) => !previous)}
          aria-expanded={orderExpanded}
          aria-controls="completed-order-details"
          data-completed-order-toggle="true"
          className="flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition hover:bg-surface-hover sm:items-center sm:px-6 sm:py-5"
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
                <span
                  id="completed-order-title"
                  className="text-base font-extrabold tracking-[-0.03em] text-ink sm:text-lg"
                >
                  № {orderNumber}
                </span>
                <span className="text-sm font-extrabold tabular-nums text-ink-soft sm:text-base">
                  {showOffers ? formatMoney(total) : "—"}
                </span>
              </div>
              <div className="mt-1 text-[10px] font-medium text-muted">
                {items.length} позиций · все получены
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusPill tone="emerald">Выполнен</StatusPill>
            <span className="hidden text-[10px] font-bold text-muted sm:inline">
              {orderExpanded ? "Скрыть детали" : "Показать детали"}
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                orderExpanded ? "rotate-180" : ""
              }`}
            />
          </div>
        </button>
      )}

      <div
        id={completed ? "completed-order-details" : undefined}
        hidden={completed && !orderExpanded}
        className={completed ? "border-t border-line" : undefined}
      >
      <div className="border-b border-line px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="items-title"
                className="text-lg font-extrabold tracking-[-0.035em] text-ink sm:text-[22px]"
              >
                Товарные позиции
              </h2>
              <span className="rounded-full border border-line bg-surface-soft px-2.5 py-1 text-[10px] font-extrabold text-muted">
                {items.length} позиций
              </span>
              {orderedItems.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-bold text-ink-soft transition hover:border-line-strong hover:bg-surface-hover"
                >
                  <ChevronsUpDown className="h-3 w-3" />
                  {allVisibleExpanded ? "Свернуть все" : "Развернуть все"}
                </button>
              )}
            </div>
            <p className="mt-1.5 max-w-[620px] text-xs leading-relaxed text-muted sm:text-[13px]">
              Для каждой строки показана ваша исходная позиция, предложенный
              товар поставщика, количество, цена, сумма и срок отгрузки.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="relative block sm:w-[230px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Найти позицию или артикул"
                aria-label="Поиск по товарным позициям"
                className="h-10 w-full rounded-xl border border-line bg-surface-subtle pl-9 pr-9 text-xs font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-brand/40 focus:bg-paper focus:ring-4 focus:ring-brand/10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Очистить поиск"
                  className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-surface-chip hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {filterButtons.map((button) => {
            const active = filter === button.key;
            return (
              <button
                key={button.key}
                type="button"
                onClick={() => setFilter(button.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover"
                }`}
              >
                {button.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold tabular-nums ${
                    active ? "bg-canvas/20 text-canvas" : "bg-surface-chip text-muted"
                  }`}
                >
                  {button.count}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSortOpen((previous) => !previous)}
            aria-expanded={sortOpen}
            aria-controls="mobile-sort-panel"
            className="xl:hidden inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[11px] font-bold text-ink-soft transition hover:border-line-strong hover:bg-surface-hover"
          >
            <ChevronsUpDown className="h-3.5 w-3.5" />
            Сортировка
            {sortKey && (
              <span className="rounded-full bg-surface-chip px-1.5 py-0.5 text-[9px] font-extrabold text-ink">
                {SORT_COLUMNS.find((column) => column.key === sortKey)?.mobileLabel}{" "}
                {sortDir === "asc" ? "↑" : "↓"}
              </span>
            )}
          </button>
          {(filter !== "all" || query) && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-1 text-[11px] font-bold text-brand hover:underline"
            >
              Сбросить
            </button>
          )}
        </div>

        {sortOpen && (
          <div
            id="mobile-sort-panel"
            className="mt-3 animate-panel-enter rounded-2xl border border-line bg-surface-subtle p-2 xl:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  handleSort(null);
                  setSortOpen(false);
                }}
                aria-pressed={!sortKey}
                className={`rounded-xl border px-3 py-2 text-left text-[11px] font-bold transition ${
                  !sortKey
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover"
                }`}
              >
                Как в заявке
              </button>
              {SORT_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <button
                    key={column.key}
                    type="button"
                    onClick={() => {
                      handleSort(column.key);
                      setSortOpen(false);
                    }}
                    aria-pressed={active}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[11px] font-bold transition ${
                      active
                        ? "border-brand-line bg-brand-soft text-brand-ink"
                        : "border-line bg-paper text-ink-soft hover:border-line-strong hover:bg-surface-hover"
                    }`}
                  >
                    <span>{column.mobileLabel}</span>
                    {active &&
                      (sortDir === "asc" ? (
                        <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                      ))}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {visibleItems.length === 0 ? (
        <div className="animate-content-swap px-5 py-14 text-center sm:px-6">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-surface-icon text-muted">
            <Package className="h-5 w-5" />
          </span>
          <div className="mt-3 text-sm font-bold text-ink">
            Ничего не найдено
          </div>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
            Попробуйте изменить запрос или сбросить фильтр — в заявке{" "}
            {items.length} позиций.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl border border-line bg-paper px-4 py-2 text-xs font-bold text-ink transition hover:bg-surface-hover"
          >
            Показать все позиции
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden xl:block">
            <div className="grid grid-cols-[minmax(0,1fr)_78px_108px_120px_132px] gap-4 border-b border-line bg-surface-subtle px-6 py-2.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
              {SORT_COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <div key={column.key}>
                    <button
                      type="button"
                      onClick={() => handleSort(column.key)}
                      title={`Сортировать: ${column.label}`}
                      className={`inline-flex w-full items-center gap-1.5 transition hover:text-ink ${
                        column.align === "right" ? "justify-end" : "justify-start"
                      } ${active ? "text-ink" : ""}`}
                    >
                      <span>{column.label}</span>
                      {active ? (
                        sortDir === "asc" ? (
                          <ChevronUp className="h-3 w-3 shrink-0 text-brand" />
                        ) : (
                          <ChevronDown className="h-3 w-3 shrink-0 text-brand" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3 w-3 shrink-0 opacity-45" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div
              key={`desktop-${contentAnimationKey}`}
              className="animate-content-swap"
            >
              {orderedItems.map((item) => {
                const hasOffer = Boolean(item.offer) && showOffers;
                const pendingEmphasized = !hasOffer && showOffers;
                const expanded = expandedIds.has(item.id);
                const detailsId = `item-desktop-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className={`border-b border-line last:border-b-0 ${
                      pendingEmphasized ? "bg-surface-warm" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={expanded}
                      aria-controls={detailsId}
                      className={`grid w-full grid-cols-[minmax(0,1fr)_78px_108px_120px_132px] items-center gap-4 px-6 py-3 text-left transition-colors ${
                        expanded
                          ? "bg-surface-muted"
                          : pendingEmphasized
                            ? "hover:bg-surface-warm"
                            : "hover:bg-surface-hover"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <ItemTile item={item} />
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-[0.13em] text-muted">
                            №{String(item.id).padStart(2, "0")}
                          </span>
                          <span
                            className="truncate text-[13px] font-bold text-ink"
                            title={item.clientName}
                          >
                            {item.clientName}
                          </span>
                        </span>
                      </span>

                      <span className="text-right text-[13px] font-bold tabular-nums text-ink">
                        {item.quantity}{" "}
                        <span className="text-[11px] font-medium text-muted">
                          {item.unit}
                        </span>
                      </span>

                      <span className="text-right text-[13px] font-semibold tabular-nums text-ink-soft">
                        {hasOffer && item.offer ? (
                          formatPricePerUnit(item.offer.unitPrice)
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </span>

                      <span className="flex items-start justify-end text-right">
                        {hasOffer && item.offer ? (
                          <span className="text-[13px] font-extrabold tabular-nums text-ink">
                            {formatMoney(item.offer.lineTotal)}
                          </span>
                        ) : (
                          <PendingValue
                            attention={pendingAttention}
                            showOffers={showOffers}
                          />
                        )}
                      </span>

                      <span className="flex items-center justify-end gap-1.5 text-[11px] font-medium text-muted">
                        <span
                          className="truncate"
                          title={item.shippingEta ?? "Уточняется"}
                        >
                          {hasOffer && item.shippingEta
                            ? compactEta(item.shippingEta)
                            : "Уточняется"}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                            expanded ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    {expanded && (
                      <div
                        id={detailsId}
                        className="animate-panel-enter border-t border-line bg-surface-subtle/60 px-6 py-4"
                      >
                        <div className="flex gap-3">
                          <ItemTile item={item} />
                          <div className="min-w-0 flex-1">
                            <OfferBlock
                              item={item}
                              showOffers={showOffers}
                              attentionPending={pendingAttention}
                            />
                            <div className="mt-2.5 text-[11px] leading-snug text-muted">
                              {hasOffer && item.shippingEta ? (
                                <span className="inline-flex items-start gap-1.5">
                                  <Clock className="mt-0.5 h-3 w-3 shrink-0" />
                                  <span>
                                    Срок отгрузки: {item.shippingEta}
                                  </span>
                                </span>
                              ) : (
                                <span>Срок отгрузки уточняется</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div
            key={`mobile-${contentAnimationKey}`}
            className="animate-content-swap space-y-3 p-3 sm:p-4 xl:hidden"
          >
            {orderedItems.map((item) => {
              const hasOffer = Boolean(item.offer) && showOffers;
              const pendingEmphasized = !hasOffer && showOffers;
              const expanded = expandedIds.has(item.id);
              const detailsId = `item-mobile-${item.id}`;
              return (
                <article
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border ${
                    pendingEmphasized
                      ? "border-amber-line bg-surface-warm"
                      : "border-line bg-paper"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={expanded}
                    aria-controls={detailsId}
                    className={`flex w-full items-center gap-3 p-4 text-left transition-colors ${
                      expanded ? "bg-surface-muted" : "hover:bg-surface-hover"
                    }`}
                  >
                    <ItemTile item={item} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-muted">
                          Позиция покупателя · №{" "}
                          {String(item.id).padStart(2, "0")}
                        </span>
                        {hasOffer ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-[9px] font-extrabold text-brand">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            Подобрано
                          </span>
                        ) : showOffers ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-line bg-amber-soft px-2 py-0.5 text-[9px] font-extrabold text-amber">
                            {pendingAttention
                              ? "Ждёт подтверждения"
                              : "Ожидает подбора"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-disabled px-2 py-0.5 text-[9px] font-extrabold text-muted">
                            Ожидает подбора
                          </span>
                        )}
                      </span>
                      <span
                        className="mt-1 block truncate text-sm font-bold leading-snug text-ink"
                        title={item.clientName}
                      >
                        {item.clientName}
                      </span>
                      <span className="mt-1 block text-[11px] text-muted">
                        {item.quantity} {item.unit}
                        {hasOffer && item.offer
                          ? ` · ${formatMoney(item.offer.lineTotal)}`
                          : ""}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {expanded && (
                    <div
                      id={detailsId}
                      className="animate-panel-enter border-t border-line bg-surface-subtle/60 px-4 pb-4 pt-3"
                    >
                      <OfferBlock
                        item={item}
                        showOffers={showOffers}
                        attentionPending={pendingAttention}
                      />
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
                          <div className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                            Количество
                          </div>
                          <div className="mt-1 text-[13px] font-bold tabular-nums text-ink">
                            {item.quantity} {item.unit}
                          </div>
                        </div>
                        <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
                          <div className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                            Цена
                          </div>
                          <div className="mt-1 text-[13px] font-bold tabular-nums text-ink">
                            {hasOffer && item.offer
                              ? formatPricePerUnit(item.offer.unitPrice)
                              : "—"}
                          </div>
                        </div>
                        <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
                          <div className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                            Сумма
                          </div>
                          <div className="mt-1 text-[13px] font-extrabold tabular-nums text-ink">
                            {hasOffer && item.offer ? (
                              formatMoney(item.offer.lineTotal)
                            ) : showOffers ? (
                              <span className="text-[11px] font-bold text-amber">
                                {pendingAttention
                                  ? "Ждёт подтверждения"
                                  : "Ожидает подбора"}
                              </span>
                            ) : (
                              <span className="font-semibold text-muted">—</span>
                            )}
                          </div>
                        </div>
                        <div className="rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
                          <div className="text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                            Отгрузка
                          </div>
                          <div className="mt-1 text-[11px] font-semibold leading-snug text-ink-soft">
                            {hasOffer && item.shippingEta
                              ? item.shippingEta
                              : "Уточняется"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 border-t border-line bg-surface-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex max-w-[640px] items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
          <p className="text-[11px] leading-relaxed text-muted">
            {footerNote}
          </p>
        </div>
        {showOffers && (
          <div className="shrink-0 border-t border-line pt-3 text-left sm:border-t-0 sm:pt-0 sm:text-right">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">
              {pendingCount > 0
                ? `Предварительный итог · ${matchedCount} позиций`
                : `Финальный итог · ${items.length} позиций`}
            </div>
            <div className="mt-1 text-xl font-extrabold tracking-[-0.04em] tabular-nums text-ink sm:text-2xl">
              {formatMoney(total)}
            </div>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
