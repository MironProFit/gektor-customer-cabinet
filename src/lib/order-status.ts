export type ProcessingStatus =
  | "received"
  | "processing"
  | "action_required"
  | "offer_ready"
  | "closed";

export type PaymentStatus = "not_invoiced" | "unpaid" | "paid";

export type DemoStateId =
  | "received"
  | "processing"
  | "action_required"
  | "offer_ready"
  | "paid";

export type DemoStateGroup = "processing" | "payment";

export type StatusTone = "sky" | "emerald" | "amber" | "rose" | "slate";

export interface ProcessingMeta {
  label: string;
  tone: StatusTone;
  eyebrow: string;
  description: string;
  next: string;
  stepIndex: number;
  actionRequired: boolean;
  actionLabel?: string;
  actionExcludeLabel?: string;
  actionHint?: string;
}

export const PROCESSING_STEPS = [
  {
    key: "received",
    label: "Заявка получена",
    caption: "Список товаров в системе",
  },
  {
    key: "processing",
    label: "Подбираем товары",
    caption: "Поставщики, цены и сроки",
  },
  {
    key: "offer_ready",
    label: "Предложение готово",
    caption: "Финальный состав и счёт",
  },
  {
    key: "closed",
    label: "Оплата получена",
    caption: "Передача в доставку",
  },
] as const;

export const PROCESSING_META: Record<ProcessingStatus, ProcessingMeta> = {
  received: {
    label: "Заявка получена",
    tone: "sky",
    eyebrow: "Первый этап",
    description:
      "Заявка зарегистрирована и передана менеджеру. Мы проверяем список позиций и готовим его к подбору у поставщиков.",
    next: "Начнём подбирать товары. Пока итог не рассчитан, счёт не сформирован и оплата недоступна.",
    stepIndex: 0,
    actionRequired: false,
  },
  processing: {
    label: "Подбираем товары",
    tone: "emerald",
    eyebrow: "Идёт обработка",
    description:
      "Менеджер проверяет позиции и подбирает товары поставщиков. 9 из 10 позиций уже подобраны — по последней пока нет цены.",
    next: "Пока по позиции №10 нет предложения, сумма 131 786 ₽ предварительная. Оплата откроется после завершения подбора.",
    stepIndex: 1,
    actionRequired: false,
  },
  action_required: {
    label: "Нужно уточнение",
    tone: "amber",
    eyebrow: "Нужно ваше действие",
    description:
      "По позиции №10 «Тройник DN160/110 45°» нет предложения поставщика. Подтвердите её актуальность или исключите из заказа.",
    next: "После подтверждения менеджер продолжит подбор. Если исключить позицию, 9 оставшихся позиций и сумма 131 786 ₽ станут финальными.",
    stepIndex: 1,
    actionRequired: true,
    actionLabel: "Подтвердить актуальность",
    actionExcludeLabel: "Исключить позицию №10",
    actionHint:
      "Выберите, что делать с позицией №10. Пока она не закрыта, оплата недоступна.",
  },
  offer_ready: {
    label: "Предложение готово",
    tone: "emerald",
    eyebrow: "Можно оплачивать",
    description:
      "Позиция №10 исключена покупателем. В заказе 9 подобранных позиций, итог 131 786 ₽ зафиксирован и входит в финальный счёт.",
    next: "Проверьте состав заказа и оплатите счёт. После оплаты заказ перейдёт к отгрузке.",
    stepIndex: 2,
    actionRequired: false,
  },
  closed: {
    label: "Оплата получена",
    tone: "emerald",
    eyebrow: "Заказ оплачен",
    description:
      "Оплата по счёту получена, заказ передан в доставку. В заказе 9 позиций, позиция №10 исключена покупателем.",
    next: "Следите за доставкой в карточке «Доставка»: отправка, путь и получение. После получения можно оставить отзыв и оценку.",
    stepIndex: 3,
    actionRequired: false,
  },
};

export interface PaymentMeta {
  label: string;
  shortLabel: string;
  tone: StatusTone;
  description: string;
}

