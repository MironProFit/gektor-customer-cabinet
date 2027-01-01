"use client";

import { CreditCard, PackageSearch, ReceiptText, Truck } from "lucide-react";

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
    title: "Отгрузка",
    text: "Можно выбрать отправку одним местом — только после поступления всех позиций на склад, или по частям — по мере поступления. Отгрузка начинается после оплаты.",
  },
];

export default function HowItWorksCard() {
  return (
    <section
      className="rounded-[28px] border border-line bg-paper p-5 shadow-card sm:p-6"
      aria-labelledby="how-title"
    >
      <h2
        id="how-title"
        className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted"
      >
        Как читать статусы
      </h2>
      <div className="mt-4 space-y-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="flex gap-3">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-surface-icon text-brand ring-1 ring-line">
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
    </section>
  );
}
