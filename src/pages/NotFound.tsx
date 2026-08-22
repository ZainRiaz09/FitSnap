import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { AlertTriangle, Compass, Home } from "lucide-react";
import { cn } from "../utils/cn";
import { Container } from "../components/ui";
import { ButtonLink } from "../components/ui/Button";

const SUGGESTIONS = [
  { to: "/shop", label: "Browse the collection" },
  { to: "/virtual-studio", label: "Open the Virtual Studio" },
  { to: "/quick-try-on", label: "Try something on" },
  { to: "/order-history", label: "Track an order" },
];

/**
 * Doubles as the router `errorElement`, so it renders for unmatched routes
 * and for thrown route errors.
 */
const NotFound = () => {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 404;
  const isMissing = status === 404;

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <span
        className={cn(
          "inline-flex h-14 w-14 items-center justify-center rounded-2xl",
          isMissing ? "bg-brand-soft text-brand" : "bg-danger-soft text-danger"
        )}
      >
        {isMissing ? <Compass size={24} /> : <AlertTriangle size={24} />}
      </span>

      <p className="lm-eyebrow mt-6">Error {status}</p>
      <h1 className="lm-display mt-3 max-w-2xl text-4xl sm:text-5xl">
        {isMissing ? "This page slipped off the rail" : "Something came undone"}
      </h1>
      <p className="mt-4 max-w-md text-base text-secondary">
        {isMissing
          ? "The page you were looking for has moved or never existed. Everything else is still right where you left it."
          : "An unexpected error interrupted this page. Reload, or head back to a known good starting point."}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink to="/" size="lg" leadingIcon={<Home size={16} />}>
          Back to home
        </ButtonLink>
        <ButtonLink to="/shop" size="lg" variant="secondary">
          Shop the collection
        </ButtonLink>
      </div>

      <nav
        aria-label="Suggested pages"
        className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm"
      >
        {SUGGESTIONS.map((item) => (
          <ButtonLink key={item.to} to={item.to} variant="link" size="sm">
            {item.label}
          </ButtonLink>
        ))}
      </nav>
    </Container>
  );
};

export default NotFound;
