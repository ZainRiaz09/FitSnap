import { useId, type ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "../../utils/cn";
import type { FieldStatus } from "./controlStyles";

type FieldProps = {
  label?: ReactNode;
  /** Rendered under the control when there is no error. */
  hint?: ReactNode;
  error?: string | null;
  success?: string | null;
  required?: boolean;
  optionalText?: string;
  className?: string;
  /** Receives the generated ids so the control is properly labelled. */
  children: (ids: { id: string; describedBy?: string; status: FieldStatus }) => ReactNode;
};

/**
 * Wraps a single form control with label, hint, and validation messaging.
 * Keeps every form across the app on one layout and one a11y contract.
 */
const Field = ({
  label,
  hint,
  error,
  success,
  required,
  optionalText,
  className,
  children,
}: FieldProps) => {
  const id = useId();
  const messageId = `${id}-message`;
  const status: FieldStatus = error ? "error" : success ? "success" : "default";
  const message = error ?? success ?? hint;

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label ? (
        <label htmlFor={id} className="flex items-center gap-1.5 lm-label">
          {label}
          {required ? (
            <span className="text-danger" aria-hidden>
              *
            </span>
          ) : optionalText ? (
            <span className="text-xs font-normal text-muted">{optionalText}</span>
          ) : null}
        </label>
      ) : null}

      {children({ id, describedBy: message ? messageId : undefined, status })}

      {message ? (
        <p
          id={messageId}
          className={cn(
            "flex items-start gap-1.5 text-xs leading-relaxed",
            error ? "text-danger" : success ? "text-success" : "text-muted"
          )}
          role={error ? "alert" : undefined}
        >
          {error ? (
            <AlertCircle size={13} className="mt-px shrink-0" aria-hidden />
          ) : success ? (
            <CheckCircle2 size={13} className="mt-px shrink-0" aria-hidden />
          ) : null}
          <span>{message}</span>
        </p>
      ) : null}
    </div>
  );
};

export default Field;
