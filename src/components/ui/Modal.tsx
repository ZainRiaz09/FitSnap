import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";
import IconButton from "./IconButton";

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

const SIZES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[min(96vw,72rem)]",
} as const;

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  size?: keyof typeof SIZES;
  children: ReactNode;
  footer?: ReactNode;
  /** Hides the chrome so media (e.g. size charts) can fill the panel. */
  bare?: boolean;
  className?: string;
};

/**
 * Accessible dialog: portal-rendered, scroll-locked, Escape to close,
 * focus moved in on open, focus cycled inside, and returned on close.
 */
const Modal = ({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
  bare = false,
  className,
}: ModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null
      );
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown, true);

    const raf = window.requestAnimationFrame(() => {
      const target =
        panelRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? panelRef.current ?? null;
      target?.focus();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = overflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [open, onKeyDown]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-inverse/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
        tabIndex={-1}
        className={cn(
          "relative flex max-h-[92dvh] w-full animate-scale-in flex-col overflow-hidden",
          "rounded-t-3xl border border-line bg-surface shadow-xl outline-none sm:rounded-3xl",
          SIZES[size],
          className
        )}
      >
        {bare ? (
          <>
            <div className="absolute right-3 top-3 z-10">
              <IconButton
                label="Close dialog"
                variant="glass"
                size="sm"
                icon={<X size={16} />}
                onClick={onClose}
              />
            </div>
            {children}
          </>
        ) : (
          <>
            <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                {title ? <h2 className="lm-heading-3">{title}</h2> : null}
                {description ? <p className="lm-body-sm mt-1">{description}</p> : null}
              </div>
              <IconButton
                label="Close dialog"
                variant="ghost"
                size="sm"
                icon={<X size={17} />}
                onClick={onClose}
              />
            </header>
            <div className="lm-scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {children}
            </div>
            {footer ? (
              <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-subtle px-5 py-4 sm:px-6">
                {footer}
              </footer>
            ) : null}
          </>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
