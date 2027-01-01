import rawOrder from "@/data/order.json";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetPath(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}

export type ItemGroup = "pipe" | "fitting" | "coupling" | "cap" | "valve";

export interface SupplierOffer {
  supplierName: string;
  supplierSku: string;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderItem {
  id: number;
  clientName: string;
  offer: SupplierOffer | null;
  quantity: number;
  unit: string;
  shippingEta: string | null;
  status: "matched" | "pending";
  group: ItemGroup;
}

export interface Payer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

const GROUP_BY_ID: Record<number, ItemGroup> = {
  1: "pipe",
  2: "pipe",
  3: "fitting",
  4: "fitting",
  5: "fitting",
  6: "coupling",
  7: "cap",
  8: "pipe",
  9: "valve",
  10: "fitting",
};

export const ORDER_ITEMS: OrderItem[] = rawOrder.items.map((item) => ({
  id: item.id,
  clientName: item.clientName,
  offer:
    item.status === "matched" && item.supplierName
      ? {
          supplierName: item.supplierName,
          supplierSku: item.supplierSku ?? "",
          unitPrice: (item.unitPriceKopecks ?? 0) / 100,
          lineTotal: (item.lineTotalKopecks ?? 0) / 100,
        }
      : null,
  quantity: item.quantity,
  unit: item.unit,
  shippingEta: item.shippingEta,
  status: item.status === "matched" ? "matched" : "pending",
  group: GROUP_BY_ID[item.id] ?? "fitting",
}));

export const ORDER = {
  number: rawOrder.number,
  paymentStatus: rawOrder.paymentStatus as "unpaid" | "paid",
  processedCount: rawOrder.processedCount,
  totalCount: rawOrder.totalCount,
  currency: rawOrder.currency,
  totalAmount: rawOrder.totalKopecks / 100,
  payer: rawOrder.payer as Payer,
  invoice: rawOrder.invoice as InvoiceInfo,
  processingNote: rawOrder.processingNote,
  items: ORDER_ITEMS,
};

const confirmedPendingOffer = rawOrder.pendingConfirmationOffer;

export const CONFIRMED_ORDER_ITEMS: OrderItem[] = ORDER_ITEMS.map((item) => {
  if (item.id !== confirmedPendingOffer.itemId) return item;
  return {
    ...item,
    offer: {
      supplierName: confirmedPendingOffer.supplierName,
      supplierSku: confirmedPendingOffer.supplierSku,
      unitPrice: confirmedPendingOffer.unitPriceKopecks / 100,
      lineTotal: confirmedPendingOffer.lineTotalKopecks / 100,
    },
    shippingEta: confirmedPendingOffer.shippingEta,
    status: "matched",
  };
});

export function itemSum(item: OrderItem): number | null {
  return item.offer ? item.offer.lineTotal : null;
}

export function itemsTotal(
  items: OrderItem[],
  options: { onlyOffers?: boolean } = {},
): number {
  return items.reduce((sum, item) => {
    if (options.onlyOffers && !item.offer) return sum;
    return sum + (item.offer?.lineTotal ?? 0);
  }, 0);
}

export const GROUP_META: Record<
  ItemGroup,
  { label: string; short: string; tone: string }
> = {
  pipe: {
    label: "Трубы",
    short: "ТР",
    tone: "bg-pipe-soft text-pipe ring-pipe-line",
  },
  fitting: {
    label: "Фитинги",
    short: "ФТ",
    tone: "bg-fitting-soft text-fitting ring-fitting-line",
  },
  coupling: {
    label: "Соединения",
    short: "СД",
    tone: "bg-coupling-soft text-coupling ring-coupling-line",
  },
  cap: {
    label: "Заглушки",
    short: "ЗГ",
    tone: "bg-cap-soft text-cap ring-cap-line",
  },
  valve: {
    label: "Запорная арматура",
    short: "КЛ",
    tone: "bg-valve-soft text-valve ring-valve-line",
  },
};

export const RUB_FORMATTER = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return RUB_FORMATTER.format(value).replace(/\u00A0/g, " ");
}

export function formatPricePerUnit(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value)} ₽`;
}
