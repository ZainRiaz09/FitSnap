import type { CartProduct } from "../features/cart/cartSlice";

export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "cancelled";

export type StoredOrder = {
  id: string;
  userEmail: string;
  orderDate: string;
  products: CartProduct[];
  total: number;
  paymentMethod: string;
  customerDetails: Record<string, string>;
  status: OrderStatus;
};

export const ORDERS_KEY = "fitsnap_orders";
/** Pre-rename key; read once so existing shoppers keep their history. */
const LEGACY_KEY = "lamsah_orders";

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "cancelled", label: "Cancelled" },
];

function normalizeStatus(s: unknown): OrderStatus {
  const allowed: OrderStatus[] = ["pending", "paid", "processing", "shipped", "cancelled"];
  if (typeof s === "string" && allowed.includes(s as OrderStatus)) return s as OrderStatus;
  return "pending";
}

function readRaw(): string | null {
  const current = localStorage.getItem(ORDERS_KEY);
  if (current) return current;
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) localStorage.setItem(ORDERS_KEY, legacy);
  return legacy;
}

export function loadOrders(): StoredOrder[] {
  try {
    const raw = readRaw();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((o: StoredOrder & { status?: unknown }) => ({
      ...o,
      status: normalizeStatus(o.status),
    }));
  } catch {
    return [];
  }
}

export function saveOrders(orders: StoredOrder[]) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function appendOrder(order: StoredOrder) {
  const next = [order, ...loadOrders()];
  saveOrders(next);
}

export function updateOrderStatus(orderId: string, status: OrderStatus) {
  const orders = loadOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return false;
  orders[idx] = { ...orders[idx], status };
  saveOrders(orders);
  return true;
}
