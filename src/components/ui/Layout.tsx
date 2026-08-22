import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";

export const Container = ({
  wide = false,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { wide?: boolean }) => (
  <div className={cn(wide ? "lm-container-wide" : "lm-container", className)} {...props} />
);

export type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: "canvas" | "subtle" | "inverse";
  spacing?: "default" | "tight" | "none";
  wide?: boolean;
  /** Rendered outside the container, e.g. background washes. */
  backdrop?: ReactNode;
};

export const Section = ({
  tone = "canvas",
  spacing = "default",
  wide = false,
  backdrop,
  className,
  children,
  ...props
}: SectionProps) => (
  <section
    className={cn(
      "relative",
      tone === "subtle" && "bg-subtle",
      tone === "inverse" && "bg-inverse text-on-inverse",
      spacing === "default" && "lm-section",
      spacing === "tight" && "lm-section-tight",
      className
    )}
    {...props}
  >
    {backdrop}
    <Container wide={wide} className="relative">
      {children}
    </Container>
  </section>
);

export type SectionHeadingProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
};

/** One heading block used by every marketing section. */
export const SectionHeading = ({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
}: SectionHeadingProps) => (
  <div
    className={cn(
      "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
      align === "center" && "sm:flex-col sm:items-center",
      className
    )}
  >
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <p className="lm-eyebrow mb-3">{eyebrow}</p> : null}
      <h2 className="lm-heading-1">{title}</h2>
      {description ? <p className="lm-body mt-4">{description}</p> : null}
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </div>
);

export type PageHeaderProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Rendered under the title block, e.g. filters or tabs. */
  children?: ReactNode;
  className?: string;
};

/** Consistent top-of-page block for every application (non-marketing) route. */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: PageHeaderProps) => (
  <header className={cn("border-b border-line bg-subtle", className)}>
    <Container className="py-8 sm:py-10 lg:py-12">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-2xl">
          {eyebrow ? <p className="lm-eyebrow mb-2.5">{eyebrow}</p> : null}
          <h1 className="lm-heading-1">{title}</h1>
          {description ? <p className="lm-body mt-3">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
      </div>
      {children ? <div className="mt-7">{children}</div> : null}
    </Container>
  </header>
);

export default Section;
