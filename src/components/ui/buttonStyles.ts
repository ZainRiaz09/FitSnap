import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export type ButtonVariant =
  | "primary"
  | "ai"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "link";

export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

const BASE =
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium " +
  "transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out-expo " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-canvas " +
  "disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 " +
  "active:translate-y-px select-none";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-inverse text-on-inverse shadow-sm hover:bg-[#26282e] hover:shadow-md",
  ai: "bg-brand text-white shadow-brand hover:bg-brand-strong hover:shadow-[0_16px_40px_-12px_rgb(var(--lm-brand)/0.6)]",
  secondary:
    "bg-surface text-primary border border-line-strong shadow-xs hover:bg-subtle hover:border-line-strong",
  outline: "bg-transparent text-primary border border-line-strong hover:bg-subtle",
  ghost: "bg-transparent text-secondary hover:bg-muted hover:text-primary",
  danger: "bg-danger text-white shadow-sm hover:bg-[#a92e3a] hover:shadow-md",
  link: "bg-transparent text-brand underline underline-offset-4 decoration-brand/40 hover:decoration-brand rounded-sm px-0 h-auto",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
  icon: "h-11 w-11 p-0",
  "icon-sm": "h-9 w-9 p-0",
};

export type SharedButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  className?: string;
};

/** Single source of truth for every button-shaped control in the app. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: SharedButtonProps = {}): string {
  return cn(
    BASE,
    VARIANTS[variant],
    variant === "link" ? "h-auto p-0" : SIZES[size],
    fullWidth && "w-full",
    className
  );
}
