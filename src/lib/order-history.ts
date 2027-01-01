import { ORDER_ITEMS, type OrderItem } from "@/lib/order-data";

export interface CompletedOrder {
  id: string;
  number: string;
  completedAt: string;
  delivery: string;
  itemIds: number[];
}

export const COMPLETED_ORDERS: CompletedOrder[] = [
  {
    id: "order-841204",
    number: "841204",
    completedAt: "18 октября 2026",
    delivery: "Одним местом",
    itemIds: [1, 3, 6, 7],
  },
  {
    id: "order-847560",
    number: "847560",
    completedAt: "2 декабря 2026",
    delivery: "По частям",
    itemIds: [2, 4, 5],
  },
];

export function getCompletedOrderItems(order: CompletedOrder): OrderItem[] {
  return order.itemIds
    .map((id) => ORDER_ITEMS.find((item) => item.id === id))
    .filter((item): item is OrderItem => Boolean(item));
}
