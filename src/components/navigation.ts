/** Single source of truth for site navigation so header, drawer, and footer agree. */

export type NavItem = {
  label: string;
  to: string;
  description?: string;
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", to: "/", description: "Back to the overview" },
  { label: "Shop", to: "/shop", description: "Browse the full collection" },
  { label: "Virtual Studio", to: "/virtual-studio", description: "Full AI fitting workspace" },
  { label: "Quick Try-On", to: "/quick-try-on", description: "One photo, one garment, instant preview" },
  { label: "Search", to: "/search", description: "Find pieces by name or category" },
];

export const ACCOUNT_NAV: NavItem[] = [
  { label: "Saved Items", to: "/saved-items" },
  { label: "Orders", to: "/order-history" },
  { label: "Bag", to: "/cart" },
];

export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Product",
    items: [
      { label: "Virtual Studio", to: "/virtual-studio" },
      { label: "Quick Try-On", to: "/quick-try-on" },
      { label: "Shop the collection", to: "/shop" },
      { label: "Search & filter", to: "/search" },
    ],
  },
  {
    title: "Your account",
    items: [
      { label: "Shopping bag", to: "/cart" },
      { label: "Saved items", to: "/saved-items" },
      { label: "Order history", to: "/order-history" },
      { label: "Checkout", to: "/checkout" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "How it works", to: "/#how-it-works" },
      { label: "Why FitSnap", to: "/#features" },
      { label: "Customer stories", to: "/#testimonials" },
      { label: "Admin panel", to: "/admin" },
    ],
  },
];
