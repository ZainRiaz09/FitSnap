import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../utils/cn";

export type IconButtonVariant = "solid" | "surface" | "ghost" | "glass";

const VARIANTS: Record<IconButtonVariant, string> = {
  solid: "bg-inverse text-on-inverse hover:bg-[#26282e] shadow-sm",
  surface: "bg-surface text-secondary border border-line hover:text-primary hover:border-line-strong shadow-xs",
  ghost: "bg-transparent text-secondary hover:bg-muted hover:text-primary",
  glass:
    "bg-white/85 text-primary backdrop-blur-md border border-white/60 shadow-sm hover:bg-white",
};

const SIZES = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-11 w-11",
} as const;

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required — icon-only controls have no visible label. */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: keyof typeof SIZES;
  isActive?: boolean;
};

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = "surface", size = "md", isActive, className, type = "button", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={isActive}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-200 ease-out-expo",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:pointer-events-none disabled:opacity-45",
        VARIANTS[variant],
        SIZES[size],
        isActive && "border-brand/40 bg-brand-soft text-brand",
        className
      )}
      {...props}
    >
      {icon}
    </button>
  );
});

export default IconButton;