export const PAYMENT_META: Record<PaymentStatus, PaymentMeta> = {
  not_invoiced: {
    label: "Счёт не выставлен",
    shortLabel: "Не выставлен",
    tone: "slate",
    description:
      "Финальный счёт ещё не сформирован. Пока идёт подбор, оплата недоступна — можно скачать только предварительный расчёт.",
  },
  unpaid: {
    label: "Не оплачен",
    shortLabel: "Не оплачен",
    tone: "amber",
    description:
      "Финальное предложение готово. Счёт DEMO-853933 можно оплатить — в прототипе оплата демонстрационная.",
  },
  paid: {
    label: "Оплачен",
    shortLabel: "Оплачен",
    tone: "emerald",
    description:
      "Оплата по счёту отмечена. Заказ передан в доставку.",
  },
};

export type DeliveryStatus = "shipping" | "in_transit" | "received";

export interface DeliveryMeta {
  label: string;
  tone: StatusTone;
  description: string;
  hint: string;
  stepIndex: number;
}

export const DELIVERY_STEPS = [
  {
    key: "shipping",
    label: "Отправка",
    caption: "Передача в доставку",
  },
  {
    key: "in_transit",
    label: "В пути",
    caption: "Доставка в пути",
  },
  {
    key: "received",
    label: "Получено",
    caption: "Заказ у покупателя",
  },
] as const;

export const DELIVERY_META: Record<DeliveryStatus, DeliveryMeta> = {
  shipping: {
    label: "Отправка",
    tone: "sky",
    description:
      "Оплата получена — заказ собирается на складе и передаётся в службу доставки.",
    hint: "Следующий этап — «В пути». Мы сообщим, когда заказ отправится.",
    stepIndex: 0,
  },
  in_transit: {
    label: "В пути",
    tone: "emerald",
    description:
      "Заказ передан в службу доставки и находится в пути к вам.",
    hint: "Когда заказ прибудет, отметьте этап «Получено» — после этого можно оставить отзыв.",
    stepIndex: 1,
  },
  received: {
    label: "Получено",
    tone: "emerald",
    description:
      "Заказ доставлен и получен. Спасибо, что выбрали «Гектор»!",
    hint: "Поделитесь впечатлением о заказе — поставьте оценку и напишите отзыв в блоке ниже.",
    stepIndex: 2,
  },
};

export interface DemoState {
  id: DemoStateId;
  label: string;
  group: DemoStateGroup;
  processing: ProcessingStatus;
  payment: PaymentStatus;
  showOffers: boolean;
  showInvoice: boolean;
  excludePending: boolean;
  hint: string;
}

export const DEMO_STATES: DemoState[] = [
  {
    id: "received",
    label: "Заявка получена",
    group: "processing",
    processing: "received",
    payment: "not_invoiced",
    showOffers: false,
    showInvoice: false,
    excludePending: false,
    hint: "Начальный этап: менеджер проверяет состав заявки. Итог не рассчитан, оплата недоступна.",
  },
  {
    id: "processing",
    label: "Подбираем товары",
    group: "processing",
    processing: "processing",
    payment: "not_invoiced",
    showOffers: true,
    showInvoice: true,
    excludePending: false,
    hint: "9 из 10 позиций подобраны. Доступен предварительный расчёт; оплата откроется после завершения подбора.",
  },
  {
    id: "action_required",
    label: "Нужно уточнение",
    group: "processing",
    processing: "action_required",
    payment: "not_invoiced",
    showOffers: true,
    showInvoice: true,
    excludePending: false,
    hint: "По позиции №10 нужно решение покупателя: подтвердить актуальность или исключить её.",
  },
  {
    id: "offer_ready",
    label: "Предложение готово",
    group: "processing",
    processing: "offer_ready",
    payment: "unpaid",
    showOffers: true,
    showInvoice: true,
    excludePending: true,
    hint: "Позиция №10 исключена. 9 позиций и итог 131 786 ₽ зафиксированы — счёт готов к оплате.",
  },
  {
    id: "paid",
    label: "Оплата получена",
    group: "payment",
    processing: "closed",
    payment: "paid",
    showOffers: true,
    showInvoice: true,
    excludePending: true,
    hint: "Оплата получена. При отправке выберите способ — одним местом или по частям — и следите за доставкой.",
  },
];

export const DEFAULT_DEMO_STATE: DemoStateId = "processing";

export function getDemoState(id: DemoStateId): DemoState {
  return DEMO_STATES.find((state) => state.id === id) ?? DEMO_STATES[1];
}
