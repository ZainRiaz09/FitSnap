import React, { useState } from "react";
import { useAppSelector, useAppDispatch } from "../hooks";
import { clearCart, type CartProduct } from "../features/cart/cartSlice";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CreditCard, Lock, ShoppingBag, Truck } from "lucide-react";
import customFetch from "../axios/custom";
import { getAvailableStock } from "../utils/stock";
import type { StoredOrder } from "../utils/orders";
import { cn } from "../utils/cn";
import { Card, Container, EmptyState, Field, PageHeader, assetSrc } from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

type ApiProduct = {
  id: string | number;
  stock?: number | boolean;
  is_active?: boolean;
};

const LOGISTICS_FEE = 10;

async function validateCheckoutStock(products: CartProduct[]): Promise<string | null> {
  for (const item of products) {
    try {
      const { data } = await customFetch.get<ApiProduct>(
        `/products/${encodeURIComponent(String(item.id))}`
      );
      const avail = getAvailableStock(data);
      if (avail === 0) return `"${item.title}" is out of stock. Remove it or update quantities.`;
      if (avail !== null && item.quantity > avail) {
        return `Only ${avail} left for "${item.title}". Update your bag and try again.`;
      }
    } catch {
      /* offline or static catalogue: skip strict check */
    }
  }
  return null;
}

async function decrementCatalogStock(products: CartProduct[]) {
  for (const item of products) {
    try {
      const { data } = await customFetch.get<ApiProduct>(
        `/products/${encodeURIComponent(String(item.id))}`
      );
      if (typeof data.stock === "number" && Number.isFinite(data.stock)) {
        const next = Math.max(0, Math.floor(data.stock) - item.quantity);
        await customFetch.patch(`/products/${encodeURIComponent(String(item.id))}`, {
          stock: next,
        });
      }
    } catch {
      /* ignore */
    }
  }
}

const PAYMENT_OPTIONS = [
  {
    id: "cod",
    label: "Cash on delivery",
    description: "Pay the courier when your order arrives.",
    Icon: Truck,
  },
  {
    id: "bank",
    label: "Card / bank transfer",
    description: "Secure payment with your card details.",
    Icon: CreditCard,
  },
] as const;

