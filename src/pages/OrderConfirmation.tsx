import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Camera, Check, Package, Truck } from "lucide-react";
import { Card, Container } from "../components/ui";
import { ButtonLink } from "../components/ui/Button";

const OrderConfirmation = () => {
  const location = useLocation();
  const [orderId, setOrderId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  useEffect(() => {
    const passedOrderId = (location.state as { orderId?: string } | null)?.orderId;

    if (passedOrderId) {
      setOrderId(passedOrderId);
    } else {
      setOrderId(`LM-RETRIEVED-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
    }

    const date = new Date();
    date.setDate(date.getDate() + 7);
    setDeliveryDate(
      date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    );

    window.scrollTo(0, 0);
  }, [location.state]);

  return (
    <Container className="flex flex-col items-center py-16 text-center sm:py-24">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-success-soft text-success shadow-sm"
        aria-hidden
      >
        <Check size={30} strokeWidth={2.5} />
      </span>

      <p className="lm-eyebrow mt-7">Payment successful</p>
      <h1 className="lm-heading-1 mt-3">Thank you for your order</h1>
      <p className="lm-body mt-4 max-w-md">
        Your order is confirmed and being prepared with care. We'll email you tracking details as
        soon as it ships.
      </p>

      <Card padding="none" className="mt-10 w-full max-w-xl overflow-hidden text-left">
        <div className="grid sm:grid-cols-2">
          <div className="border-b border-line p-5 sm:border-b-0 sm:border-r">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              <Package size={13} aria-hidden />
              Order reference
            </p>
            <p className="mt-2 font-mono text-lg font-semibold tracking-tight">{orderId}</p>
          </div>
          <div className="p-5">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              <Truck size={13} aria-hidden />
              Estimated arrival
            </p>
            <p className="mt-2 text-lg font-semibold">{deliveryDate}</p>
          </div>
        </div>
      </Card>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <ButtonLink to="/order-history">View order history</ButtonLink>
        <ButtonLink to="/shop" variant="secondary">
          Continue shopping
        </ButtonLink>
        <ButtonLink to="/virtual-studio" variant="ghost" leadingIcon={<Camera size={16} />}>
          Try on more looks
        </ButtonLink>
      </div>

      <p className="mt-8 text-xs text-muted">
        A confirmation record has been saved to your order history.
      </p>
    </Container>
  );
};

export default OrderConfirmation;
