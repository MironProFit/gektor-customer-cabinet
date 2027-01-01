export type ProcessingStatus = "received" | "processing" | "action_required";

export type PaymentStatus = "unpaid" | "paid";

export type DemoStateId =
  | "received"
  | "processing"
  | "action_required"
  | "paid";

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
    caption: "Состав и счёт",
  },
  {
    key: "closed",
    label: "Заявка закрыта",
    caption: "Оплата и отгрузка",
  },
] as const;

export const PROCESSING_META: Record<ProcessingStatus, ProcessingMeta> = {
  received: {
    label: "Заявка получена",
    tone: "sky",
    eyebrow: "Первый этап",
    description:
      "Заявка зарегистрирована и передана менеджеру. Мы проверяем список позиций и готовим его к подбору у поставщиков.",
    next: "Начнём подбирать товары и сообщим, когда появится предложение с ценами и сроками.",
    stepIndex: 0,
    actionRequired: false,
  },
  processing: {
    label: "Подбираем товары",
    tone: "emerald",
    eyebrow: "Идёт обработка",
    description:
      "Менеджер проверяет позиции и подбирает товары поставщиков. 9 из 10 позиций уже подобраны — осталось закрыть последнюю.",
    next: "Когда все позиции будут подобраны, зафиксируем цены и сроки и сформируем финальное предложение.",
    stepIndex: 1,
    actionRequired: false,
  },
  action_required: {
    label: "Нужно уточнение",
    tone: "amber",
    eyebrow: "Нужно ваше действие",
    description:
      "По позиции №10 «Тройник DN160/110 45°» нужен ответ покупателя, чтобы завершить подбор. Остальные 9 позиций уже подобраны.",
    next: "После вашего подтверждения менеджер завершит подбор и обновит предложение и счёт.",
    stepIndex: 1,
    actionRequired: true,
    actionLabel: "Подтвердить актуальность",
    actionHint:
      "Подтвердите, что позиция №10 всё ещё актуальна — менеджер продолжит подбор без задержки.",
  },
};

export interface PaymentMeta {
  label: string;
  shortLabel: string;
  tone: StatusTone;
  description: string;
}

export const PAYMENT_META: Record<PaymentStatus, PaymentMeta> = {
  unpaid: {
    label: "Не оплачен",
    shortLabel: "Не оплачен",
    tone: "amber",
    description:
      "Учебный счёт DEMO-853933 сформирован и доступен для скачивания. Оплата — отдельный от обработки заявки процесс: в прототипе реальный платёж не проводится.",
  },
  paid: {
    label: "Оплачен",
    shortLabel: "Оплачен",
    tone: "emerald",
    description:
      "Оплата по счёту отмечена. Статус оплаты отображается отдельно от этапа обработки заявки — подбор товаров при этом идёт своим сценарием.",
  },
};

export interface DemoState {
  id: DemoStateId;
  label: string;
  processing: ProcessingStatus;
  payment: PaymentStatus;
  showOffers: boolean;
  showInvoice: boolean;
  hint: string;
}

export const DEMO_STATES: DemoState[] = [
  {
    id: "received",
    label: "Заявка получена",
    processing: "received",
    payment: "unpaid",
    showOffers: false,
    showInvoice: false,
    hint: "Начальный этап: заявка в системе, подбор ещё не начат.",
  },
  {
    id: "processing",
    label: "Подбираем товары",
    processing: "processing",
    payment: "unpaid",
    showOffers: true,
    showInvoice: true,
    hint: "Рабочий сценарий учебной заявки: 9 из 10 позиций подобраны, одна ожидает.",
  },
  {
    id: "action_required",
    label: "Нужно уточнение",
    processing: "action_required",
    payment: "unpaid",
    showOffers: true,
    showInvoice: true,
    hint: "Ветка с действием покупателя: по позиции №10 нужно подтверждение.",
  },
  {
    id: "paid",
    label: "Оплата получена",
    processing: "processing",
    payment: "paid",
    showOffers: true,
    showInvoice: true,
    hint: "Показывает, что оплата меняется отдельно от этапа обработки заявки.",
  },
];

export const DEFAULT_DEMO_STATE: DemoStateId = "processing";

export function getDemoState(id: DemoStateId): DemoState {
  return DEMO_STATES.find((state) => state.id === id) ?? DEMO_STATES[1];
}
