import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ImagePlus,
  PackageSearch,
  Pencil,
  Plus,
  RefreshCcw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import customFetch from "../axios/custom";
import { getAvailableStock, isLowStock } from "../utils/stock";
import AdminShell from "../components/admin/AdminShell";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  ListSkeleton,
  StatCard,
} from "../components/ui";
import Button from "../components/ui/Button";
import IconButton from "../components/ui/IconButton";
import { Checkbox, Input, Textarea } from "../components/ui/Input";

type ProductRecord = {
  id: number | string;
  title: string;
  price: string | number;
  image: string;
  category: string;
  description?: string;
  images?: string[];
  color_variants?: Array<{
    color: string;
    swatch?: string;
    image_url?: string;
  }>;
  stock?: number | boolean;
  is_active?: boolean;
};

type ProductForm = {
  title: string;
  price: string;
  image: string;
  category: string;
  description: string;
  imagesCsv: string;
  blackImagesCsv: string;
  variantsText: string;
  stock: string;
  isActive: boolean;
};

const INITIAL_FORM: ProductForm = {
  title: "",
  price: "",
  image: "",
  category: "CASUAL WEAR",
  description: "",
  imagesCsv: "",
  blackImagesCsv: "",
  variantsText: "",
  stock: "0",
  isActive: true,
};

function parseVariants(text: string): NonNullable<ProductRecord["color_variants"]> {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [color, swatch, imageUrl] = line.split("|").map((p) => p.trim());
      if (!color) return null;
      return {
        color,
        ...(swatch ? { swatch } : {}),
        ...(imageUrl ? { image_url: imageUrl } : {}),
      };
    })
    .filter((row): row is NonNullable<ProductRecord["color_variants"]>[number] => Boolean(row));
}

function variantsToText(variants: ProductRecord["color_variants"]): string {
  if (!variants?.length) return "";
  return variants.map((v) => [v.color, v.swatch ?? "", v.image_url ?? ""].join("|")).join("\n");
}

function assetUrl(fileName?: string): string {
  if (!fileName) return "";
  return fileName.startsWith("/assets/") ? fileName : `/assets/${fileName}`;
}

function toBlackVariantLines(csv: string): string[] {
  return csv
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x && x.toLowerCase().endsWith("-black.png"))
    .map((x) => `black|#111111|${x}`);
}

const csvToList = (csv: string) =>
  csv
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

