import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, PackageOpen, PackageSearch, Search } from "lucide-react";
import customFetch from "../axios/custom";
import { loadOrders } from "../utils/orders";
import {
  Badge,
  Card,
  Container,
  EmptyState,
  Field,
  PageHeader,
  StatCard,
  assetSrc,
} from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

type OrderLine = {
  title: string;
  image: string;
  price: string | number;
  quantity: number;
  size?: string;
};

type OrderRecord = {
  id: string;
  userEmail?: string;
  orderDate?: string;
  total?: number;
  subtotal?: number;
  status?: string;
  products?: OrderLine[];
};

const STATUS_TONE: Record<string, "warning" | "success" | "danger" | "neutral"> = {
  pending: "warning",
  processing: "warning",
  shipped: "success",
  delivered: "success",
  completed: "success",
  cancelled: "danger",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

const OrderHistory = () => {
  const [emailInput, setEmailInput] = useState("");
  const [filteredOrders, setFilteredOrders] = useState<OrderRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = emailInput.toLowerCase().trim();
    setIsLoading(true);

    let apiOrders: OrderRecord[] = [];
    try {
      const { data } = await customFetch.get("/orders", { params: { email } });
      if (Array.isArray(data)) apiOrders = data as OrderRecord[];
    } catch {
      /* fall back to browser-only orders */
    }

    const localOrders: OrderRecord[] = loadOrders();
    const localMatch = localOrders.filter(
      (order) => String(order.userEmail ?? "").toLowerCase() === email
    );

    const byId = new Map<string, OrderRecord>();
    for (const o of localMatch) byId.set(String(o.id), o);
    for (const o of apiOrders) byId.set(String(o.id), o);

    const merged = [...byId.values()].sort(
      (a, b) => new Date(b.orderDate || 0).getTime() - new Date(a.orderDate || 0).getTime()
    );

    setFilteredOrders(merged);
    setHasSearched(true);
    setIsLoading(false);
  };

  const totalSpend = filteredOrders.reduce(
    (sum, order) => sum + Number(order.total ?? order.subtotal ?? 0),
    0
  );
  const itemCount = filteredOrders.reduce(
    (sum, order) => sum + (order.products?.reduce((n, p) => n + (p.quantity ?? 1), 0) ?? 0),
    0
  );

  return (
    <>
      <PageHeader
        eyebrow="Order retrieval"
        title="Order history"
        description="Enter the email address used at checkout and we'll pull up every order linked to it."
      />

      <Container className="py-10 sm:py-14">
        <Card padding="md" className="max-w-2xl">
          <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Field label="Email address" className="flex-1">
              {({ id }) => (
                <Input
                  id={id}
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  leadingIcon={<Mail size={16} />}
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              )}
            </Field>
            <Button
              type="submit"
              leadingIcon={<Search size={16} />}
              isLoading={isLoading}
              loadingText="Searching…"
              className="sm:w-auto"
            >
              Find orders
            </Button>
          </form>
        </Card>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {!hasSearched ? (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <EmptyState
                  icon={<PackageSearch size={24} />}
                  title="No search yet"
                  description="Add your email above to view every order placed with that address."
                />
              </motion.div>
            ) : filteredOrders.length === 0 ? (
              <motion.div
                key="not-found"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <EmptyState
                  icon={<PackageOpen size={24} />}
                  title="No orders for that address"
                  description="Double-check the spelling, or try the address you used at checkout."
                  action={<ButtonLink to="/shop">Continue shopping</ButtonLink>}
                  secondaryAction={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setHasSearched(false);
                        setEmailInput("");
                      }}
                    >
                      Search again
                    </Button>
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <StatCard label="Orders" value={String(filteredOrders.length)} />
                  <StatCard label="Items purchased" value={String(itemCount)} />
                  <StatCard label="Total spend" value={`$${totalSpend.toFixed(2)}`} />
                </div>

                {filteredOrders.map((order) => {
                  const status = String(order.status ?? "").toLowerCase();
                  return (
                    <Card key={order.id} padding="none" className="overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
                        <div className="min-w-0">
                          <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                            Order reference
                          </p>
                          <p className="mt-1 font-mono text-sm font-semibold">#{order.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="text-right">
                            <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                              Placed
                            </p>
                            <p className="mt-1 text-sm font-medium">{formatDate(order.orderDate)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                              Total
                            </p>
                            <p className="mt-1 text-sm font-semibold tabular-nums">
                              ${Number(order.total ?? order.subtotal ?? 0).toFixed(2)}
                            </p>
                          </div>
                          {status ? (
                            <Badge tone={STATUS_TONE[status] ?? "neutral"} size="sm" dot>
                              {status}
                            </Badge>
                          ) : null}
                        </div>
                      </div>

                      <ul
                        role="list"
                        className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-3 lg:grid-cols-5"
                      >
                        {order.products?.map((item, idx) => (
                          <li key={`${order.id}-${idx}`}>
                            <div className="overflow-hidden rounded-xl border border-line bg-muted">
                              <img
                                src={assetSrc(item.image)}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[3/4] w-full object-cover"
                              />
                            </div>
                            <p className="mt-2.5 truncate text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted">
                              Qty {item.quantity} · ${item.price}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  );
                })}

                <div className="flex justify-center pt-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setHasSearched(false);
                      setEmailInput("");
                      setFilteredOrders([]);
                    }}
                  >
                    Clear search
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </>
  );
};

export default OrderHistory;
