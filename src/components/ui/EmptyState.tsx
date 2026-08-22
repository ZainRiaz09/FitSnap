import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  /** `plain` drops the card chrome for use inside an existing panel. */
  variant?: "card" | "plain";
  className?: string;
};

const EmptyState = ({
  icon,
  title,
  description,
  action,
  secondaryAction,
  variant = "card",
  className,
}: EmptyStateProps) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center px-6 py-14 text-center sm:py-20",
      variant === "card" && "rounded-2xl border border-dashed border-line-strong bg-subtle",
      className
    )}
  >
    {icon ? (
      <span
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-brand shadow-sm"
        aria-hidden
      >
        {icon}
      </span>
    ) : null}
    <h3 className="lm-heading-3">{title}</h3>
    {description ? <p className="lm-body-sm mt-2 max-w-md">{description}</p> : null}
    {action || secondaryAction ? (
      <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
        {action}
        {secondaryAction}
      </div>
    ) : null}
  </div>
);

export default EmptyState;