const AdminProducts = () => {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [form, setForm] = useState<ProductForm>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mainUploadNames, setMainUploadNames] = useState<string[]>([]);
  const [blackUploadNames, setBlackUploadNames] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  const isEdit = editingId !== null;
  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => String(a.title).localeCompare(String(b.title))),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedProducts;
    return sortedProducts.filter((p) =>
      `${p.title} ${p.category} ${p.image}`.toLowerCase().includes(q)
    );
  }, [sortedProducts, query]);

  const stats = useMemo(() => {
    const active = products.filter((p) => p.is_active !== false).length;
    const lowStock = products.filter((p) =>
      isLowStock(
        getAvailableStock({
          stock: typeof p.stock === "number" || typeof p.stock === "boolean" ? p.stock : undefined,
          is_active: p.is_active,
        })
      )
    ).length;
    return { total: products.length, active, lowStock };
  }, [products]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await customFetch.get<ProductRecord[]>("/products");
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setMainUploadNames([]);
    setBlackUploadNames([]);
  };

  const onField = (key: keyof ProductForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onMainImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const fileNames = files.map((f) => f.name);
    setMainUploadNames(fileNames);
    const [main, ...rest] = fileNames;
    const currentMain = form.image.trim();
    const nextMain = currentMain || main || "";
    if (!currentMain && main) onField("image", main);
    const merged = Array.from(
      new Set([...csvToList(form.imagesCsv), ...(currentMain ? fileNames : rest)])
    ).filter((name) => name !== nextMain);
    onField("imagesCsv", merged.join(", "));
    if (!currentMain && main) {
      toast.success(`Main image set: ${main}`);
    } else {
      toast.success(`${fileNames.length} image name(s) auto-filled`);
    }
  };

  const onBlackImagesPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const blackOnly = files
      .map((f) => f.name)
      .filter((n) => n.toLowerCase().endsWith("-black.png"));
    if (!blackOnly.length) {
      toast.error("Please select files ending with -black.png");
      return;
    }
    setBlackUploadNames(blackOnly);
    const merged = Array.from(new Set([...csvToList(form.blackImagesCsv), ...blackOnly]));
    onField("blackImagesCsv", merged.join(", "));
    const currentVariants = parseVariants(form.variantsText);
    const blackVariantRows = blackOnly.map((name) => ({
      color: "black",
      swatch: "#111111",
      image_url: name,
    }));
    const mergedVariants = [...currentVariants];
    blackVariantRows.forEach((row) => {
      const exists = mergedVariants.some(
        (v) =>
          v.color.toLowerCase() === "black" &&
          (v.image_url ?? "").toLowerCase() === row.image_url.toLowerCase()
      );
      if (!exists) mergedVariants.push(row);
    });
    onField("variantsText", variantsToText(mergedVariants));
    toast.success(`${blackOnly.length} black image name(s) auto-filled`);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.price.trim() || !form.image.trim() || !form.category.trim()) {
      toast.error("Title, price, image, and category are required");
      return;
    }

    const payload = {
      title: form.title.trim(),
      price: form.price.trim(),
      image: form.image.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      images: csvToList(form.imagesCsv),
      color_variants: [
        ...parseVariants(form.variantsText),
        ...toBlackVariantLines(form.blackImagesCsv).map((line) => {
          const [color, swatch, image_url] = line.split("|");
          return { color, swatch, image_url };
        }),
      ].filter(
        (item, idx, arr) =>
          idx ===
          arr.findIndex(
            (x) => x.color === item.color && (x.image_url ?? "") === (item.image_url ?? "")
          )
      ),
      stock: Number(form.stock) || 0,
      is_active: form.isActive,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await customFetch.put(`/products/${editingId}`, { id: editingId, ...payload });
        toast.success("Product updated");
      } else {
        await customFetch.post("/products", payload);
        toast.success("Product created");
      }
      await loadProducts();
      resetForm();
    } catch {
      toast.error("Could not save product");
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (p: ProductRecord) => {
    setEditingId(p.id);
    setForm({
      title: p.title ?? "",
      price: String(p.price ?? ""),
      image: p.image ?? "",
      category: p.category ?? "",
      description: p.description ?? "",
      imagesCsv: p.images?.join(", ") ?? "",
      blackImagesCsv:
        p.color_variants
          ?.filter(
            (v) =>
              v.color.toLowerCase() === "black" &&
              (v.image_url ?? "").toLowerCase().endsWith("-black.png")
          )
          .map((v) => v.image_url as string)
          .join(", ") ?? "",
      variantsText: variantsToText(p.color_variants),
      stock: String(typeof p.stock === "number" ? p.stock : p.stock ? 1 : 0),
      isActive: p.is_active ?? true,
    });
    setMainUploadNames([]);
    setBlackUploadNames([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id: number | string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await customFetch.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      toast.success("Product deleted");
    } catch {
      toast.error("Could not delete product");
    }
  };

  const previewImages = [
    ...(form.image ? [{ key: `main-${form.image}`, src: form.image, main: true }] : []),
    ...csvToList(form.imagesCsv).map((img) => ({ key: `g-${img}`, src: img, main: false })),
    ...csvToList(form.blackImagesCsv).map((img) => ({ key: `b-${img}`, src: img, main: false })),
  ];

  return (
    <AdminShell
      title="Products"
      description="Create and edit catalogue items: imagery, gallery, description, stock, and colour variants."
      actions={
        <Button
          variant="secondary"
          leadingIcon={<RefreshCcw size={15} />}
          onClick={loadProducts}
          isLoading={loading}
          loadingText="Refreshing"
        >
          Refresh
        </Button>
      }
      meta={
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total products" value={String(stats.total)} />
          <StatCard label="Active" value={String(stats.active)} />
          <StatCard
            label="Low stock"
            value={String(stats.lowStock)}
            hint="Fewer than the low-stock threshold"
          />
        </div>
      }
    >
      <Card padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="lm-heading-3">{isEdit ? "Edit product" : "Add a product"}</h2>
            <p className="lm-body-sm mt-1">
              {isEdit ? `Editing #${editingId}` : "Fields marked required must be filled."}
            </p>
          </div>
          {isEdit ? (
            <Badge tone="brand" size="sm">
              Editing
            </Badge>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Title" required>
            {({ id }) => (
              <Input
                id={id}
                value={form.title}
                onChange={(e) => onField("title", e.target.value)}
                placeholder="Ivory silk kurti"
              />
            )}
          </Field>
          <Field label="Price" required hint='Plain number or "$299"'>
            {({ id }) => (
              <Input
                id={id}
                value={form.price}
                onChange={(e) => onField("price", e.target.value)}
                placeholder="299"
              />
            )}
          </Field>
          <Field label="Category" required>
            {({ id }) => (
              <Input
                id={id}
                value={form.category}
                onChange={(e) => onField("category", e.target.value)}
                placeholder="CASUAL WEAR"
              />
            )}
          </Field>
          <Field label="Stock">
            {({ id }) => (
              <Input
                id={id}
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => onField("stock", e.target.value)}
              />
            )}
          </Field>

          <Field label="Main image" required hint="File name in /public/assets" className="md:col-span-2">
            {({ id }) => (
              <Input
                id={id}
                value={form.image}
                onChange={(e) => onField("image", e.target.value)}
                placeholder="kurti2.png"
              />
            )}
          </Field>

          <div className="rounded-xl border border-dashed border-line-strong bg-subtle p-4 md:col-span-2">
            <p className="flex items-center gap-2 text-sm font-medium">
              <UploadCloud size={15} className="text-brand" aria-hidden />
              Main images
            </p>
            <p className="lm-helper mt-1">
              Multi-select: the first file becomes the main image, the rest fill the gallery.
            </p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onMainImagePick}
              className="mt-3 block w-full cursor-pointer text-xs text-secondary file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-inverse file:px-3.5 file:py-2 file:text-xs file:font-medium file:text-on-inverse"
            />
            <p className="lm-helper mt-2">
              {mainUploadNames.length
                ? `${mainUploadNames.length} file(s): ${mainUploadNames.join(", ")}`
                : "No file chosen"}
            </p>
          </div>

          <Field label="Gallery images (CSV)" className="md:col-span-2">
            {({ id }) => (
              <Input
                id={id}
                value={form.imagesCsv}
                onChange={(e) => onField("imagesCsv", e.target.value)}
                placeholder="kurti2.png, kurti2-2.png"
              />
            )}
          </Field>

          <Field
            label="Black variant images (CSV)"
            hint="File names must end with -black.png"
            className="md:col-span-2"
          >
            {({ id }) => (
              <Input
                id={id}
                value={form.blackImagesCsv}
                onChange={(e) => onField("blackImagesCsv", e.target.value)}
                placeholder="kurti2-black.png"
              />
            )}
          </Field>

          <div className="rounded-xl border border-dashed border-line-strong bg-subtle p-4 md:col-span-2">
            <p className="flex items-center gap-2 text-sm font-medium">
              <UploadCloud size={15} className="text-brand" aria-hidden />
              Black variant images
            </p>
            <p className="lm-helper mt-1">Only files ending in -black.png are accepted.</p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onBlackImagesPick}
              className="mt-3 block w-full cursor-pointer text-xs text-secondary file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-inverse file:px-3.5 file:py-2 file:text-xs file:font-medium file:text-on-inverse"
            />
            <p className="lm-helper mt-2">
              {blackUploadNames.length
                ? `${blackUploadNames.length} file(s): ${blackUploadNames.join(", ")}`
                : "No file chosen"}
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="lm-label mb-2.5">Preview</p>
            {previewImages.length ? (
              <div className="flex flex-wrap gap-2">
                {previewImages.map(({ key, src, main }) => (
                  <img
                    key={key}
                    src={assetUrl(src)}
                    alt={src}
                    loading="lazy"
                    decoding="async"
                    className={
                      main
                        ? "h-20 w-16 rounded-lg border-2 border-brand bg-muted object-cover"
                        : "h-20 w-16 rounded-lg border border-line bg-muted object-cover"
                    }
                  />
                ))}
              </div>
            ) : (
              <p className="flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-subtle px-3.5 py-3 text-xs text-muted">
                <ImagePlus size={14} aria-hidden />
                Image names you enter above will preview here.
              </p>
            )}
          </div>

          <Field label="Description" className="md:col-span-2">
            {({ id }) => (
              <Textarea
                id={id}
                rows={3}
                value={form.description}
                onChange={(e) => onField("description", e.target.value)}
                placeholder="Fabric, fit, and finish notes shown on the product page."
              />
            )}
          </Field>

          <Field
            label="Colour variants"
            hint="One per line: color|swatch|image_url"
            className="md:col-span-2"
          >
            {({ id }) => (
              <Textarea
                id={id}
                rows={4}
                value={form.variantsText}
                onChange={(e) => onField("variantsText", e.target.value)}
                placeholder="black|#111111|kurti2-black.png"
                className="font-mono text-xs"
              />
            )}
          </Field>

          <div className="flex flex-col gap-4 border-t border-line pt-5 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <Checkbox
              label="Active product"
              hint="Inactive products are hidden from the storefront."
              checked={form.isActive}
              onChange={(e) => onField("isActive", e.target.checked)}
            />
            <div className="flex gap-3">
              {isEdit ? (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Cancel edit
                </Button>
              ) : null}
              <Button
                type="submit"
                isLoading={saving}
                loadingText="Saving…"
                leadingIcon={isEdit ? <Pencil size={15} /> : <Plus size={16} />}
              >
                {isEdit ? "Update product" : "Add product"}
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <Card padding="none" className="mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="lm-heading-3">Catalogue</h2>
          <div className="flex items-center gap-3">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title or category"
              aria-label="Filter products"
              className="h-9 w-48 sm:w-64"
            />
            <span className="hidden text-xs text-muted sm:inline">
              {visibleProducts.length} of {products.length}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-5">
            <ListSkeleton rows={4} />
          </div>
        ) : visibleProducts.length === 0 ? (
          <EmptyState
            variant="plain"
            icon={<PackageSearch size={22} />}
            title={products.length ? "No products match that filter" : "No products yet"}
            description={
              products.length
                ? "Try a different title or category."
                : "Add your first product with the form above. If this looks wrong, check that the API is running."
            }
          />
        ) : (
          <ul role="list" className="divide-y divide-line">
            {visibleProducts.map((p) => {
              const avail = getAvailableStock({
                stock:
                  typeof p.stock === "number" || typeof p.stock === "boolean" ? p.stock : undefined,
                is_active: p.is_active,
              });
              return (
                <li
                  key={String(p.id)}
                  className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-subtle"
                >
                  <img
                    src={assetUrl(p.image)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-12 shrink-0 rounded-lg border border-line bg-muted object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">{p.title}</p>
                      {p.is_active === false ? (
                        <Badge tone="neutral" size="sm">
                          Inactive
                        </Badge>
                      ) : null}
                      {avail === 0 ? (
                        <Badge tone="danger" size="sm">
                          Out of stock
                        </Badge>
                      ) : isLowStock(avail) ? (
                        <Badge tone="warning" size="sm">
                          Low stock ({avail} left)
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-secondary">
                      {p.category} · {p.price}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {p.image} · gallery {p.images?.length ?? 0} · variants{" "}
                      {p.color_variants?.length ?? 0}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      leadingIcon={<Pencil size={14} />}
                      onClick={() => onEdit(p)}
                    >
                      Edit
                    </Button>
                    <IconButton
                      label={`Delete ${p.title}`}
                      variant="surface"
                      size="md"
                      className="text-danger hover:border-danger/30 hover:text-danger"
                      icon={<Trash2 size={15} />}
                      onClick={() => onDelete(p.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </AdminShell>
  );
};

export default AdminProducts;
