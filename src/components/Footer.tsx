import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, Mail } from "lucide-react";
import Logo from "./Logo";
import SocialMediaFooter from "./SocialMediaFooter";
import { FOOTER_NAV } from "./navigation";

const LEGAL_LINKS = [
  { label: "Privacy policy", to: "/#privacy" },
  { label: "Terms of service", to: "/#terms" },
  { label: "Cookie preferences", to: "/#cookies" },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-subtle">
      <SocialMediaFooter />

      <div className="lm-container py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
          <div className="max-w-sm">
            <Logo />
            <p className="lm-body-sm mt-5">
              Premium womenswear with AI virtual try-on. See how a piece drapes on your
              body before you buy — no fitting room required.
            </p>
            <div className="mt-6 space-y-2.5">
              <a
                href="mailto:hello@fitsnap.com"
                className="inline-flex items-center gap-2 text-sm text-secondary transition-colors hover:text-brand"
              >
                <Mail size={15} aria-hidden />
                hello@fitsnap.com
              </a>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Clock size={15} aria-hidden />
                Support replies within 24 hours
              </p>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {FOOTER_NAV.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  {group.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {group.items.map((item) => (
                    <li key={`${group.title}-${item.to}-${item.label}`}>
                      <Link
                        to={item.to}
                        className="group inline-flex items-center gap-1 text-sm text-secondary transition-colors hover:text-brand"
                      >
                        {item.label}
                        <ArrowUpRight
                          size={13}
                          className="opacity-0 transition-opacity group-hover:opacity-60"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">© {year} FitSnap. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="text-xs text-muted transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
