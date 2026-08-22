import { forwardRef, type ButtonHTMLAttributes, type AnchorHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { buttonStyles, type SharedButtonProps } from "./buttonStyles";
import Spinner from "./Spinner";

export type ButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    isLoading?: boolean;
    /** Replaces the label while `isLoading` is true. */
    loadingText?: string;
  };

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    fullWidth,
    leadingIcon,
    trailingIcon,
    isLoading = false,
    loadingText,
    className,
    children,
    disabled,
    type = "button",
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonStyles({ variant, size, fullWidth, className })}
      {...props}
    >
      {isLoading ? <Spinner size={size === "lg" ? "md" : "sm"} /> : leadingIcon}
      {isLoading && loadingText ? loadingText : children}
      {!isLoading && trailingIcon}
    </button>
  );
});

export type ButtonLinkProps = SharedButtonProps & LinkProps;

/** Same visual contract as `Button`, rendered as a client-side route link. */
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  {
    variant = "primary",
    size = "md",
    fullWidth,
    leadingIcon,
    trailingIcon,
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <Link ref={ref} className={buttonStyles({ variant, size, fullWidth, className })} {...props}>
      {leadingIcon}
      {children}
      {trailingIcon}
    </Link>
  );
});

export type ButtonAnchorProps = SharedButtonProps & AnchorHTMLAttributes<HTMLAnchorElement>;

/** Same visual contract as `Button`, rendered as an external anchor. */
export const ButtonAnchor = forwardRef<HTMLAnchorElement, ButtonAnchorProps>(function ButtonAnchor(
  {
    variant = "primary",
    size = "md",
    fullWidth,
    leadingIcon,
    trailingIcon,
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <a ref={ref} className={buttonStyles({ variant, size, fullWidth, className })} {...props}>
      {leadingIcon}
      {children}
      {trailingIcon}
    </a>
  );
});

export default Button;
