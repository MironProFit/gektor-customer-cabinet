"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Download, FlaskConical } from "lucide-react";
import PortalHeader from "@/components/portal-header";
import DemoBar from "@/components/demo-bar";
import StatusCard from "@/components/status-card";
import SummaryCard from "@/components/summary-card";
import OrderItems from "@/components/order-items";
import PaymentCard from "@/components/payment-card";
import ShipmentCard, { type ShipmentMode } from "@/components/shipment-card";
import DeliveryCard from "@/components/delivery-card";
import ReviewCard from "@/components/review-card";
import RequisitesCard from "@/components/requisites-card";
import HowItWorksCard from "@/components/how-it-works-card";
import { ORDER, assetPath, itemsTotal } from "@/lib/order-data";
import {
  DEFAULT_DEMO_STATE,
  getDemoState,
  PROCESSING_META,
  type DeliveryStatus,
  type DemoStateId,
} from "@/lib/order-status";

export default function HomePage() {
  const [demoStateId, setDemoStateId] =
    useState<DemoStateId>(DEFAULT_DEMO_STATE);
  const [notice, setNotice] = useState<string | null>(null);
  const [shipmentMode, setShipmentMode] = useState<ShipmentMode>("single");
  const [deliveryStatus, setDeliveryStatus] =
    useState<DeliveryStatus>("shipping");

  const demo = getDemoState(demoStateId);
  const processingMeta = PROCESSING_META[demo.processing];

  const activeItems = demo.excludePending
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

  const handleDemoChange = useCallback((next: DemoStateId) => {
    setDemoStateId(next);
    if (next === "paid") setDeliveryStatus("shipping");
    setNotice(null);
  }, []);

  const handleDeliveryChange = useCallback((next: DeliveryStatus) => {
    setDeliveryStatus(next);
    setNotice(
      next === "shipping"
        ? "Заказ передан в доставку."
        : next === "in_transit"
          ? "Заказ в пути."
          : "Заказ получен. Оставьте отзыв о заказе.",
    );
  }, []);

  const handleConfirmPending = useCallback(() => {
    setDemoStateId("processing");
    setNotice(
      "Подтверждение получено. Менеджер продолжает подбор позиции №10.",
    );
  }, []);

  const handleExcludePending = useCallback(() => {
    setDemoStateId("offer_ready");
    setNotice(
      "Позиция №10 исключена. Итог 131 786 ₽ зафиксирован — счёт готов к оплате.",
    );
  }, []);

  const handlePay = useCallback(() => {
    setDemoStateId("paid");
    setDeliveryStatus("shipping");
    setNotice("Оплата получена. Заказ передан в доставку.");
  }, []);

  const deliveryStarted = demo.payment === "paid";
  const activeDelivery = deliveryStarted ? deliveryStatus : null;

  return (
    <div className="flex min-h-screen flex-col">
      <PortalHeader />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <DemoBar
          value={demoStateId}
          onChange={handleDemoChange}
          deliveryStatus={deliveryStatus}
          onDeliveryChange={handleDeliveryChange}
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
              {processingMeta.description}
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
            {demo.showInvoice && (
              <a
                href={assetPath(ORDER.invoice.url)}
                download={ORDER.invoice.filename}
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
          <div className="min-w-0 animate-rise lg:col-start-1 lg:row-start-1">
            <StatusCard
              status={demo.processing}
              onConfirm={handleConfirmPending}
              onExclude={handleExcludePending}
            />
          </div>

          <div className="relative z-10 min-w-0 lg:col-start-2 lg:row-start-1">
            <SummaryCard
              showOffers={demo.showOffers}
              showInvoice={demo.showInvoice}
              totalAmount={totalAmount}
              matchedCount={matchedCount}
              totalCount={totalCount}
              pendingCount={pendingCount}
              invoice={ORDER.invoice}
            />
          </div>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <OrderItems
              items={activeItems}
              showOffers={demo.showOffers}
              pendingAttention={demo.processing === "action_required"}
              excludedNote={
                demo.excludePending
                  ? "Позиция №10 «Тройник DN160/110 45°» исключена покупателем и не входит в заказ."
                  : undefined
              }
            />
          </div>

          <div className="flex min-w-0 flex-col gap-5 lg:col-start-2 lg:row-start-2 lg:gap-6">
            <PaymentCard
              status={demo.payment}
              onPay={demo.payment === "unpaid" ? handlePay : undefined}
            />
            <ShipmentCard mode={shipmentMode} onChange={setShipmentMode} />
            <DeliveryCard status={activeDelivery} />
            {activeDelivery === "received" && <ReviewCard />}
            <RequisitesCard payer={ORDER.payer} />
            <HowItWorksCard />
          </div>
        </div>
      </main>

      <footer className="border-t border-line/80 bg-footer/70">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1.5 px-4 py-5 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Гектор · Кабинет покупателя · Прототип</span>
          <span>
            Демонстрация оплаты в прототипе. Учебный счёт не является реальным
            платёжным документом, данные и документы вымышлены.
          </span>
        </div>
      </footer>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-rise rounded-2xl bg-ink px-4 py-3 text-xs font-semibold text-canvas shadow-lift"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
