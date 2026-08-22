import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search as SearchIcon, SearchX, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import { type ShopCatalogProduct } from "../features/shop/shopSlice";
import { HOME_COLLECTION_PRODUCTS, SHOP_PAGE_PRODUCTS } from "../data/catalog";
import customFetch from "../axios/custom";
import { productToCartStockFields } from "../utils/stock";
import {
  Card,
  Chip,
  Container,
  EmptyState,
  PageHeader,
  ProductCard,
  Select,
  type ProductCardProduct,
} from "../components/ui";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Input";

/** Shop catalogue row + optional multi-image set from home. */
type SearchCatalogProduct = ShopCatalogProduct & {
  images?: string[];
  stock?: number | boolean;
  is_active?: boolean;
};

function toSearchCatalogProduct(p: {
  id: number | string;
  title: string;
  price: string;
  image: string;
  category: string;
  images?: string[];
  description?: string;
}): SearchCatalogProduct {
  const priceStr = p.price.trim().startsWith("$") ? p.price.trim() : `$${p.price.trim()}`;
  const raw = p.image.trim();
  const image =
    raw.startsWith("/assets/") || raw.startsWith("http")
      ? raw
      : `/assets/${raw.replace(/^\/?assets\//, "")}`;
  const base: SearchCatalogProduct = {
    id: typeof p.id === "number" ? p.id : Number(p.id) || 0,
    title: p.title,
    price: priceStr,
    image,
    category: p.category,
    ...(p.description ? { description: p.description } : {}),
  };
  return p.images?.length ? { ...base, images: p.images } : base;
}

