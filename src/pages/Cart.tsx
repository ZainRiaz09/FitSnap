import { Link } from "react-router-dom";
import { Camera, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../hooks";
import { removeProductFromTheCart, updateProductQuantity } from "../features/cart/cartSlice";
import { isLowStock } from "../utils/stock";
import {
  Badge,
  Card,
  Container,
  EmptyState,
  PageHeader,
  assetSrc,
  tryOnHref,
} from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";
import IconButton from "../components/ui/IconButton";

const SHIPPING_FLAT = 5;
const TAX_RATE = 0.05;

/** Cart prices are stored as strings and may include a currency symbol. */
const toAmount = (price: string) => {
  const parsed = parseFloat(String(price).replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const Cart = () => {
  const { productsInCart, subtotal } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();

  const isEmpty = productsInCart.length === 0;
  const shipping = isEmpty ? 0 : SHIPPING_FLAT;
  const tax = subtotal * TAX_RATE;
  const total = isEmpty ? 0 : subtotal + tax + shipping;
  const itemCount = productsInCart.reduce((sum, item) => sum + (item.quantity ?? 1), 0);

  const setQuantity = (id: string | number, quantity: number, max?: number | null) => {
    const capped = typeof max === "number" && max > 0 ? Math.min(quantity, max) : quantity;
    dispatch(updateProductQuantity({ id, quantity: Math.max(1, capped) }));
  };

  return (
    <>
      <PageHeader
        eyebrow="Your selection"
        title="Shopping bag"
        description={
          isEmpty
            ? "Nothing here yet — your saved and try-on pieces land in this bag."
            : `${itemCount} item${itemCount === 1 ? "" : "s"} ready for checkout.`
        }
        actions={
          <ButtonLink to="/shop" variant="secondary">
            Continue shopping
          </ButtonLink>
        }
      />

      <Container className="py-10 sm:py-14">
        {isEmpty ? (
          <EmptyState
            icon={<ShoppingBag size={24} />}
            title="Your bag is empty"
            description="Browse the collection or generate a try-on first — anything you add will appear here."
            action={<ButtonLink to="/shop">Explore the collection</ButtonLink>}
            secondaryAction={
              <ButtonLink to="/virtual-studio" variant="secondary" leadingIcon={<Camera size={16} />}>
                Open Virtual Studio
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 xl:gap-14">
            <section aria-label="Items in your bag">
              <ul role="list" className="divide-y divide-line border-y border-line">
                {productsInCart.map((product) => {
                  const quantity = product.quantity ?? 1;
                  const max = product.stockQty ?? null;
                  return (
                    <li key={`${product.id}-${product.size ?? ""}`} className="flex gap-4 py-6 sm:gap-6">
                      <Link
                        to={tryOnHref(product.id)}
                        className="shrink-0 overflow-hidden rounded-xl border border-line bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <img
                          src={assetSrc(product.image)}
                          alt={product.title}
                          loading="lazy"
                          decoding="async"
                          className="h-32 w-24 object-cover transition-transform duration-700 ease-out-expo hover:scale-105 sm:h-40 sm:w-32"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {product.category ? (
                              <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                                {product.category}
                              </p>
                            ) : null}
                            <h2 className="mt-1 text-base font-semibold leading-snug">
                              <Link to={tryOnHref(product.id)} className="hover:text-brand">
                                {product.title}
                              </Link>
                            </h2>
                            <p className="mt-1 text-xs text-muted">
                              {[product.size && `Size ${product.size}`, product.color]
                                .filter(Boolean)
                                .join(" · ") || "One size"}
                            </p>
                          </div>
                          <p className="shrink-0 text-base font-semibold tabular-nums">
                            ${(toAmount(product.price) * quantity).toFixed(2)}
                          </p>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          {product.stock ? (
                            <Badge tone="success" size="sm" dot>
                              In stock
                            </Badge>
                          ) : (
                            <Badge tone="danger" size="sm" dot>
                              Out of stock
                            </Badge>
                          )}
                          {typeof product.stockQty === "number" && isLowStock(product.stockQty) ? (
                            <Badge tone="warning" size="sm">
                              Only {product.stockQty} left
                            </Badge>
                          ) : null}
                        </div>

                        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
                          <div className="flex items-center gap-1 rounded-full border border-line-strong bg-surface p-1 shadow-xs">
                            <IconButton
                              label={`Decrease quantity of ${product.title}`}
                              variant="ghost"
                              size="sm"
                              icon={<Minus size={14} />}
                              disabled={quantity <= 1}
                              onClick={() => setQuantity(product.id, quantity - 1, max)}
                            />
                            <label
                              htmlFor={`quantity-${product.id}`}
                              className="sr-only"
                            >{`Quantity for ${product.title}`}</label>
                            <input
                              id={`quantity-${product.id}`}
                              type="number"
                              min={1}
                              max={max ?? undefined}
                              value={quantity}
                              onChange={(e) =>
                                setQuantity(product.id, parseInt(e.target.value, 10) || 1, max)
                              }
                              className="w-10 border-0 bg-transparent p-0 text-center text-sm font-semibold tabular-nums focus:outline-none focus:ring-0"
                            />
                            <IconButton
                              label={`Increase quantity of ${product.title}`}
                              variant="ghost"
                              size="sm"
                              icon={<Plus size={14} />}
                              disabled={typeof max === "number" && quantity >= max}
                              onClick={() => setQuantity(product.id, quantity + 1, max)}
                            />
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            leadingIcon={<Trash2 size={14} />}
                            className="text-danger hover:bg-danger-soft hover:text-danger"
                            onClick={() => {
                              dispatch(removeProductFromTheCart({ id: product.id }));
                              toast.success(`${product.title} removed from your bag`);
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside aria-label="Order summary">
              <Card padding="md" className="lg:sticky lg:top-[calc(var(--lm-header-height)+1.5rem)]">
                <h2 className="lm-heading-3">Summary</h2>

                <dl className="mt-5 space-y-3.5">
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-secondary">Subtotal</dt>
                    <dd className="font-medium tabular-nums">${subtotal.toFixed(2)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-secondary">Shipping</dt>
                    <dd className="font-medium tabular-nums">${shipping.toFixed(2)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <dt className="text-secondary">Tax estimate</dt>
                    <dd className="font-medium tabular-nums">${tax.toFixed(2)}</dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-4">
                    <dt className="text-sm font-semibold">Total</dt>
                    <dd className="text-xl font-semibold tabular-nums">${total.toFixed(2)}</dd>
                  </div>
                </dl>

                <ButtonLink to="/checkout" size="lg" fullWidth className="mt-6">
                  Proceed to checkout
                </ButtonLink>

                <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                  <li className="flex items-center gap-2.5 text-xs text-secondary">
                    <Truck size={14} className="text-brand" aria-hidden />
                    Complimentary shipping on orders over $500
                  </li>
                  <li className="flex items-center gap-2.5 text-xs text-secondary">
                    <ShieldCheck size={14} className="text-brand" aria-hidden />
                    Secure payment and 14-day returns
                  </li>
                </ul>
              </Card>
            </aside>
          </div>
        )}
      </Container>
    </>
  );
};

export default Cart;
