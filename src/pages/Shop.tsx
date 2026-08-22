import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PackageSearch, SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import customFetch from "../axios/custom";
import {
  HOME_COLLECTION_PRODUCTS,
  SHOP_PAGE_PRODUCTS,
  type CatalogProduct,
} from "../data/catalog";
import { productToCartStockFields } from "../utils/stock";
import {
  Chip,
  Container,
  EmptyState,
  PageHeader,
  ProductCard,
  ProductGridSkeleton,
  type ProductCardProduct,
} from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";

const ALL = "All";

const titleCase = (value: string) =>
  value.toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase());

const Shop = () => {
  const [products, setProducts] = useState<CatalogProduct[]>(SHOP_PAGE_PRODUCTS);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(ALL);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const homeIds = useMemo(() => new Set(HOME_COLLECTION_PRODUCTS.map((p) => Number(p.id))), []);

  const shopOnlyProducts = useMemo(
    () => products.filter((p) => !homeIds.has(Number(p.id))),
    [products, homeIds]
  );

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(shopOnlyProducts.map((p) => p.category))).sort()],
    [shopOnlyProducts]
  );

  const visibleProducts = useMemo(
    () =>
      activeCategory === ALL
        ? shopOnlyProducts
        : shopOnlyProducts.filter((p) => p.category === activeCategory),
    [shopOnlyProducts, activeCategory]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, CatalogProduct[]>();
    for (const product of visibleProducts) {
      const list = map.get(product.category) ?? [];
      list.push(product);
      map.set(product.category, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [visibleProducts]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await customFetch.get<CatalogProduct[]>("/products");
        if (!cancelled && Array.isArray(data) && data.length > 0) setProducts(data);
      } catch {
        // Keep the bundled catalogue as a fallback.
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddToCart = (product: ProductCardProduct) => {
    const source = products.find((p) => String(p.id) === String(product.id));
    dispatch(
      addProductToTheCart({
        id: product.id,
        title: product.title,
        price: String(product.price).replace("$", ""),
        image: String(product.image).replace("/assets/", ""),
        quantity: 1,
        category: product.category,
        ...productToCartStockFields(source ?? {}),
      })
    );
    toast.success(`${product.title} added to your bag`);
  };

  const handleTryOn = (product: ProductCardProduct) => {
    const source = products.find((p) => String(p.id) === String(product.id));
    navigate("/quick-try-on", {
      state: {
        product: {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: product.image,
          ...(product.images?.length ? { images: product.images } : {}),
          ...(source?.description ? { description: source.description } : {}),
        },
      },
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Collection"
        title="Shop the collection"
        description="Every piece is try-on ready. Preview the fit on your own photo before adding it to your bag."
        actions={
          <ButtonLink to="/virtual-studio" variant="ai">
            Open Virtual Studio
          </ButtonLink>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
            <SlidersHorizontal size={14} aria-hidden />
            Category
          </span>
          {categories.map((category) => (
            <Chip
              key={category}
              active={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category === ALL ? ALL : titleCase(category)}
            </Chip>
          ))}
        </div>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        {isLoading && shopOnlyProducts.length === 0 ? (
          <ProductGridSkeleton count={6} />
        ) : grouped.length === 0 ? (
          <EmptyState
            icon={<PackageSearch size={24} />}
            title="Nothing in this category yet"
            description="Try a different category, or search the full catalogue."
            action={<ButtonLink to="/search">Search all products</ButtonLink>}
            secondaryAction={
              <Button variant="secondary" onClick={() => setActiveCategory(ALL)}>
                Clear filter
              </Button>
            }
          />
        ) : (
          <div className="space-y-16 sm:space-y-20">
            {grouped.map(([category, items]) => (
              <section key={category} aria-labelledby={`category-${category.replace(/\s+/g, "-")}`}>
                <div className="mb-7 flex items-center gap-4">
                  <h2
                    id={`category-${category.replace(/\s+/g, "-")}`}
                    className="lm-heading-3 whitespace-nowrap"
                  >
                    {titleCase(category)}
                  </h2>
                  <span className="h-px flex-1 bg-line" aria-hidden />
                  <span className="shrink-0 text-xs font-medium text-muted">
                    {items.length} {items.length === 1 ? "piece" : "pieces"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
                  {items.map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.5,
                        delay: (index % 3) * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                        onTryOn={handleTryOn}
                      />
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </Container>
    </>
  );
};

export default Shop;
