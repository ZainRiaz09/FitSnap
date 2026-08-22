import { Link } from "react-router-dom";
import { cn } from "../utils/cn";

export type LogoProps = {
  /** `inverse` is for dark surfaces such as the footer. */
  tone?: "default" | "inverse";
  size?: "sm" | "md";
  className?: string;
  onClick?: () => void;
};

const Logo = ({ tone = "default", size = "md", className, onClick }: LogoProps) => (
  <Link
    to="/"
    onClick={onClick}
    aria-label="FitSnap — home"
    className={cn(
      "group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
      className
    )}
  >
    <img
      src="/logo.png"
      alt=""
      width={40}
      height={40}
      aria-hidden
      className={cn(
        "shrink-0 rounded-xl object-contain transition-transform duration-300 ease-out-expo group-hover:scale-105",
        size === "sm" ? "h-8 w-8" : "h-9 w-9"
      )}
    />
    <span className="flex flex-col leading-none">
      <span
        className={cn(
          "font-display font-medium tracking-[-0.02em]",
          size === "sm" ? "text-base" : "text-lg",
          tone === "inverse" ? "text-white" : "text-primary"
        )}
      >
        FitSnap
      </span>
      <span
        className={cn(
          "mt-0.5 text-2xs font-semibold uppercase tracking-[0.18em]",
          tone === "inverse" ? "text-white/50" : "text-muted"
        )}
      >
        AI Try-On Studio
      </span>
    </span>
  </Link>
);

export default Logo;
