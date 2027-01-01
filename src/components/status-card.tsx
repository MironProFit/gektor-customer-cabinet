"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Info,
  LoaderCircle,
  Package,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import {
  DELIVERY_META,
  PROCESSING_META,
  PROCESSING_STEPS,
  type DeliveryStatus,
  type ProcessingStatus,
  type StatusTone,
} from "@/lib/order-status";
import { StatusPill, TONE_STYLES } from "@/components/status-pill";
import {
  PART_STATUS_META,
  type ShipmentMode,
  type ShipmentPart,
} from "@/lib/delivery";
import { formatMoney } from "@/lib/order-data";
import { getDropdownPlacement } from "@/lib/dropdown";

type StepKind = "default" | "package" | "truck" | "star";

const DELIVERY_TIMELINE_STEPS = [
  { key: "shipping", label: "Отправка", caption: "Отгружаем со склада" },
  { key: "in_transit", label: "В пути", caption: "Доставка в пути" },
  { key: "received", label: "Получено", caption: "Заказ у покупателя" },
] as const;

interface StatusCardProps {
  status: ProcessingStatus;
  deliveryStatus?: DeliveryStatus | null;
  shipmentMode?: ShipmentMode | null;
  deliveryParts?: ShipmentPart[];
  pendingConfirmed?: boolean;
  orderTotal?: number | null;
  reviewSubmitted?: boolean;
  reviewRating?: number | null;
  onConfirm?: () => void;
  onExclude?: () => void;
  onChooseShipment?: (mode: ShipmentMode) => void;
  onReviewClick?: () => void;
  onHelpClick?: () => void;
  contentKey?: string | number;
}

