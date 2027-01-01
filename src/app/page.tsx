"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Download, FlaskConical } from "lucide-react";
import PortalHeader from "@/components/portal-header";
import DemoBar from "@/components/demo-bar";
import StatusCard from "@/components/status-card";
import SummaryCard from "@/components/summary-card";
import OrderItems from "@/components/order-items";
import PaymentCard from "@/components/payment-card";
import DeliveryCard from "@/components/delivery-card";
import ReviewModal, { type ReviewData } from "@/components/review-modal";
import StatusHelpModal from "@/components/status-help-modal";
import CompletedOrders from "@/components/completed-orders";
import {
  CONFIRMED_ORDER_ITEMS,
  ORDER,
  assetPath,
  formatMoney,
  itemsTotal,
} from "@/lib/order-data";
import {
  DEFAULT_DEMO_STATE,
  getDemoState,
  PROCESSING_META,
  type DeliveryStatus,
  type DemoStateId,
} from "@/lib/order-status";
import {
  buildDeliveryParts,
  type ShipmentMode,
} from "@/lib/delivery";

export default function HomePage() {
  const [demoStateId, setDemoStateId] =
    useState<DemoStateId>(DEFAULT_DEMO_STATE);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingConfirmed, setPendingConfirmed] = useState(false);
  const [shipmentMode, setShipmentMode] = useState<ShipmentMode | null>(null);
  const [deliveryStatus, setDeliveryStatus] =
    useState<DeliveryStatus>("shipping");
  const [helpOpen, setHelpOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [review, setReview] = useState<ReviewData | null>(null);

  const demo = getDemoState(demoStateId);
  const processingMeta = PROCESSING_META[demo.processing];

  const activeItems = pendingConfirmed
    ? CONFIRMED_ORDER_ITEMS
    : demo.excludePending
      ? ORDER.items.filter((item) => Boolean(item.offer))
      : ORDER.items;
  const totalCount = activeItems.length;
  const matchedCount = demo.showOffers
    ? activeItems.filter((item) => Boolean(item.offer)).length
    : 0;
  const pendingCount = demo.showOffers
    ? activeItems.filter((item) => !item.offer).length
    : activeItems.length;
  const totalAmount = itemsTotal(activeItems);
  const isPreliminary = demo.showOffers && pendingCount > 0;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleDemoChange = useCallback(
    (next: DemoStateId) => {
      if (next === demoStateId) return;
      setDemoStateId(next);
      setReview(null);
      setReviewOpen(false);
      if (next !== "paid") setPendingConfirmed(false);
      if (next === "paid") {
        setDeliveryStatus("shipping");
        setShipmentMode(null);
      }
      setNotice(null);
    },
    [demoStateId],
  );

  const handleDeliveryChange = useCallback(
    (next: DeliveryStatus) => {
      if (!shipmentMode) {
        setDeliveryStatus("shipping");
        setReview(null);
        setReviewOpen(false);
        setNotice("Выберите способ отправки: одним местом или по частям.");
        return;
      }
      if (next === deliveryStatus) return;
      setDeliveryStatus(next);
      setReview(null);
      setReviewOpen(false);
      setNotice(
        next === "shipping"
          ? "Заказ передан в доставку."
          : next === "in_transit"
            ? "Заказ в пути."
            : "Заказ получен. Оставьте отзыв о заказе.",
      );
    },
    [deliveryStatus, shipmentMode],
  );

  const handleConfirmPending = useCallback(() => {
    setPendingConfirmed(true);
    setDemoStateId("offer_ready");
    setReview(null);
    setReviewOpen(false);
    setNotice(
      `Позиция №10 подтверждена и подобрана. В заказе 10 позиций, итог ${formatMoney(
        itemsTotal(CONFIRMED_ORDER_ITEMS),
      )} — счёт готов к оплате.`,
    );
  }, []);

  const handleExcludePending = useCallback(() => {
    setPendingConfirmed(false);
    setDemoStateId("offer_ready");
    setReview(null);
    setReviewOpen(false);
    setNotice(
      "Позиция №10 исключена. Итог 131 786 ₽ зафиксирован — счёт готов к оплате.",
    );
  }, []);

  const handlePay = useCallback(() => {
    setDemoStateId("paid");
    setDeliveryStatus("shipping");
    setReview(null);
    setReviewOpen(false);
    setShipmentMode(null);
    setNotice("Оплата получена. Выберите способ отправки заказа.");
  }, []);

  const handleShipmentSelect = useCallback(
    (mode: ShipmentMode) => {
      if (shipmentMode === mode) return;
      setShipmentMode(mode);
      setNotice(
        `Способ отправки: ${mode === "single" ? "Одним местом" : "По частям"}.`,
      );
    },
    [shipmentMode],
  );

  const handleHelpOpen = useCallback(() => {
    setHelpOpen(true);
  }, []);

  const handleHelpClose = useCallback(() => {
    setHelpOpen(false);
  }, []);

  const handleReviewClick = useCallback(() => {
    setReviewOpen(true);
  }, []);

  const handleReviewClose = useCallback(() => {
    setReviewOpen(false);
  }, []);

  const handleReviewSubmit = useCallback((nextReview: ReviewData) => {
    setReview(nextReview);
    setReviewOpen(false);
    setNotice(
      `Спасибо за отзыв! Ваша оценка — ${nextReview.rating} из 5.`,
    );
  }, []);

  const processingDescription =
    pendingConfirmed && demo.processing === "offer_ready"
      ? `Позиция №10 «Тройник DN160/110 45°» подтверждена покупателем и подобрана у поставщика. В заказе 10 подобранных позиций, итог ${formatMoney(totalAmount)} зафиксирован и входит в финальный счёт.`
      : pendingConfirmed && demo.processing === "closed"
        ? "Оплата по счёту получена, заказ передан в доставку. В заказе 10 позиций, включая подтверждённую позицию №10."
        : processingMeta.description;
  const deliveryStarted = demo.payment === "paid";
  const activeDelivery = deliveryStarted ? deliveryStatus : null;
  const reviewSubmitted = review !== null;
  const statusAnimationKey = [
    demoStateId,
    pendingConfirmed ? "confirmed" : "base",
    shipmentMode ?? "no-shipment",
    activeDelivery ?? "no-delivery",
    reviewSubmitted
      ? `review-${review?.rating ?? 0}-${review?.comment.length ?? 0}`
      : "no-review",
  ].join("|");
  const shipmentParts =
    shipmentMode && activeDelivery
      ? buildDeliveryParts(activeItems, shipmentMode, activeDelivery)
      : [];
  const isCompletedOrder = activeDelivery === "received";
  const currentOrderHistory = isCompletedOrder
    ? {
        number: ORDER.number,
        completedAt: "2 января 2027",
        delivery:
          shipmentMode === "partial"
            ? "По частям"
            : shipmentMode === "single"
              ? "Одним местом"
              : "Доставка",
        items: activeItems,
      }
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <PortalHeader
        showInvoice={demo.showInvoice}
        isPreliminary={isPreliminary}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <DemoBar
          value={demoStateId}
          onChange={handleDemoChange}
          deliveryStatus={deliveryStatus}
          onDeliveryChange={handleDeliveryChange}
          hintOverride={
            pendingConfirmed && demoStateId === "offer_ready"
              ? `Позиция №10 подтверждена: 10 из 10 позиций подобраны, итог ${formatMoney(totalAmount)} финальный.`
              : null
          }
        />

        <div className="mt-5 flex flex-col gap-4 sm:mt-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <nav
              aria-label="Навигация по разделу"
              className="flex items-center gap-1.5 text-[11px] font-semibold text-muted"
            >
              <span>Заявки</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-ink-soft">№ {ORDER.number}</span>
            </nav>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h1 className="text-[28px] font-extrabold leading-none tracking-[-0.045em] text-ink sm:text-[34px]">
                Заявка № {ORDER.number}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                <FlaskConical className="h-3 w-3 text-amber" />
                Учебные данные
              </span>
            </div>
            <p className="mt-2 max-w-[680px] text-[13px] leading-relaxed text-muted sm:text-sm">
              {processingDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-2 text-[11px] font-bold text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {totalCount} позиций
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-2 text-[11px] font-bold text-ink-soft">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPreliminary ? "bg-amber" : "bg-brand"
                }`}
              />
              {demo.showInvoice
                ? `${ORDER.invoice.number}${
                    isPreliminary ? " · предварительный" : " · финальный"
                  }`
                : "Счёт не сформирован"}
            </div>
            {demo.showInvoice && !isCompletedOrder && (
              <a
                href={assetPath(ORDER.invoice.url)}
                download={ORDER.invoice.filename}
                data-header-invoice-link="true"
                className="inline-flex items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[11px] font-extrabold text-ink shadow-sm ring-1 ring-line transition hover:bg-surface-hover hover:ring-line-strong"
              >
                <Download className="h-3.5 w-3.5 text-brand" />
                {isPreliminary
                  ? "Скачать предварительный расчёт"
                  : "Скачать счёт PDF"}
              </a>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="relative z-20 min-w-0 animate-rise lg:col-start-1 lg:row-start-1">
            <StatusCard
              status={demo.processing}
              deliveryStatus={activeDelivery}
              shipmentMode={shipmentMode}
              deliveryParts={shipmentParts}
              pendingConfirmed={pendingConfirmed}
              orderTotal={totalAmount}
              reviewSubmitted={reviewSubmitted}
              reviewRating={review?.rating ?? null}
              onConfirm={handleConfirmPending}
              onExclude={handleExcludePending}
              onChooseShipment={handleShipmentSelect}
              onReviewClick={handleReviewClick}
              onHelpClick={handleHelpOpen}
              contentKey={statusAnimationKey}
            />
          </div>

          <div className="contents lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
            <div className="relative z-10 order-1 min-w-0 lg:order-none">
              <SummaryCard
                showOffers={demo.showOffers}
                showInvoice={demo.showInvoice}
                totalAmount={totalAmount}
                matchedCount={matchedCount}
                totalCount={totalCount}
                pendingCount={pendingCount}
                invoice={ORDER.invoice}
                isPaid={demo.payment === "paid"}
                isCompleted={isCompletedOrder}
              />
            </div>

            {!isCompletedOrder && (
              <div
                key={`payment-${demo.payment}`}
                className="order-3 min-w-0 animate-panel-enter lg:order-none"
              >
                <PaymentCard
                  status={demo.payment}
                  onPay={demo.payment === "unpaid" ? handlePay : undefined}
                />
              </div>
            )}

            {activeDelivery && !isCompletedOrder && (
              <div
                key={`delivery-${activeDelivery}-${shipmentMode ?? "unset"}`}
                className="order-3 min-w-0 animate-panel-enter lg:order-none"
              >
                <DeliveryCard status={activeDelivery} mode={shipmentMode} />
              </div>
            )}
          </div>

          {isCompletedOrder ? (
            <div
              key="completed-orders"
              className="order-2 min-w-0 animate-panel-enter lg:order-none lg:col-start-1 lg:row-start-2"
            >
              <CompletedOrders currentOrder={currentOrderHistory} />
            </div>
          ) : (
            <div
              key="active-items"
              className="order-2 min-w-0 animate-panel-enter lg:order-none lg:col-start-1 lg:row-start-2"
            >
              <OrderItems
                items={activeItems}
                showOffers={demo.showOffers}
                pendingAttention={demo.processing === "action_required"}
                excludedNote={
                  !pendingConfirmed && demo.excludePending
                    ? "Позиция №10 «Тройник DN160/110 45°» исключена покупателем и не входит в заказ."
                    : undefined
                }
                orderNumber={ORDER.number}
              />
            </div>
          )}
        </div>

        {!isCompletedOrder && (
          <div className="mt-5 animate-panel-enter sm:mt-6">
            <CompletedOrders />
          </div>
        )}
      </main>

      <footer className="border-t border-line/80 bg-footer/70">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2.5 px-4 py-5 text-[11px] text-muted sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <span>Гектор · Кабинет покупателя · Прототип</span>
            <span>
              Демонстрация оплаты в прототипе. Учебный счёт не является реальным
              платёжным документом, данные и документы вымышлены.
            </span>
          </div>
          <div
            data-developer-credit="true"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line/80 pt-2.5"
          >
            <span>
              Разработано{" "}
              <a
                href="https://klichapp.ru/dev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand underline-offset-2 hover:underline"
              >
                Miron WebDev
              </a>{" "}
              в качестве тестового задания.
            </span>
            <span
              aria-hidden
              className="hidden text-line-strong sm:inline"
            >
              ·
            </span>
            <a
              href="https://klichapp.ru/dev"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand underline-offset-2 hover:underline"
            >
              Контакты: https://klichapp.ru/dev
            </a>
          </div>
        </div>
      </footer>

      <StatusHelpModal open={helpOpen} onClose={handleHelpClose} />

      <ReviewModal
        open={reviewOpen}
        onClose={handleReviewClose}
        onSubmit={handleReviewSubmit}
        initialReview={review}
        orderNumber={ORDER.number}
        positionsCount={totalCount}
        totalLabel={formatMoney(totalAmount)}
      />

      {notice && (
        <div
          key={notice}
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-5 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl bg-ink px-4 py-3 text-xs font-semibold text-canvas shadow-lift"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