const SORT_OPTIONS = [
  { value: "default", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

function parsePrice(price: string): number {
  return parseFloat(price.replace(/[$,]/g, "")) || 0;
}

function sortChunk(chunk: SearchCatalogProduct[], sort: SortValue): SearchCatalogProduct[] {
  const arr = [...chunk];
  if (sort === "price-asc") arr.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
  else if (sort === "price-desc") arr.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
  else if (sort === "name") arr.sort((a, b) => a.title.localeCompare(b.title));
  return arr;
}

const titleCase = (value: string) =>
  value.toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase());

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const queryFromUrl = searchParams.get("query") ?? "";
  const categoryParam = (searchParams.get("category") ?? "all").toLowerCase();
  const sortParam = (searchParams.get("sort") ?? "default") as SortValue;
  const sort = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam : "default";

  const [draftQuery, setDraftQuery] = useState(queryFromUrl);
  /** Raw /products API rows (empty if the fetch failed — then we use the static shop list). */
  const [apiShopProducts, setApiShopProducts] = useState<SearchCatalogProduct[]>([]);

  const homeIds = useMemo(() => new Set(HOME_COLLECTION_PRODUCTS.map((p) => Number(p.id))), []);

  useEffect(() => {
    const fetchShopProducts = async () => {
      try {
        const { data } = await customFetch.get<
          Array<{
            id: number | string;
            title: string;
            price: string;
            image: string;
            category: string;
            images?: string[];
            description?: string;
            stock?: number | boolean;
            is_active?: boolean;
          }>
        >("/products");
        if (Array.isArray(data)) {
          const mapped = data
            .map((p) => ({
              ...toSearchCatalogProduct({
                ...p,
                id: typeof p.id === "number" ? p.id : Number(p.id) || 0,
              }),
              stock: p.stock,
              is_active: p.is_active,
            }))
            .filter((p) => p.id !== 0);
          setApiShopProducts(mapped);
        }
      } catch {
        setApiShopProducts([]);
      }
    };
    fetchShopProducts();
  }, []);

  const searchCatalog = useMemo(() => {
    const homeRows = HOME_COLLECTION_PRODUCTS.map(toSearchCatalogProduct);
    const shopSource: SearchCatalogProduct[] =
      apiShopProducts.length > 0
        ? apiShopProducts
        : SHOP_PAGE_PRODUCTS.map((p) =>
            toSearchCatalogProduct({
              id: typeof p.id === "number" ? p.id : Number(p.id) || 0,
              title: p.title,
              price: p.price,
              image: p.image.replace(/^\/?assets\//, ""),
              category: p.category,
              ...(p.images?.length ? { images: p.images } : {}),
              ...(p.description ? { description: p.description } : {}),
            })
          ).filter((p) => p.id !== 0);

    const shopOnlyRows = shopSource.filter((p) => !homeIds.has(Number(p.id)));
    return [...homeRows, ...shopOnlyRows];
  }, [apiShopProducts, homeIds]);

  const categoryChips = useMemo(
    () => ["All", ...Array.from(new Set(searchCatalog.map((p) => p.category))).sort()],
    [searchCatalog]
  );
  const catalogOrder = useMemo(
    () => new Map(searchCatalog.map((p, i) => [p.id, i])),
    [searchCatalog]
  );

  useEffect(() => {
    setDraftQuery(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const next = draftQuery.trim();
      const current = (searchParams.get("query") ?? "").trim();
      if (next === current) return;
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (next) p.set("query", next);
          else p.delete("query");
          return p;
        },
        { replace: true }
      );
    }, 400);
    return () => window.clearTimeout(t);
  }, [draftQuery, searchParams, setSearchParams]);

  const selectedCategory =
    categoryParam === "all"
      ? "All"
      : categoryChips.find((c) => c.toLowerCase() === categoryParam) ?? "All";

  const filteredProducts = useMemo(() => {
    const q = draftQuery.trim().toLowerCase();
    let list = [...searchCatalog];

    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category.toUpperCase() === selectedCategory.toUpperCase());
    }

    if (q) {
      list = list.filter(
        (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }

    if (sort === "default") {
      list.sort((a, b) => (catalogOrder.get(a.id) ?? 0) - (catalogOrder.get(b.id) ?? 0));
      return list;
    }

    return sortChunk(list, sort);
  }, [draftQuery, selectedCategory, sort, searchCatalog, catalogOrder]);

  const total = filteredProducts.length;
  const hasActiveFilters = Boolean(draftQuery.trim()) || selectedCategory !== "All" || sort !== "default";

  const setCategory = useCallback(
    (cat: string) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (cat === "All") p.delete("category");
          else p.set("category", cat);
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setSort = useCallback(
    (value: SortValue) => {
      setSearchParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (value === "default") p.delete("sort");
          else p.set("sort", value);
          return p;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearFilters = () => {
    setDraftQuery("");
    setSearchParams({}, { replace: true });
  };

  const handleAddToCart = (product: ProductCardProduct) => {
    const source = searchCatalog.find((p) => String(p.id) === String(product.id));
    dispatch(
      addProductToTheCart({
        id: product.id,
        title: product.title,
        price: String(product.price).replace("$", ""),
        image: String(product.image).replace(/^\/assets\//, ""),
        quantity: 1,
        category: product.category,
        ...productToCartStockFields(source ?? {}),
      })
    );
    toast.success(`${product.title} added to your bag`);
  };

  const handleTryOn = (product: ProductCardProduct) => {
    const source = searchCatalog.find((p) => String(p.id) === String(product.id));
    navigate("/quick-try-on", {
      state: {
        product: {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: String(product.image).replace(/^\/assets\//, ""),
          ...(product.images?.length ? { images: product.images } : {}),
          ...(source?.description ? { description: source.description } : {}),
        },
      },
    });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        const next = draftQuery.trim();
        if (next) p.set("query", next);
        else p.delete("query");
        return p;
      },
      { replace: true }
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Search & filter"
        description={`All ${searchCatalog.length} pieces from the home collection and the shop. Filters stay in the URL, so you can share a view.`}
      />

      <Container className="py-8 sm:py-12">
        <Card id="gridTop" padding="md" className="scroll-mt-24">
          <form onSubmit={handleSearchSubmit} className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="search"
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
                placeholder="Search dresses, blazers, party wear…"
                aria-label="Search products"
                leadingIcon={<SearchIcon size={17} />}
              />
              <Button type="submit" className="sm:w-auto" fullWidth>
                Search
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                <SlidersHorizontal size={14} aria-hidden />
                Category
              </span>
              {categoryChips.map((cat) => (
                <Chip key={cat} active={selectedCategory === cat} onClick={() => setCategory(cat)}>
                  {cat === "All" ? cat : titleCase(cat)}
                </Chip>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-3">
                <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                  Sort by
                </span>
                <Select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortValue)}
                  className="sm:w-56"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </label>

              {hasActiveFilters ? (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear all filters
                </Button>
              ) : null}
            </div>
          </form>
        </Card>

        <p className="mt-8 text-sm text-secondary" role="status" aria-live="polite">
          {total === 0 ? (
            "No products match your filters."
          ) : (
            <>
              <span className="font-semibold text-primary">{total}</span>{" "}
              {total === 1 ? "result" : "results"}
              {draftQuery.trim() ? <> for “{draftQuery.trim()}”</> : null}
            </>
          )}
        </p>

        {total === 0 ? (
          <EmptyState
            className="mt-6"
            icon={<SearchX size={24} />}
            title="No matches found"
            description="Try a shorter search term, or clear the filters to see the whole catalogue."
            action={<Button onClick={clearFilters}>Clear filters</Button>}
          />
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={`${String(product.id)}-${product.title}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  onTryOn={handleTryOn}
                  eager={index < 3}
                />
              </motion.div>
            ))}
          </div>
        )}

        {total > 6 ? (
          <div className="mt-14 flex justify-center">
            <Button variant="ghost" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Back to top
            </Button>
          </div>
        ) : null}
      </Container>
    </>
  );
};

export default Search;
