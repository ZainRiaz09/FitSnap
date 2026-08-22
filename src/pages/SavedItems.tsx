import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  SAVED_ITEMS_KEY,
  readSavedItems,
  writeSavedItems,
  type SavedItem,
} from "../utils/savedItems";
import { Container, EmptyState, PageHeader, ProductCard } from "../components/ui";
import Button, { ButtonLink } from "../components/ui/Button";

const SavedItems = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    const refresh = () => setItems(readSavedItems());
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_ITEMS_KEY) refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const hasItems = useMemo(() => items.length > 0, [items.length]);

  const removeItem = (id: string, title: string) => {
    const next = items.filter((item) => item.id !== id);
    writeSavedItems(next);
    setItems(next);
    toast.success(`${title} removed from your wishlist`);
  };

  const clearAll = () => {
    writeSavedItems([]);
    setItems([]);
    toast.success("Wishlist cleared");
  };

  return (
    <>
      <PageHeader
        eyebrow="Wishlist"
        title="Saved items"
        description={
          hasItems
            ? `${items.length} piece${items.length === 1 ? "" : "s"} you're keeping an eye on.`
            : "Tap the heart on any product to keep it here."
        }
        actions={
          <>
            <ButtonLink to="/shop" variant="secondary">
              Continue shopping
            </ButtonLink>
            {hasItems ? (
              <Button variant="ghost" onClick={clearAll} leadingIcon={<Trash2 size={15} />}>
                Clear all
              </Button>
            ) : null}
          </>
        }
      />

      <Container className="py-10 sm:py-14">
        {!hasItems ? (
          <EmptyState
            icon={<Heart size={24} />}
            title="No saved items yet"
            description="Save pieces from the shop, home collection, or a try-on session and they'll appear here."
            action={<ButtonLink to="/shop">Explore the collection</ButtonLink>}
            secondaryAction={
              <ButtonLink to="/virtual-studio" variant="secondary">
                Open Virtual Studio
              </ButtonLink>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8">
            {items.map((item) => (
              <ProductCard
                key={item.id}
                product={{
                  id: item.id,
                  title: item.title,
                  price: item.price,
                  image: item.image,
                  category: item.category,
                }}
                onTryOn={() =>
                  navigate(`/quick-try-on?productId=${encodeURIComponent(item.id)}`, {
                    state: { product: item },
                  })
                }
                secondaryAction={
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Trash2 size={14} />}
                    onClick={() => removeItem(item.id, item.title)}
                    aria-label={`Remove ${item.title} from wishlist`}
                  >
                    <span className="hidden sm:inline">Remove</span>
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </Container>
    </>
  );
};

export default SavedItems;
