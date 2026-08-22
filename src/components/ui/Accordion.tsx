import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export type AccordionItemProps = {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

export const AccordionItem = ({ title, children, defaultOpen = false, className }: AccordionItemProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className={cn("border-b border-line", className)}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-trigger`}
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 py-4 text-left text-[0.9375rem] font-medium text-primary transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {title}
          <ChevronDown
            size={17}
            className={cn("shrink-0 text-muted transition-transform duration-300", open && "rotate-180")}
            aria-hidden
          />
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        hidden={!open}
        className="pb-5 text-sm leading-relaxed text-secondary"
      >
        {children}
      </div>
    </div>
  );
};

export const Accordion = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("border-t border-line", className)}>{children}</div>
);

export default Accordion;