function StepIcon({
  state,
  tone,
  index,
  kind = "default",
  starFilled = false,
}: {
  state: "done" | "current" | "future";
  tone: StatusTone;
  index: number;
  kind?: StepKind;
  starFilled?: boolean;
}) {
  const transitionClass =
    "animate-content-swap transition-[background-color,border-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";
  if (state === "done") {
    return (
      <span
        className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-solid text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.8)] ${transitionClass}`}
      >
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
    );
  }
  if (state === "current") {
    const styles = TONE_STYLES[tone];
    const isStar = kind === "star";
    return (
      <span
        className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-paper text-white shadow-[0_6px_14px_-8px_rgba(14,111,92,0.7)] ring-4 ring-step-ring ${transitionClass} ${
          isStar ? "bg-amber-solid" : styles.bar
        }`}
      >
        {kind === "star" ? (
          <Star
            className={`h-4 w-4 transition-[fill] duration-500 ${
              starFilled ? "fill-current" : ""
            }`}
          />
        ) : kind === "package" ? (
          <Package className="h-4 w-4" />
        ) : kind === "truck" ? (
          <Truck className="h-4 w-4" />
        ) : tone === "amber" ? (
          <AlertTriangle className="h-4 w-4" />
        ) : tone === "sky" ? (
          <FileText className="h-4 w-4" />
        ) : (
          <LoaderCircle className="h-4 w-4 animate-spin [animation-duration:2.4s]" />
        )}
      </span>
    );
  }
  return (
    <span
      className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong bg-paper text-[11px] font-extrabold text-muted ${transitionClass}`}
    >
      {index + 1}
    </span>
  );
}

export default function StatusCard({
  status,
  deliveryStatus = null,
  shipmentMode = null,
  deliveryParts = [],
  pendingConfirmed = false,
  orderTotal = null,
  reviewSubmitted = false,
  reviewRating = null,
  onConfirm,
  onExclude,
  onChooseShipment,
  onReviewClick,
  onHelpClick,
  contentKey,
}: StatusCardProps) {
  const [deliveryDetailsOpen, setDeliveryDetailsOpen] = useState(false);
  const [deliveryDropdown, setDeliveryDropdown] = useState({
    openUp: false,
    maxHeight: 420,
  });
  const deliveryDetailsRef = useRef<HTMLDivElement>(null);
  const deliveryTriggerRef = useRef<HTMLButtonElement>(null);
  const meta = PROCESSING_META[status];
  const isDeliveryView = status === "closed";
  const deliveryKey = deliveryStatus ?? "shipping";
  const deliveryMeta = DELIVERY_META[deliveryKey];
  const reviewComplete =
    isDeliveryView && deliveryKey === "received" && reviewSubmitted;

  useEffect(() => {
    if (!isDeliveryView || shipmentMode !== "partial") {
      setDeliveryDetailsOpen(false);
    }
  }, [isDeliveryView, shipmentMode]);

  useEffect(() => {
    if (!deliveryDetailsOpen) return;
    const updatePosition = () =>
      setDeliveryDropdown(
        getDropdownPlacement(deliveryTriggerRef.current),
      );
    updatePosition();
    const handleResize = () => updatePosition();
    const handleScroll = (event: Event) => {
      if (
        event.target instanceof Node &&
        deliveryDetailsRef.current?.contains(event.target)
      ) {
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
  }, [deliveryDetailsOpen]);

  useEffect(() => {
    if (!deliveryDetailsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !deliveryDetailsRef.current?.contains(target)
      ) {
        setDeliveryDetailsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDeliveryDetailsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [deliveryDetailsOpen]);

  const current = isDeliveryView ? deliveryMeta.stepIndex : meta.stepIndex;

  const timelineSteps = isDeliveryView
    ? DELIVERY_TIMELINE_STEPS
    : PROCESSING_STEPS;

  let label = meta.label;
  let pillLabel = meta.label;
  let tone: StatusTone = meta.tone;
  let eyebrow = meta.eyebrow;
  let description = meta.description;
  let next = meta.next;

  if (!isDeliveryView && status === "offer_ready" && pendingConfirmed) {
    description = `Позиция №10 «Тройник DN160/110 45°» подтверждена покупателем и подобрана у поставщика. В заказе 10 подобранных позиций, итог ${
      orderTotal !== null ? formatMoney(orderTotal) : ""
    } зафиксирован и входит в финальный счёт.`;
    next =
      "Проверьте состав заказа и оплатите счёт. После оплаты заказ перейдёт к отгрузке.";
  }

  if (isDeliveryView) {
    eyebrow = "Доставка";
    if (reviewComplete) {
      label = "Спасибо за отзыв!";
      pillLabel = "Отзыв оставлен";
      tone = "emerald";
      description =
        reviewRating !== null
          ? `Заказ получен, отзыв отправлен. Вы поставили оценку ${reviewRating} из 5 — спасибо, что выбрали «Гектор»!`
          : "Заказ получен, отзыв отправлен. Спасибо, что выбрали «Гектор»!";
      next = "Мы учтём вашу оценку и пожелания в работе.";
    } else {
      label = deliveryMeta.label;
      pillLabel = deliveryMeta.label;
      tone = deliveryMeta.tone;
      description = deliveryMeta.description;
      next = deliveryMeta.hint;

      if (!shipmentMode) {
        description =
          "Оплата получена. Выберите, как отправить заказ: одним местом или по частям.";
        next =
          "После выбора в карточке «Доставка» появится отслеживание отправления.";
      } else if (shipmentMode === "partial" && deliveryKey === "shipping") {
        description =
          "Оплата получена — заказ отправляется по частям. Первая часть уже передана в доставку, остальные позиции ждут поступления на склад.";
        next =
          "Следите за каждой частью в карточке «Доставка». Следующий этап — «В пути».";
      } else if (shipmentMode === "partial" && deliveryKey === "in_transit") {
        description =
          "Части заказа переданы в доставку и находятся в пути к вам.";
        next =
          "Следите за статусом каждой части в карточке «Доставка». Когда все части прибудут, отметьте «Получено».";
      }
    }
  }

  const toneStyles = TONE_STYLES[tone];

  const stepState = (index: number): "done" | "current" | "future" => {
    if (index < current) return "done";
    if (index === current) return "current";
    return "future";
  };

  const stepKind = (index: number): StepKind => {
    if (!isDeliveryView) return "default";
    if (index === 0) return "package";
    if (index === 1) return "truck";
    return "star";
  };

  return (
    <section
      className="relative rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-7"
      aria-labelledby="status-card-title"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
      >
        <div
          className={`absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl transition-colors duration-700 ${toneStyles.soft}`}
        />
      </div>

      <div className="relative">
        <div
          key={contentKey ?? status}
          data-status-content="true"
          className="animate-content-swap"
        >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
              {isDeliveryView
                ? "Статус доставки"
                : "Статус обработки заявки"}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-muted">
                {eyebrow}
              </span>
              <span className="h-1 w-1 rounded-full bg-line-strong" />
              <span className="text-[11px] font-semibold text-muted">
                Этап {current + 1} из {timelineSteps.length}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onHelpClick && (
              <button
                type="button"
                onClick={onHelpClick}
                aria-label="Как читать статусы"
                aria-haspopup="dialog"
                data-status-help-trigger="true"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1.5 text-[10px] font-bold text-muted transition hover:border-line-strong hover:bg-surface-hover hover:text-ink"
              >
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Как читать статусы</span>
              </button>
            )}
            <StatusPill tone={tone} pulse={tone !== "slate"}>
              {pillLabel}
            </StatusPill>
          </div>
        </div>

        <h2
          id="status-card-title"
          className="mt-4 max-w-2xl text-[28px] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[36px]"
        >
          {label}
        </h2>
        <p className="mt-3 max-w-[640px] text-sm leading-relaxed text-ink-soft sm:text-[15px]">
          {description}
        </p>

        <div
          data-status-action-grid="true"
          className="mt-5 grid gap-3 lg:grid-cols-2 lg:items-stretch"
        >
          <div className="flex min-w-0 gap-3 rounded-2xl border border-line bg-surface-muted p-3.5 sm:p-4">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-paper text-brand ring-1 ring-line">
              <ArrowRight className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted">
                Что будет дальше
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                {next}
              </p>
            </div>
          </div>

          {isDeliveryView &&
          deliveryKey === "received" &&
          !reviewSubmitted ? (
            <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-amber-line bg-amber-soft p-4">
              <div className="flex gap-2.5">
                <Star className="mt-0.5 h-4 w-4 shrink-0 fill-current text-amber" />
                <div>
                  <div className="text-xs font-extrabold text-amber">
                    Заказ получен
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-ink">
                    Оцените заказ и оставьте отзыв — это поможет нам улучшить
                    сервис.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onReviewClick}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-solid px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-amber-solid-hover active:scale-[0.99]"
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                Оценить заказ
              </button>
            </div>
          ) : isDeliveryView &&
            deliveryKey === "shipping" &&
            !shipmentMode &&
            onChooseShipment ? (
            <div
              data-shipment-choice="true"
              className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-amber-line bg-amber-soft p-4"
            >
              <div className="flex gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                <div>
                  <div className="text-xs font-extrabold text-amber">
                    Выберите способ отправки
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-ink">
                    Одним местом — одна отгрузка после поступления всех позиций
                    на склад. По частям — отправляем по мере поступления на
                    склад.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onChooseShipment("single")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-solid px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-amber-solid-hover active:scale-[0.99]"
                >
                  <Truck className="h-3.5 w-3.5" />
                  Одним местом
                </button>
                <button
                  type="button"
                  onClick={() => onChooseShipment("partial")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-line bg-paper px-4 py-2.5 text-xs font-extrabold text-amber-ink transition hover:bg-amber-soft active:scale-[0.99]"
                >
                  <Package className="h-3.5 w-3.5" />
                  По частям
                </button>
              </div>
            </div>
          ) : meta.actionRequired ? (
            <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-amber-line bg-amber-soft p-4">
              <div className="flex gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                <div>
                  <div className="text-xs font-extrabold text-amber">
                    Требуется ваше действие
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-amber-ink">
                    {meta.actionHint}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onConfirm}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-solid px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-amber-solid-hover active:scale-[0.99]"
                >
                  {meta.actionLabel}
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                {meta.actionExcludeLabel && onExclude && (
                  <button
                    type="button"
                    onClick={onExclude}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-line bg-paper px-4 py-2.5 text-xs font-extrabold text-amber-ink transition hover:bg-amber-soft active:scale-[0.99]"
                  >
                    {meta.actionExcludeLabel}
                  </button>
                )}
              </div>
            </div>
          ) : reviewComplete ? (
            <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-brand-line bg-brand-soft p-4">
              <div className="flex items-center gap-2.5 text-[12px] font-semibold text-brand">
                <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
                Отзыв отправлен
              </div>
              <button
                type="button"
                onClick={onReviewClick}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-line bg-paper px-4 py-2.5 text-xs font-extrabold text-brand-ink transition hover:bg-brand-soft active:scale-[0.99]"
              >
                Изменить отзыв
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-brand-line bg-brand-soft px-4 py-3 text-[12px] font-semibold text-brand">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              От вас пока ничего не требуется
            </div>
          )}
        </div>
        </div>

        {isDeliveryView &&
          shipmentMode === "partial" &&
          deliveryParts.length > 0 && (
            <div
              ref={deliveryDetailsRef}
              data-delivery-details-accordion="true"
              className="relative mt-5"
            >
              <button
                ref={deliveryTriggerRef}
                type="button"
                onClick={() => {
                  if (!deliveryDetailsOpen) {
                    setDeliveryDropdown(
                      getDropdownPlacement(deliveryTriggerRef.current),
                    );
                  }
                  setDeliveryDetailsOpen((previous) => !previous);
                }}
                aria-expanded={deliveryDetailsOpen}
                aria-controls="delivery-details-panel"
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface-muted px-3.5 py-3 text-left transition hover:bg-surface-hover sm:px-4"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line bg-paper text-brand">
                    <Package className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
                      Детали доставки
                    </span>
                    <span className="mt-0.5 block text-xs font-extrabold text-ink">
                      {deliveryParts.length}{" "}
                      {deliveryParts.length === 1
                        ? "отгрузка"
                        : deliveryParts.length < 5
                          ? "отгрузки"
                          : "отгрузок"}{" "}
                      ·{" "}
                      {deliveryParts.reduce(
                        (sum, part) => sum + part.positionsCount,
                        0,
                      )}{" "}
                      позиций
                    </span>
                    <span
                      data-delivery-parts-inline="true"
                      className="mt-1.5 flex flex-wrap items-center gap-1.5"
                    >
                      {deliveryParts.map((part) => {
                        const partMeta = PART_STATUS_META[part.status];
                        const partStyles = TONE_STYLES[partMeta.tone];
                        return (
                          <span
                            key={part.id}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${partStyles.pill}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${partStyles.dot}`}
                            />
                            {part.title}: {partMeta.label}
                          </span>
                        );
                      })}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-muted">
                  {deliveryDetailsOpen ? "Скрыть" : "Показать"}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      deliveryDetailsOpen ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {deliveryDetailsOpen && (
                <div
                  id="delivery-details-panel"
                  data-delivery-details-panel="true"
                  data-dropdown-placement={
                    deliveryDropdown.openUp ? "up" : "down"
                  }
                  style={{ maxHeight: `${deliveryDropdown.maxHeight}px` }}
                  className={`dropdown-panel absolute left-0 right-0 z-30 overflow-y-auto rounded-2xl border border-line bg-paper p-3.5 shadow-lift sm:p-4 ${
                    deliveryDropdown.openUp
                      ? "dropdown-panel-up bottom-[calc(100%+8px)]"
                      : "dropdown-panel-down top-[calc(100%+8px)]"
                  }`}
                >
                  <ul className="grid gap-2.5 lg:grid-cols-2">
                    {deliveryParts.map((part) => {
                      const partMeta = PART_STATUS_META[part.status];
                      const partStyles = TONE_STYLES[partMeta.tone];
                      const eta = part.eta
                        ? part.eta.replace(/(\d+)-(\d+)/g, "$1–$2")
                        : null;

                      return (
                        <li
                          key={part.id}
                          data-delivery-part={part.id}
                          data-delivery-part-status={part.status}
                          className="rounded-xl border border-line bg-paper p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-ink">
                                {part.title}
                              </div>
                              <div className="mt-0.5 text-[10px] leading-snug text-muted">
                                {part.positionsCount} поз. ·{" "}
                                {formatMoney(part.amount)}
                              </div>
                            </div>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${partStyles.pill}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${partStyles.dot}`}
                              />
                              {partMeta.label}
                            </span>
                          </div>

                          {eta && (
                            <div className="mt-2 text-[10px] font-medium text-muted">
                              {eta}
                            </div>
                          )}

                          <ul className="mt-2.5 space-y-1.5 border-t border-line pt-2.5">
                            {part.items.map((item) => (
                              <li
                                key={item.id}
                                className="flex items-start justify-between gap-2 text-[10px] leading-snug"
                              >
                                <span className="min-w-0 text-ink-soft">
                                  <span className="font-extrabold text-ink">
                                    {item.id}.
                                  </span>{" "}
                                  {item.name}
                                </span>
                                <span className="shrink-0 text-right font-semibold text-muted">
                                  {item.quantity} {item.unit}
                                  <span className="block text-[9px] font-medium text-muted/80">
                                    {formatMoney(item.amount)}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}

        <div className="mt-7 border-t border-line pt-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
              {isDeliveryView ? "Этапы доставки" : "Этапы обработки"}
            </div>
            <div className="hidden items-center gap-1.5 text-[11px] font-medium text-muted sm:flex">
              <Clock className="h-3.5 w-3.5" />
              {isDeliveryView
                ? reviewComplete
                  ? "Спасибо за отзыв"
                  : "После получения можно оставить отзыв"
                : "Оплата учитывается отдельно"}
            </div>
          </div>

          {/* Desktop timeline */}
          <ol
            className={`hidden sm:grid ${
              isDeliveryView ? "sm:grid-cols-3" : "sm:grid-cols-4"
            }`}
          >
            {timelineSteps.map((step, index) => {
              const state = stepState(index);
              const nextState = stepState(index + 1);
              const lineDone = nextState === "done" || nextState === "current";
              return (
                <li
                  key={step.key}
                  data-status-timeline-step={step.key}
                  data-state={state}
                  className="min-w-0"
                >
                  <div className="flex items-center">
                    <StepIcon
                      key={`${step.key}-${state}-${reviewComplete ? "reviewed" : "plain"}`}
                      state={state}
                      tone={tone}
                      index={index}
                      kind={stepKind(index)}
                      starFilled={reviewComplete}
                    />
                    {index < timelineSteps.length - 1 && (
                      <span className="relative ml-2 mr-2 h-[2px] flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className={`absolute inset-0 origin-left rounded-full bg-brand/55 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            lineDone ? "scale-x-100" : "scale-x-0"
                          }`}
                        />
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 pr-2">
                    <div
                      className={`text-[12px] font-bold leading-tight transition-colors duration-300 ${
                        state === "future" ? "text-muted" : "text-ink"
                      }`}
                    >
                      {step.label}
                    </div>
                    <div className="mt-0.5 text-[10px] leading-snug text-muted">
                      {step.caption}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Mobile timeline */}
          <ol className="space-y-0 sm:hidden">
            {timelineSteps.map((step, index) => {
              const state = stepState(index);
              const lineDone = stepState(index + 1) !== "future";
              return (
                <li
                  key={step.key}
                  data-status-timeline-step={step.key}
                  data-state={state}
                  className="relative flex gap-3 pb-4 last:pb-0"
                >
                  {index < timelineSteps.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-[17px] top-9 h-[calc(100%-28px)] w-[2px] overflow-hidden rounded-full bg-line"
                    >
                      <span
                        className={`absolute inset-0 origin-top bg-brand/50 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          lineDone ? "scale-y-100" : "scale-y-0"
                        }`}
                      />
                    </span>
                  )}
                  <StepIcon
                    key={`${step.key}-${state}-${reviewComplete ? "reviewed" : "plain"}`}
                    state={state}
                    tone={tone}
                    index={index}
                    kind={stepKind(index)}
                    starFilled={reviewComplete}
                  />
                  <div className="pt-1.5">
                    <div
                      className={`text-xs font-bold transition-colors duration-300 ${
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
        </div>
      </div>
    </section>
  );
}
