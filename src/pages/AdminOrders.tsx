import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Inbox, RefreshCcw } from "lucide-react";
import customFetch from "../axios/custom";
import { ORDER_STATUS_OPTIONS, type OrderStatus, type StoredOrder } from "../utils/orders";
import AdminShell from "../components/admin/AdminShell";
import { Badge, Card, EmptyState, ListSkeleton, StatCard, assetSrc } from "../components/ui";
import Button from "../components/ui/Button";
import { Select } from "../components/ui/Input";

const STATUS_TONE: Record<OrderStatus, "warning" | "success" | "danger" | "brand"> = {
  pending: "warning",
  paid: "success",
  processing: "brand",
  shipped: "success",
  cancelled: "danger",
};

const AdminOrders = () => {
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const reload = async () => {
    setLoading(true);
    try {
      const { data } = await customFetch.get<StoredOrder[]>("/orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
      toast.error("Could not load orders from API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const sorted = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      ),
    [orders]
  );

  const visible = useMemo(
    () => (statusFilter === "all" ? sorted : sorted.filter((o) => o.status === statusFilter)),
    [sorted, statusFilter]
  );

  const revenue = useMemo(
    () =>
      orders.reduce(
        (sum, o) => sum + Number(o.total ?? (o as unknown as { subtotal?: number }).subtotal ?? 0),
        0
      ),
    [orders]
  );
  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === "pending").length,
    [orders]
  );

  const onStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await customFetch.patch(`/orders/${encodeURIComponent(orderId)}`, { status });
      await reload();
      toast.success("Order status updated");
    } catch {
      toast.error("Could not update order status");
    }
  };

  return (
    <AdminShell
      title="Orders"
      description="Every order from the API, newest first. Update fulfilment status inline."
      actions={
        <Button
          variant="secondary"
          leadingIcon={<RefreshCcw size={15} />}
          onClick={reload}
          isLoading={loading}
          loadingText="Refreshing"
        >
          Refresh
        </Button>
      }
      meta={
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total orders" value={String(orders.length)} />
          <StatCard label="Awaiting action" value={String(pendingCount)} hint="Status: pending" />
          <StatCard label="Gross revenue" value={`$${revenue.toFixed(2)}`} />
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label htmlFor="order-status-filter" className="lm-label">
          Filter
        </label>
        <Select
          id="order-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | OrderStatus)}
          className="h-9 w-48"
        >
          <option value="all">All statuses</option>
          {ORDER_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <span className="text-xs text-muted">
          {visible.length} of {orders.length}
        </span>
      </div>

      {loading ? (
        <Card padding="md">
          <ListSkeleton rows={3} />
        </Card>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Inbox size={22} />}
          title={orders.length ? "No orders with that status" : "No orders yet"}
          description={
            orders.length
              ? "Try a different status filter."
              : "Complete a checkout to see orders appear here. If you expected data, check that the API is running."
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const email =
              order.userEmail ??
              (order as unknown as { data?: { emailAddress?: string } }).data?.emailAddress ??
              "—";
            const payment =
              (order.paymentMethod ??
                (order as unknown as { data?: { paymentType?: string } }).data?.paymentType) ===
              "cod"
                ? "Cash on delivery"
                : "Bank / card";
            const status = ORDER_STATUS_OPTIONS.some((o) => o.value === order.status)
              ? order.status
              : "pending";

            return (
              <Card key={order.id} padding="none" className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-mono text-sm font-semibold">#{order.id}</p>
                      <Badge tone={STATUS_TONE[status]} size="sm" dot>
                        {status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {new Date(order.orderDate).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label htmlFor={`status-${order.id}`} className="sr-only">
                      Status for order {order.id}
                    </label>
                    <Select
                      id={`status-${order.id}`}
                      value={status}
                      onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                      className="h-9 w-40"
                    >
                      {ORDER_STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_16rem]">
                  <div>
                    <p className="lm-label">Items</p>
                    <ul role="list" className="mt-3 space-y-3">
                      {order.products?.map((p, i) => (
                        <li key={`${order.id}-${i}`} className="flex items-center gap-3">
                          <img
                            src={assetSrc(p.image)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-10 shrink-0 rounded-lg border border-line bg-muted object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{p.title}</p>
                            <p className="text-xs text-muted">
                              Qty {p.quantity}
                              {p.size ? ` · ${p.size}` : ""} · ${p.price}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <dl className="space-y-3 rounded-xl bg-subtle p-4 text-sm">
                    <div>
                      <dt className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                        Customer
                      </dt>
                      <dd className="mt-1 font-medium">
                        {[order.customerDetails?.firstName, order.customerDetails?.lastName]
                          .filter(Boolean)
                          .join(" ") || "—"}
                      </dd>
                      <dd className="truncate text-xs text-secondary">{email}</dd>
                      {order.customerDetails?.city ? (
                        <dd className="text-xs text-secondary">{order.customerDetails.city}</dd>
                      ) : null}
                    </div>
                    <div className="border-t border-line pt-3">
                      <dt className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                        Payment
                      </dt>
                      <dd className="mt-1 font-medium">{payment}</dd>
                    </div>
                    <div className="border-t border-line pt-3">
                      <dt className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                        Total
                      </dt>
                      <dd className="mt-1 text-lg font-semibold tabular-nums">
                        $
                        {Number(
                          order.total ?? (order as unknown as { subtotal?: number }).subtotal ?? 0
                        ).toFixed(2)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
};

export default AdminOrders;
