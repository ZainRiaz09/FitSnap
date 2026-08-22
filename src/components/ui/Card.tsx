import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../../utils/cn";

export type CardVariant = "default" | "raised" | "flat" | "brand";

const VARIANTS: Record<CardVariant, string> = {
  default: "bg-surface border border-line shadow-xs",
  raised: "bg-surface border border-line shadow-md",
  flat: "bg-subtle border border-line",
  brand: "bg-brand-soft border border-brand/15",
};

const PADDING = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
} as const;

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  padding?: keyof typeof PADDING;
  /** Adds lift + border emphasis on hover. Use for clickable cards only. */
  interactive?: boolean;
};

const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = "default", padding = "md", interactive, className, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl transition-all duration-300 ease-out-expo",
        VARIANTS[variant],
        PADDING[padding],
        interactive &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg focus-within:border-brand/40",
        className
      )}
      {...props}
    />
  );
});

export const CardHeader = ({
  title,
  description,
  action,
  className,
  icon,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) => (
  <div className={cn("flex items-start justify-between gap-4", className)}>
    <div className="flex min-w-0 items-start gap-3">
      {icon ? (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <h3 className="lm-heading-3 truncate">{title}</h3>
        {description ? <p className="lm-body-sm mt-1">{description}</p> : null}
      </div>
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </div>
);

export const CardFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5", className)}
    {...props}
  />
);

export default Card;
