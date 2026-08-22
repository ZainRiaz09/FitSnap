import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { ArrowRight, Camera, Heart, Package, ShoppingBag, X } from "lucide-react";
import Logo from "./Logo";
import { PRIMARY_NAV } from "./navigation";
import { cn } from "../utils/cn";
import { ButtonLink } from "./ui/Button";
import IconButton from "./ui/IconButton";
import { useAppSelector } from "../hooks";

interface SidebarMenuProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
}

const ACCOUNT_LINKS = [
  { label: "Shopping bag", to: "/cart", Icon: ShoppingBag },
  { label: "Saved items", to: "/saved-items", Icon: Heart },
  { label: "Order history", to: "/order-history", Icon: Package },
];

/** Slide-over navigation for tablet and mobile. */
const SidebarMenu = ({ isSidebarOpen, setIsSidebarOpen }: SidebarMenuProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const { productsInCart } = useAppSelector((state) => state.cart);
  const close = () => setIsSidebarOpen(false);

  useEffect(() => {
    if (!isSidebarOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    const raf = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSidebarOpen]);

  if (!isSidebarOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-inverse/45 backdrop-blur-sm" onClick={close} aria-hidden />

      <div
        ref={panelRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] animate-slide-in-right flex-col border-r border-line bg-canvas shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
          <Logo size="sm" onClick={close} />
          <IconButton label="Close navigation" variant="ghost" size="sm" icon={<X size={18} />} onClick={close} />
        </div>

        <div className="lm-scrollbar-thin flex-1 overflow-y-auto px-4 py-5">
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {PRIMARY_NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        "flex items-start gap-3 rounded-xl px-3 py-3 transition-colors",
                        isActive ? "bg-brand-soft text-brand" : "text-primary hover:bg-subtle"
                      )
                    }
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.9375rem] font-medium">{item.label}</span>
                      {item.description ? (
                        <span className="mt-0.5 block text-xs text-muted">{item.description}</span>
                      ) : null}
                    </span>
                    <ArrowRight size={15} className="mt-1 shrink-0 opacity-40" aria-hidden />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 border-t border-line pt-5">
            <p className="px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Your account</p>
            <ul className="mt-2 space-y-1">
              {ACCOUNT_LINKS.map(({ label, to, Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={close}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive ? "bg-brand-soft text-brand" : "text-secondary hover:bg-subtle hover:text-primary"
                      )
                    }
                  >
                    <Icon size={17} aria-hidden />
                    <span className="flex-1">{label}</span>
                    {to === "/cart" && productsInCart?.length ? (
                      <span className="rounded-full bg-brand px-2 py-0.5 text-2xs font-semibold text-white">
                        {productsInCart.length}
                      </span>
                    ) : null}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-line bg-subtle px-4 py-4">
          <ButtonLink
            to="/virtual-studio"
            variant="ai"
            fullWidth
            leadingIcon={<Camera size={16} />}
            onClick={close}
          >
            Open Virtual Studio
          </ButtonLink>
          <p className="mt-3 text-center text-xs text-muted">
            Upload one photo, see the fit in seconds.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SidebarMenu;
