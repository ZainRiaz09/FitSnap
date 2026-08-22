import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Camera, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import Logo from "./Logo";
import SidebarMenu from "./SidebarMenu";
import { PRIMARY_NAV } from "./navigation";
import { useAppSelector } from "../hooks";
import { cn } from "../utils/cn";
import { ButtonLink } from "./ui/Button";
import IconButton from "./ui/IconButton";

const DESKTOP_NAV = PRIMARY_NAV.filter((item) => item.to !== "/" && item.to !== "/search");

const Header = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { productsInCart } = useAppSelector((state) => state.cart);
  const { pathname } = useLocation();

  const cartCount = productsInCart?.length ?? 0;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:rounded-full focus:bg-inverse focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-on-inverse"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "sticky top-0 z-[100] w-full border-b transition-all duration-300 ease-out-expo",
          isScrolled
            ? "border-line bg-canvas/85 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-canvas/70"
            : "border-transparent bg-canvas"
        )}
      >
        <div className="lm-container-wide flex h-header items-center justify-between gap-4">
          <div className="flex items-center gap-2 lg:gap-8">
            <IconButton
              label="Open navigation menu"
              variant="ghost"
              icon={<Menu size={20} />}
              onClick={() => setIsDrawerOpen(true)}
              className="lg:hidden"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-navigation"
            />
            <Logo />
          </div>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {DESKTOP_NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        "relative inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200",
                        isActive
                          ? "bg-muted text-primary"
                          : "text-secondary hover:bg-subtle hover:text-primary"
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <Link
              to="/search"
              aria-label="Search products"
              title="Search"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:inline-flex"
            >
              <Search size={19} />
            </Link>
            <Link
              to="/saved-items"
              aria-label="Saved items"
              title="Saved items"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:inline-flex"
            >
              <Heart size={19} />
            </Link>
            <Link
              to="/order-history"
              aria-label="Order history"
              title="Orders"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 md:inline-flex"
            >
              <User size={19} />
            </Link>
            <Link
              to="/cart"
              aria-label={`Shopping bag${cartCount > 0 ? `, ${cartCount} item${cartCount === 1 ? "" : "s"}` : ", empty"}`}
              title="Shopping bag"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-secondary transition-colors hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <ShoppingBag size={19} />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-brand px-1 text-2xs font-semibold text-white ring-2 ring-canvas">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              ) : null}
            </Link>

            <ButtonLink
              to="/virtual-studio"
              variant="ai"
              size="sm"
              leadingIcon={<Camera size={15} />}
              className="ml-1.5 hidden md:inline-flex"
            >
              Try on now
            </ButtonLink>
          </div>
        </div>
      </header>

      <SidebarMenu isSidebarOpen={isDrawerOpen} setIsSidebarOpen={setIsDrawerOpen} />
    </>
  );
};

export default Header;
