import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Camera, Heart, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "../../utils/cn";
import { isItemSaved, toggleSavedItem } from "../../utils/savedItems";
import { FALLBACK_IMAGE, assetSrc, formatPrice, tryOnHref } from "../../utils/product";
import Button, { ButtonLink } from "./Button";
import IconButton from "./IconButton";
import Badge from "./Badge";

export type ProductCardProduct = {
  id: number | string;
  title: string;
  price: string | number;
  image: string;
  category?: string;
  images?: string[];
};

export type ProductCardProps = {
  product: ProductCardProduct;
  onAddToCart?: (product: ProductCardProduct) => void;
  onTryOn?: (product: ProductCardProduct) => void;
  /** Replaces the default add-to-bag control (e.g. "Remove" on Saved Items). */
  secondaryAction?: ReactNode;
  badge?: ReactNode;
  eager?: boolean;
  className?: string;
};

/**
 * The single product tile used by Home, Shop, Search, and Saved Items.
 * Actions stay visible at every breakpoint so touch users never depend on hover.
 */
const ProductCard = ({
  product,
  onAddToCart,
  onTryOn,
  secondaryAction,
  badge,
  eager = false,
  className,
}: ProductCardProps) => {
  const gallery = product.images?.length ? product.images : [product.image];
  const [activeIndex, setActiveIndex] = useState(0);
  const [saved, setSaved] = useState(() => isItemSaved(product.id));
  const [imageFailed, setImageFailed] = useState(false);

  const displayImage = gallery[Math.min(activeIndex, gallery.length - 1)] ?? product.image;
  const href = tryOnHref(product.id);

  const onToggleSave = () => {
    const nowSaved = toggleSavedItem({
      id: product.id,
      title: product.title,
      image: displayImage,
      price: product.price,
      category: product.category,
    });
    setSaved(nowSaved);
    toast.success(nowSaved ? "Saved to your wishlist" : "Removed from your wishlist");
  };

  return (
    <article className={cn("group flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-muted">
        <Link
          to={href}
          className="block aspect-[3/4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
          aria-label={`View ${product.title}`}
        >
          <img
            src={imageFailed ? FALLBACK_IMAGE : assetSrc(displayImage)}
            alt={product.title}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
          />
        </Link>

        {badge ? <div className="absolute left-3 top-3">{badge}</div> : null}

        <div className="absolute right-3 top-3">
          <IconButton
            label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
            variant="glass"
            size="sm"
            isActive={saved}
            onClick={onToggleSave}
            className={saved ? "border-accent/30 bg-accent-soft text-accent" : undefined}
            icon={<Heart size={15} fill={saved ? "currentColor" : "none"} />}
          />
        </div>

        {gallery.length > 1 ? (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {gallery.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show image ${index + 1} of ${gallery.length}`}
                aria-current={activeIndex === index}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "h-1.5 rounded-full bg-white/60 shadow-sm backdrop-blur transition-all duration-300",
                  activeIndex === index ? "w-6 bg-white" : "w-1.5 hover:bg-white/90"
                )}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        {product.category ? (
          <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
            {product.category}
          </p>
        ) : null}
        <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.01em]">
          <Link to={href} className="hover:text-brand">
            {product.title}
          </Link>
        </h3>
        <p className="mt-1 text-[0.9375rem] font-semibold tabular-nums text-primary">
          {formatPrice(product.price)}
        </p>

        <div className="mt-4 flex gap-2">
          {onTryOn ? (
            <Button
              variant="ai"
              size="sm"
              className="flex-1"
              leadingIcon={<Camera size={14} />}
              onClick={() => onTryOn(product)}
            >
              Try on
            </Button>
          ) : (
            <ButtonLink
              to={href}
              variant="ai"
              size="sm"
              className="flex-1"
              leadingIcon={<Camera size={14} />}
            >
              Try on
            </ButtonLink>
          )}

          {secondaryAction ??
            (onAddToCart ? (
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={<ShoppingBag size={14} />}
                onClick={() => onAddToCart(product)}
                aria-label={`Add ${product.title} to bag`}
              >
                <span className="hidden sm:inline">Add</span>
              </Button>
            ) : null)}
        </div>
      </div>
    </article>
  );
};

export const NewBadge = () => (
  <Badge tone="inverse" size="sm">
    New
  </Badge>
);

export default ProductCard;
