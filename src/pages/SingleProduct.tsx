import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Camera, PackageSearch, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import toast from "react-hot-toast";
import { addProductToTheCart } from "../features/cart/cartSlice";
import { useAppDispatch } from "../hooks";
import { formatCategoryName } from "../utils/formatCategoryName";
import { productToCartStockFields } from "../utils/stock";
import customFetch from "../axios/custom";
import {
  Accordion,
  AccordionItem,
  Badge,
  Chip,
  Container,
  EmptyState,
  Field,
  Skeleton,
  assetSrc,
  formatPrice,
  tryOnHref,
} from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";
import { Input } from "../components/ui/Input";

interface Product {
  id: number | string;
  title: string;
  price: string;
  image: string;
  category: string;
  stock: number | boolean;
  is_active?: boolean;
  popularity?: number;
  description?: string;
}

const DESCRIPTION_FALLBACK =
  "Premium quality fabric with modern tailoring. Details and finish are chosen for comfort and longevity.";

const SIZES = ["XS", "S", "M", "L", "XL"];
const COLORS = [
  { id: "black", label: "Black", swatch: "#181818" },
  { id: "ivory", label: "Ivory", swatch: "#efe7db" },
  { id: "blue", label: "Blue", swatch: "#2f4a7a" },
];

const ASSURANCES = [
  { Icon: Truck, label: "Delivery in 3–5 business days" },
  { Icon: ShieldCheck, label: "Secure payment & easy returns" },
];

const SingleProduct = () => {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [size, setSize] = useState("M");
  const [color, setColor] = useState(COLORS[0].id);
  const [quantity, setQuantity] = useState(1);
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const { data } = await customFetch.get<Product>(`/products/${params.id}`);
        if (!cancelled) setProduct(data ?? null);
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const stockFields = useMemo(
    () => productToCartStockFields(product ?? {}),
    [product]
  );

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(
      addProductToTheCart({
        id: product.id,
        title: product.title,
        price: String(product.price).replace("$", ""),
        image: String(product.image).replace(/^\/?assets\//, ""),
        quantity,
        category: product.category,
        size,
        color,
        ...stockFields,
      })
    );
    toast.success(`${product.title} added to your bag`);
  };

  if (isLoading) {
    return (
      <Container className="py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[3/4] rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={<PackageSearch size={24} />}
          title="We couldn't load that piece"
          description="The product may have been removed, or the API isn't running. Browse the collection to find something similar."
          action={<ButtonLink to="/shop">Back to shop</ButtonLink>}
          secondaryAction={
            <ButtonLink to="/search" variant="secondary">
              Search the catalogue
            </ButtonLink>
          }
        />
      </Container>
    );
  }

  const isOutOfStock = stockFields.stock === false;

  return (
    <Container className="py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="overflow-hidden rounded-3xl border border-line bg-muted">
          <img
            src={assetSrc(product.image)}
            alt={product.title}
            className="aspect-[3/4] w-full object-cover"
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="lg:py-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral" size="sm">
              {formatCategoryName(product.category || "Collection")}
            </Badge>
            {isOutOfStock ? (
              <Badge tone="danger" size="sm">
                Out of stock
              </Badge>
            ) : (
              <Badge tone="success" size="sm" dot>
                In stock
              </Badge>
            )}
          </div>

          <h1 className="lm-heading-1 mt-4">{product.title}</h1>
          <p className="mt-3 text-2xl font-semibold tabular-nums">{formatPrice(product.price)}</p>
          <p className="lm-body mt-5 max-w-prose">
            {product.description?.trim() || DESCRIPTION_FALLBACK}
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <p className="lm-label mb-2.5">Size</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Select a size">
                {SIZES.map((value) => (
                  <Chip
                    key={value}
                    active={size === value}
                    onClick={() => setSize(value)}
                    className="min-w-[3rem]"
                  >
                    {value}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="lm-label mb-2.5">Colour</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Select a colour">
                {COLORS.map((option) => (
                  <Chip
                    key={option.id}
                    active={color === option.id}
                    onClick={() => setColor(option.id)}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: option.swatch }}
                      aria-hidden
                    />
                    {option.label}
                  </Chip>
                ))}
              </div>
            </div>

            <Field label="Quantity" className="max-w-[9rem]">
              {({ id }) => (
                <Input
                  id={id}
                  type="number"
                  min={1}
                  max={stockFields.stockQty ?? undefined}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                />
              )}
            </Field>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="flex-1"
              leadingIcon={<ShoppingBag size={17} />}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              {isOutOfStock ? "Out of stock" : "Add to bag"}
            </Button>
            <ButtonLink
              to={tryOnHref(product.id)}
              variant="ai"
              size="lg"
              className="flex-1"
              leadingIcon={<Camera size={17} />}
            >
              Try it on
            </ButtonLink>
          </div>

          <ul className="mt-6 space-y-2.5">
            {ASSURANCES.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-sm text-secondary">
                <Icon size={16} className="text-brand" aria-hidden />
                {label}
              </li>
            ))}
          </ul>

          <Accordion className="mt-9">
            <AccordionItem title="Description" defaultOpen>
              {product.description?.trim() || DESCRIPTION_FALLBACK}
            </AccordionItem>
            <AccordionItem title="Fit & sizing">
              Runs true to size. If you're between sizes, use the AI size match in Quick Try-On for
              a recommendation based on your height and weight.
            </AccordionItem>
            <AccordionItem title="Shipping & returns">
              Estimated delivery 3–5 business days. Free returns within 14 days of arrival on
              unworn pieces with tags attached.
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </Container>
  );
};

export default SingleProduct;
