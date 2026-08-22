import { cn } from "../../utils/cn";

export type FieldStatus = "default" | "error" | "success";

/** Shared control chrome so inputs, selects, and textareas stay identical. */
export const controlStyles = ({
  status = "default",
  className,
}: { status?: FieldStatus; className?: string } = {}) =>
  cn(
    "w-full rounded-xl border bg-surface px-3.5 text-[0.9375rem] text-primary shadow-xs",
    "placeholder:text-muted transition-[border-color,box-shadow] duration-200",
    "focus:outline-none focus:ring-2 focus:ring-offset-0",
    "disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted",
    status === "error"
      ? "border-danger/60 focus:border-danger focus:ring-danger/25"
      : status === "success"
        ? "border-success/60 focus:border-success focus:ring-success/25"
        : "border-line-strong focus:border-brand focus:ring-brand/25",
    className
  );
