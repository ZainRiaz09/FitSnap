import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Package, ReceiptText, Store } from "lucide-react";
import { ADMIN_SESSION_KEY } from "../../utils/adminSession";
import { cn } from "../../utils/cn";
import { Container } from "../ui/Layout";
import Button, { ButtonLink } from "../ui/Button";

const ADMIN_NAV = [
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ReceiptText },
];

export type AdminShellProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Rendered on the right of the page title row, e.g. counters. */
  meta?: ReactNode;
};

/**
 * Shared chrome for every admin route: sidebar navigation on desktop,
 * a scrollable tab rail on mobile, and one page-title treatment.
 */
const AdminShell = ({ title, description, actions, meta, children }: AdminShellProps) => {
  const navigate = useNavigate();

  const onLogout = () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    navigate("/admin", { replace: true });
  };

  return (
    <div className="bg-subtle">
      <Container className="py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <aside className="lg:sticky lg:top-[calc(var(--lm-header-height)+1.5rem)] lg:self-start">
            <div className="rounded-2xl border border-line bg-surface p-3 shadow-xs">
              <p className="px-2 pb-2 pt-1 text-2xs font-semibold uppercase tracking-[0.14em] text-muted">
                Admin
              </p>
              <nav
                className="lm-no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
                aria-label="Admin sections"
              >
                {ADMIN_NAV.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                        isActive
                          ? "bg-brand-soft text-brand"
                          : "text-secondary hover:bg-muted hover:text-primary"
                      )
                    }
                  >
                    <Icon size={16} aria-hidden />
                    {label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-3 space-y-1.5 border-t border-line pt-3">
                <ButtonLink to="/shop" variant="ghost" size="sm" fullWidth className="justify-start">
                  <Store size={15} aria-hidden />
                  View storefront
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  className="justify-start text-danger hover:bg-danger-soft hover:text-danger"
                  onClick={onLogout}
                >
                  <LogOut size={15} aria-hidden />
                  Log out
                </Button>
              </div>
            </div>
          </aside>

          <main className="min-w-0">
            <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h1 className="lm-heading-2">{title}</h1>
                {description ? <p className="lm-body-sm mt-2 max-w-prose">{description}</p> : null}
              </div>
              {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
            </div>
            {meta ? <div className="pb-6">{meta}</div> : null}
            {children}
          </main>
        </div>
      </Container>
    </div>
  );
};

export default AdminShell;
