import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { controlStyles, type FieldStatus } from "./controlStyles";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  status?: FieldStatus;
  leadingIcon?: ReactNode;
  trailingSlot?: ReactNode;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { status, leadingIcon, trailingSlot, className, ...props },
  ref
) {
  const control = (
    <input
      ref={ref}
      className={controlStyles({
        status,
        className: cn("h-11", leadingIcon && "pl-10", trailingSlot && "pr-11", className),
      })}
      {...props}
    />
  );

  if (!leadingIcon && !trailingSlot) return control;

  return (
    <div className="relative w-full">
      {leadingIcon ? (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden>
          {leadingIcon}
        </span>
      ) : null}
      {control}
      {trailingSlot ? (
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailingSlot}</span>
      ) : null}
    </div>
  );
});

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  status?: FieldStatus;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { status, className, rows = 4, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={controlStyles({ status, className: cn("resize-y py-2.5 leading-relaxed", className) })}
      {...props}
    />
  );
});

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  status?: FieldStatus;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { status, className, children, ...props },
  ref
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        className={controlStyles({
          status,
          className: cn("h-11 cursor-pointer appearance-none pr-10", className),
        })}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden
      />
    </div>
  );
});

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, hint, className, ...props },
  ref
) {
  return (
    <label className={cn("group flex cursor-pointer items-start gap-3", className)}>
      <input
        ref={ref}
        type="checkbox"
        className={cn(
          "form-checkbox mt-0.5 h-[1.15rem] w-[1.15rem] shrink-0 cursor-pointer rounded-[0.3rem]",
          "border-line-strong bg-surface text-brand transition-colors",
          "focus:ring-2 focus:ring-brand/30 focus:ring-offset-0"
        )}
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-primary">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
    </label>
  );
});

export default Input;
