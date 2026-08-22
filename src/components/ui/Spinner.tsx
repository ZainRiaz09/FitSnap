import { cn } from "../../utils/cn";

const SIZES = {
  xs: "h-3 w-3 border-[1.5px]",
  sm: "h-4 w-4 border-2",
  md: "h-5 w-5 border-2",
  lg: "h-8 w-8 border-[3px]",
} as const;

export type SpinnerSize = keyof typeof SIZES;

type SpinnerProps = {
  size?: SpinnerSize;
  className?: string;
  label?: string;
};

const Spinner = ({ size = "sm", className, label }: SpinnerProps) => (
  <span
    role="status"
    aria-live="polite"
    aria-label={label ?? "Loading"}
    className={cn(
      "inline-block shrink-0 animate-spin rounded-full border-current border-r-transparent align-[-0.125em]",
      SIZES[size],
      className
    )}
  />
);

export default Spinner;
