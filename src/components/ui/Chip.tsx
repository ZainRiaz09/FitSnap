import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
};

/** Filter / selection pill. Used for categories, sizes, and colors. */
const Chip = ({ active = false, className, type = "button", ...props }: ChipProps) => (
  <button
    type={type}
    aria-pressed={active}
    className={cn(
      "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-medium",
      "transition-all duration-200 ease-out-expo",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
      "disabled:pointer-events-none disabled:opacity-45",
      active
        ? "border-inverse bg-inverse text-on-inverse shadow-sm"
        : "border-line-strong bg-surface text-secondary hover:border-brand/40 hover:bg-brand-soft hover:text-brand",
      className
    )}
    {...props}
  />
);

export default Chip;
