import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

export type BadgeTone =
  | "neutral"
  | "brand"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "inverse";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-muted text-secondary border-line",
  brand: "bg-brand-soft text-brand border-brand/20",
  accent: "bg-accent-soft text-accent border-accent/20",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/20",
  danger: "bg-danger-soft text-danger border-danger/20",
  inverse: "bg-inverse text-on-inverse border-transparent",
};

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  size?: "sm" | "md";
  icon?: ReactNode;
  /** Shows a pulsing status dot before the label. */
  dot?: boolean;
};

const Badge = ({ tone = "neutral", size = "md", icon, dot, className, children, ...props }: BadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full border font-medium",
      size === "sm" ? "px-2 py-0.5 text-2xs" : "px-2.5 py-1 text-xs",
      TONES[tone],
      className
    )}
    {...props}
  >
    {dot ? <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-current" aria-hidden /> : icon}
    {children}
  </span>
);

export default Badge;
