import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import { Section, SectionHeading } from "./ui/Layout";
import Button, { ButtonLink } from "./ui/Button";
import Chip from "./ui/Chip";
import ProductCard, { type ProductCardProduct } from "./ui/ProductCard";
import { HOME_COLLECTION_PRODUCTS } from "../data/catalog";

const ALL = "All";

const HomeCollectionSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [showAll, setShowAll] = useState(false);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(HOME_COLLECTION_PRODUCTS.map((p) => p.category)))],
    []
  );

  const filtered = useMemo(
    () =>
      activeCategory === ALL
        ? HOME_COLLECTION_PRODUCTS
        : HOME_COLLECTION_PRODUCTS.filter((p) => p.category === activeCategory),
    [activeCategory]
  );

  const visible = showAll ? filtered : filtered.slice(0, 3);

  const handleAddToCart = (product: ProductCardProduct) => {
    dispatch(
      addProductToTheCart({
        id: Number(product.id),
        title: product.title,
        price: String(product.price),
        image: String(product.image),
        quantity: 1,
        stock: true,
      })
    );
    toast.success(`${product.title} added to your bag`);
  };

  const handleTryOn = (product: ProductCardProduct) => {
    const full = HOME_COLLECTION_PRODUCTS.find((p) => p.id === Number(product.id));
    navigate("/quick-try-on", {
      state: {
        product: {
          id: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          image: product.image,
          ...(product.images?.length ? { images: product.images } : {}),
          ...(full?.description ? { description: full.description } : {}),
        },
      },
    });
  };

  return (
    <Section tone="canvas">
      <SectionHeading
        eyebrow="Curated selection"
        title="The Autumn collection"
        description="Six pieces chosen for how they move. Every one is try-on ready."
        action={
          <ButtonLink to="/shop" variant="secondary" trailingIcon={<ArrowRight size={15} />}>
            View all
          </ButtonLink>
        }
      />

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {categories.map((category) => (
          <Chip
            key={category}
            active={activeCategory === category}
            onClick={() => {
              setActiveCategory(category);
              setShowAll(false);
            }}
          >
            {category === ALL ? ALL : category.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
          </Chip>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
        {visible.map((product, index) => (
          <motion.div
            key={product.id}
            layout
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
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

      {filtered.length > 3 ? (
        <div className="mt-12 flex justify-center">
          <Button variant="secondary" size="lg" onClick={() => setShowAll((prev) => !prev)}>
            {showAll ? "Show fewer pieces" : `Show all ${filtered.length} pieces`}
          </Button>
        </div>
      ) : null}
    </Section>
  );
};

export default HomeCollectionSection;