const Checkout = () => {
  const { productsInCart, subtotal } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<string>("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    address: "",
    city: "",
    // Bank/Card Details
    accountNumber: "",
    expiryDate: "",
    cvv: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const total = subtotal + LOGISTICS_FEE;

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (productsInCart.length === 0) {
      toast.error("Bag is empty");
      return;
    }

    // Validation for Bank Transfer
    if (paymentMethod === "bank") {
      if (!formData.accountNumber || !formData.cvv || !formData.expiryDate) {
        toast.error("Please fill all payment credentials");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const stockErr = await validateCheckoutStock(productsInCart);
      if (stockErr) {
        toast.error(stockErr);
        return;
      }

      const orderId = `LM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const newOrder: StoredOrder = {
        id: orderId,
        userEmail: formData.emailAddress.toLowerCase(),
        orderDate: new Date().toISOString(),
        products: productsInCart,
        total,
        paymentMethod,
        customerDetails: formData,
        status: "pending",
      };

      try {
        await customFetch.post("/orders", newOrder);
        await decrementCatalogStock(productsInCart);

        dispatch(clearCart());
        toast.success("Payment processed securely");
        navigate("/order-confirmation", { state: { orderId } });
      } catch {
        toast.error("Could not save order. Is the API running (npm run dev:api)?");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (productsInCart.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title="Secure checkout" />
        <Container className="py-14">
          <EmptyState
            icon={<ShoppingBag size={24} />}
            title="There's nothing to check out"
            description="Add a piece to your bag and it will show up here, ready for payment."
            action={<ButtonLink to="/shop">Browse the collection</ButtonLink>}
            secondaryAction={
              <ButtonLink to="/cart" variant="secondary">
                View bag
              </ButtonLink>
            }
          />
        </Container>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Checkout"
        title="Secure checkout"
        description="Shipping details and payment. Your information is encrypted in transit."
      />

      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 xl:gap-14">
          <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-6">
            <Card padding="md">
              <h2 className="lm-heading-3">Shipping details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="First name" required>
                  {({ id }) => (
                    <Input
                      id={id}
                      name="firstName"
                      autoComplete="given-name"
                      required
                      value={formData.firstName}
                      onChange={handleInputChange}
                    />
                  )}
                </Field>
                <Field label="Last name" required>
                  {({ id }) => (
                    <Input
                      id={id}
                      name="lastName"
                      autoComplete="family-name"
                      required
                      value={formData.lastName}
                      onChange={handleInputChange}
                    />
                  )}
                </Field>
                <Field label="Email address" required className="sm:col-span-2">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="email"
                      name="emailAddress"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      value={formData.emailAddress}
                      onChange={handleInputChange}
                    />
                  )}
                </Field>
                <Field label="Street address" required className="sm:col-span-2">
                  {({ id }) => (
                    <Input
                      id={id}
                      name="address"
                      autoComplete="street-address"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                    />
                  )}
                </Field>
                <Field label="City" className="sm:col-span-2">
                  {({ id }) => (
                    <Input
                      id={id}
                      name="city"
                      autoComplete="address-level2"
                      value={formData.city}
                      onChange={handleInputChange}
                    />
                  )}
                </Field>
              </div>
            </Card>

            <Card padding="md">
              <h2 className="lm-heading-3">Payment method</h2>

              <div
                className="mt-5 grid gap-3 sm:grid-cols-2"
                role="radiogroup"
                aria-label="Payment method"
              >
                {PAYMENT_OPTIONS.map(({ id, label, description, Icon }) => {
                  const active = paymentMethod === id;
                  return (
                    <label
                      key={id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all duration-200 ease-out-expo",
                        active
                          ? "border-brand bg-brand-soft shadow-xs"
                          : "border-line-strong bg-surface hover:border-brand/40 hover:bg-subtle"
                      )}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={id}
                        checked={active}
                        onChange={() => setPaymentMethod(id)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                          active ? "bg-brand text-white" : "bg-muted text-secondary"
                        )}
                        aria-hidden
                      >
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{label}</span>
                        <span className="mt-0.5 block text-xs text-secondary">{description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === "bank" ? (
                <div className="mt-5 animate-fade-up rounded-xl border border-line bg-subtle p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">Card details</h3>
                    <span className="flex items-center gap-1.5 text-2xs font-medium uppercase tracking-[0.08em] text-muted">
                      <Lock size={12} aria-hidden />
                      Encrypted
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field label="Card / account number" required className="sm:col-span-2">
                      {({ id }) => (
                        <Input
                          id={id}
                          name="accountNumber"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="1234 5678 9012 3456"
                          required
                          value={formData.accountNumber}
                          onChange={handleInputChange}
                        />
                      )}
                    </Field>
                    <Field label="Expiry date" required>
                      {({ id }) => (
                        <Input
                          id={id}
                          name="expiryDate"
                          autoComplete="cc-exp"
                          placeholder="MM / YY"
                          required
                          value={formData.expiryDate}
                          onChange={handleInputChange}
                        />
                      )}
                    </Field>
                    <Field label="CVV" required>
                      {({ id }) => (
                        <Input
                          id={id}
                          type="password"
                          name="cvv"
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="•••"
                          required
                          value={formData.cvv}
                          onChange={handleInputChange}
                        />
                      )}
                    </Field>
                  </div>
                </div>
              ) : null}
            </Card>

            <Button
              type="submit"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
              loadingText="Processing…"
              leadingIcon={<Lock size={16} />}
              className="lg:hidden"
            >
              Pay ${total.toFixed(2)}
            </Button>
          </form>

          <aside aria-label="Order summary">
            <Card padding="md" className="lg:sticky lg:top-[calc(var(--lm-header-height)+1.5rem)]">
              <h2 className="lm-heading-3">Order summary</h2>

              <ul role="list" className="mt-5 space-y-4">
                {productsInCart.map((item) => (
                  <li key={`${item.id}-${item.size ?? ""}`} className="flex items-center gap-3">
                    <img
                      src={assetSrc(item.image)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-11 shrink-0 rounded-lg border border-line object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted">
                        Qty {item.quantity}
                        {item.size ? ` · ${item.size}` : ""}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">${item.price}</p>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-3.5 border-t border-line pt-5">
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-secondary">Subtotal</dt>
                  <dd className="font-medium tabular-nums">${subtotal.toFixed(2)}</dd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-secondary">Logistics fee</dt>
                  <dd className="font-medium tabular-nums">${LOGISTICS_FEE.toFixed(2)}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-line pt-4">
                  <dt className="text-sm font-semibold">Total payable</dt>
                  <dd className="text-xl font-semibold tabular-nums">${total.toFixed(2)}</dd>
                </div>
              </dl>

              <Button
                type="submit"
                form="checkout-form"
                size="lg"
                fullWidth
                className="mt-6 hidden lg:inline-flex"
                isLoading={isSubmitting}
                loadingText="Processing…"
                leadingIcon={<Lock size={16} />}
              >
                Pay ${total.toFixed(2)}
              </Button>

              <p className="mt-3 text-center text-xs text-muted">
                By paying you agree to our terms and return policy.
              </p>
            </Card>
          </aside>
        </div>
      </Container>
    </>
  );
};

export default Checkout;
