import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

export type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

const StatCard = ({ label, value, hint, icon, className }: StatCardProps) => (
  <div
    className={cn(
      "rounded-2xl border border-line bg-surface p-5 shadow-xs transition-shadow duration-300 hover:shadow-md",
      className
    )}
  >
    <div className="flex items-start justify-between gap-3">
      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      {icon ? (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden>
          {icon}
        </span>
      ) : null}
    </div>
    <p className="mt-3 text-2xl font-semibold tabular-nums tracking-[-0.02em]">{value}</p>
    {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
  </div>
);

export default StatCard;
