import type { OrderItem } from "@/lib/order-data";
import type { DeliveryStatus, StatusTone } from "@/lib/order-status";

export type ShipmentMode = "single" | "partial";

export type PartStatus =
  | "awaiting"
  | "preparing"
  | "shipped"
  | "in_transit"
  | "received";

export interface ShipmentPartItem {
  id: number;
  name: string;
  quantity: number;
  unit: string;
  amount: number;
}

export interface ShipmentPart {
  id: string;
  index: number;
  title: string;
  positionsCount: number;
  positionsLabel: string;
  amount: number;
  eta: string | null;
  status: PartStatus;
  items: ShipmentPartItem[];
}

export interface PartStatusMeta {
  label: string;
  tone: StatusTone;
  done: number;
  current: number;
  hint: string;
}

export const PART_STATUS_META: Record<PartStatus, PartStatusMeta> = {
  awaiting: {
    label: "Ожидает склад",
    tone: "slate",
    done: 0,
    current: -1,
    hint: "Позиции ещё не поступили на склад",
  },
  preparing: {
    label: "Собирается на складе",
    tone: "sky",
    done: 0,
    current: 0,
    hint: "Ждём поступления всех позиций на склад",
  },
  shipped: {
    label: "Отправлена",
    tone: "sky",
    done: 1,
    current: -1,
    hint: "Передана в службу доставки",
  },
  in_transit: {
    label: "В пути",
    tone: "emerald",
    done: 1,
    current: 1,
    hint: "Едет к покупателю",
  },
  received: {
    label: "Получено",
    tone: "emerald",
    done: 3,
    current: -1,
    hint: "Доставлено покупателю",
  },
};

export const PART_STAGES = ["Отправка", "В пути", "Получено"] as const;

function formatPositions(ids: number[]): string {
  if (ids.length === 0) return "—";
  const sorted = [...ids].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let previous = sorted[0];

  for (let index = 1; index < sorted.length; index += 1) {
    const current = sorted[index];
    if (current === previous + 1) {
      previous = current;
      continue;
    }
    ranges.push(start === previous ? `${start}` : `${start}–${previous}`);
    start = current;
    previous = current;
  }
  ranges.push(start === previous ? `${start}` : `${start}–${previous}`);
  return `№ ${ranges.join(", ")}`;
}

function partTotal(items: OrderItem[]): number {
  return items.reduce((sum, item) => sum + (item.offer?.lineTotal ?? 0), 0);
}

function partItems(items: OrderItem[]): ShipmentPartItem[] {
  return items.map((item) => ({
    id: item.id,
    name: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    amount: item.offer?.lineTotal ?? 0,
  }));
}

function partialPartStatus(
  index: number,
  totalParts: number,
  deliveryStatus: DeliveryStatus,
): PartStatus {
  if (deliveryStatus === "received") return "received";
  if (deliveryStatus === "in_transit") {
    if (index === 0) return "in_transit";
    if (index === totalParts - 1) return "shipped";
    return "in_transit";
  }
  if (index === 0) return "shipped";
  return "awaiting";
}

export function buildDeliveryParts(
  items: OrderItem[],
  mode: ShipmentMode,
  deliveryStatus: DeliveryStatus,
): ShipmentPart[] {
  const available = items.filter((item) => Boolean(item.offer));
  if (available.length === 0) return [];

  if (mode === "single") {
    const status: PartStatus =
      deliveryStatus === "received"
        ? "received"
        : deliveryStatus === "in_transit"
          ? "in_transit"
          : "preparing";

    return [
      {
        id: "single",
        index: 1,
        title: "Заказ целиком",
        positionsCount: available.length,
        positionsLabel: formatPositions(available.map((item) => item.id)),
        amount: partTotal(available),
        eta: "После поступления всех позиций на склад",
        status,
        items: partItems(available),
      },
    ];
  }

  const groups = new Map<string, OrderItem[]>();
  available.forEach((item) => {
    const key = item.shippingEta ?? "Срок уточняется";
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  });

  const entries = Array.from(groups.entries());
  return entries.map(([eta, groupItems], index) => ({
    id: `part-${index + 1}`,
    index: index + 1,
    title: entries.length > 1 ? `Часть ${index + 1}` : "Заказ целиком",
    positionsCount: groupItems.length,
    positionsLabel: formatPositions(groupItems.map((item) => item.id)),
    amount: partTotal(groupItems),
    eta,
    status: partialPartStatus(index, entries.length, deliveryStatus),
    items: partItems(groupItems),
  }));
}

function pluralize(count: number, one: string, few: string, many: string): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;
  if (lastOne === 1 && lastTwo !== 11) return one;
  if (lastOne >= 2 && lastOne <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}

export function describePartialShipments(parts: ShipmentPart[]): string {
  if (parts.length === 0) return "";
  const counts = parts.map((part) => part.positionsCount);
  const lastCount = counts[counts.length - 1] ?? 0;
  const partWord = pluralize(parts.length, "часть", "части", "частей");
  const positionWord = pluralize(lastCount, "позиция", "позиции", "позиций");
  return `${parts.length} ${partWord}: ${counts.join(" и ")} ${positionWord}`;
}
