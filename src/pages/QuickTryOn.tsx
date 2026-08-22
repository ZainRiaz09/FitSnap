import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import customFetch from "../axios/custom";
import rawDb from "../data/db.json";
import {
  ArrowLeft,
  Columns2,
  Download,
  Facebook,
  Heart,
  Mail,
  MessageCircle,
  RefreshCcw,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Wand2,
} from "lucide-react";
import { useAppDispatch } from "../hooks";
import { addProductToTheCart } from "../features/cart/cartSlice";
import {
  requestVirtualTryOn,
  resolveCatalogueImageUrl,
  type LightxSegmentationType,
} from "../utils/lightxClient";
import { productToCartStockFields } from "../utils/stock";
import {
  canUseNativeShare,
  copyLinkForShare,
  shareEmail,
  shareFacebook,
  shareNative,
  shareWhatsApp,
} from "../utils/socialShare";
import { isItemSaved, toggleSavedItem as toggleSavedItemStore } from "../utils/savedItems";
import { cn } from "../utils/cn";
import {
  Badge,
  BeforeAfter,
  Card,
  Chip,
  Container,
  Field,
  Modal,
  UploadBox,
} from "../components/ui";
import Button from "../components/ui/Button";
import IconButton from "../components/ui/IconButton";
import { Input } from "../components/ui/Input";

type ProductState = {
  id: number | string;
  image: string;
  images?: string[];
  title: string;
  category?: string;
  price: string | number;
  /** Per-piece copy from catalogue or API */
  description?: string;
};

const DEFAULT_TRY_ON_DESCRIPTION =
  "Sophisticated and timeless, this piece is crafted to flatter real silhouettes with elegant structure and refined drape.";

const DEFAULT_TRY_ON_PRODUCT: ProductState = {
  id: "signature-placeholder",
  image: "pink.png",
  title: "Signature Collection",
  category: "Premium Wear",
  price: "$129.00",
  description: DEFAULT_TRY_ON_DESCRIPTION,
};

type DbProductRow = (typeof rawDb.products)[number];

function recordToProductState(row: {
  id: string | number;
  title: string;
  price: string | number;
  image: string;
  images?: string[];
  category?: string;
  description?: string;
}): ProductState {
  const img =
    typeof row.image === "string" ? row.image.replace(/^\/?assets\//, "") : String(row.image);
  return {
    id: row.id,
    title: row.title,
    category: row.category ?? "",
    price: row.price,
    image: img,
    images: row.images,
    description: row.description,
  };
}

const COLOR_OPTIONS = [
  { key: "default", label: "Default", swatch: "#d6c7b4" },
  { key: "black", label: "Black", swatch: "#181818" },
];

const SIZES = ["XS", "S", "M", "L", "XL"];

const PHOTO_GUIDELINES = [
  "Use a full-body photo with your whole outfit visible.",
  "Stand straight, facing the camera, in even lighting.",
  "Avoid mirror selfies, heavy filters, and motion blur.",
  "A plain background gives the cleanest result.",
];

/** LightX: 0 upper, 1 lower, 2 full  -  heuristic from title/category. */
function guessSegmentation(product: ProductState): LightxSegmentationType {
  const t = `${product.category ?? ""} ${product.title ?? ""}`.toLowerCase();
  if (/\b(jean|jeans|pant|trouser|skirt|short|bottom)\b/i.test(t)) return 1;
  if (/\b(dress|gown|jumpsuit|frock|midi|maxi)\b/i.test(t)) return 2;
  if (/\b(shirt|tee|top|blouse|sweater|knit|jacket|coat|hoodie|crop)\b/i.test(t)) return 0;
  return 2;
}

function formatPriceUSD(price: string | number): string {
  const cleaned = String(price).replace(/[^\d.]/g, "");
  const parsed = Number(cleaned);
  if (Number.isFinite(parsed) && parsed > 0) return `$${parsed.toFixed(2)}`;
  return String(price).trim().startsWith("$") ? String(price).trim() : `$${String(price).trim()}`;
}

function normalizeAssetPath(rawPath: string): string {
  if (!rawPath) return "";
  if (/^https?:\/\//i.test(rawPath)) return rawPath;
  if (rawPath.startsWith("/assets/")) return rawPath;
  return `/assets/${rawPath.replace(/^\/?assets\//, "")}`;
}

/**
 * Filenames like blackbodycon.png / BlackDress.png are already the black SKU.
 * Appending "-black" would point at a non-existent asset and breaks LightX fetch.
 */
function isAlreadyBlackGarmentFilenameBase(base: string): boolean {
  return /^black(?![.-])/i.test(base);
}

function buildColorImagePath(rawPath: string, colorKey: string): string {
  if (colorKey === "default") return normalizeAssetPath(rawPath);
  if (!rawPath || /^https?:\/\//i.test(rawPath)) return rawPath;
  const normalized = rawPath.replace(/^\/?assets\//, "");
  const dot = normalized.lastIndexOf(".");
  const base = dot > -1 ? normalized.slice(0, dot) : normalized;
  const ext = dot > -1 ? normalized.slice(dot) : ".png";
  if (colorKey === "black" && isAlreadyBlackGarmentFilenameBase(base)) {
    return normalizeAssetPath(normalized);
  }
  return `/assets/${base}-${colorKey}${ext}`;
}

async function imageExists(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

const QuickTryOn: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();

  const productIdFromQuery = searchParams.get("productId") ?? searchParams.get("id");
  const { product: stateProduct } = (location.state as { product?: ProductState } | null) || {};
  const [resolvedByQuery, setResolvedByQuery] = useState<ProductState | null>(null);

  useEffect(() => {
    if (!productIdFromQuery) {
      setResolvedByQuery(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data } = await customFetch.get<DbProductRow>(
          `/products/${encodeURIComponent(productIdFromQuery)}`
        );
        if (!cancelled && data && data.id != null) {
          setResolvedByQuery(recordToProductState(data));
          return;
        }
      } catch {
        /* use bundled db */
      }
      const row = rawDb.products.find((p) => String(p.id) === String(productIdFromQuery));
      if (!cancelled && row) {
        setResolvedByQuery(recordToProductState(row));
      } else if (!cancelled) {
        setResolvedByQuery(null);
        toast.error("Could not load that dress — check the link or pick an item from Shop.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productIdFromQuery]);

  const productResolved: ProductState =
    resolvedByQuery ?? (productIdFromQuery ? undefined : stateProduct) ?? DEFAULT_TRY_ON_PRODUCT;

  const [userImg, setUserImg] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [isProcessing, setIsProcessing] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState("");
  const [aiSize, setAiSize] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState("default");
  const [compareMode, setCompareMode] = useState(false);

  const selectedColorBaseImage = useMemo(
    () => buildColorImagePath(productResolved.image, selectedColor),
    [productResolved.image, selectedColor]
  );
  const previewGallery = useMemo(
    () => (galleryImages.length ? galleryImages : [normalizeAssetPath(selectedColorBaseImage)]),
    [galleryImages, selectedColorBaseImage]
  );
  const [activeThumb, setActiveThumb] = useState(0);
  const displayPrice = formatPriceUSD(productResolved.price);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const productKey = String(productResolved.id);

  const handleUpload = (file: File) => {
    if (userImg) URL.revokeObjectURL(userImg);
    setResultImage(null);
    setCompareMode(false);
    setUserImg(URL.createObjectURL(file));
    toast.success("Photo added — generate your look next");
  };

  const startAI = async () => {
    if (!userImg) return toast.error("Please upload your photo first");
    setIsProcessing(true);
    toast.loading("Creating your look… this may take up to a minute or two.", {
      id: "quick-try-processing",
    });
    try {
      const personRes = await fetch(userImg);
      const personBlob = await personRes.blob();
      const stylePath =
        previewGallery.length > 0
          ? previewGallery[Math.min(activeThumb, previewGallery.length - 1)]
          : normalizeAssetPath(selectedColorBaseImage);
      const styleSrc = /^https?:\/\//i.test(stylePath)
        ? stylePath
        : resolveCatalogueImageUrl(normalizeAssetPath(stylePath));
      const styleRes = await fetch(styleSrc);
      const styleBlob = await styleRes.blob();
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleBlob,
        segmentationType: guessSegmentation(productResolved),
      });
      setResultImage(outputUrl);
      toast.success("Your look is ready");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Virtual try-on failed");
    } finally {
      setIsProcessing(false);
      toast.dismiss("quick-try-processing");
    }
  };

  const handleSave = () => {
    const src = resultImage || userImg;
    if (!src) return toast.error("Nothing to download yet");
    const link = document.createElement("a");
    link.href = src;
    link.download = `my-style-${String(productResolved.title).replace(/\s+/g, "-").toLowerCase()}.png`;
    link.click();
    toast.success("Saved to your device");
  };

  const handleAddToBag = async () => {
    let stockMeta: { stock: boolean; stockQty?: number } = { stock: true };
    if (String(productResolved.id) !== "signature-placeholder") {
      try {
        const { data } = await customFetch.get<DbProductRow>(
          `/products/${encodeURIComponent(String(productResolved.id))}`
        );
        stockMeta = productToCartStockFields(
          data as { stock?: number | boolean; is_active?: boolean }
        );
      } catch {
        /* offline / static */
      }
    }
    const cartId =
      typeof productResolved.id === "number"
        ? productResolved.id
        : /^\d+$/.test(String(productResolved.id))
          ? Number(productResolved.id)
          : String(productResolved.id);

    dispatch(
      addProductToTheCart({
        id: cartId,
        title: productResolved.title,
        price: String(productResolved.price).replace("$", ""),
        image: normalizeAssetPath(selectedColorBaseImage).replace("/assets/", ""),
        quantity: 1,
        category: productResolved.category,
        size: selectedSize,
        ...stockMeta,
      })
    );
    toast.success(`${productResolved.title} added to your bag`);
  };

  const getQuickTryPageUrl = () =>
    `${window.location.origin}/quick-try-on?productId=${encodeURIComponent(productKey)}`;

  const buildTryOnShare = () => {
    const tryOnUrl = getQuickTryPageUrl();
    const previewLine =
      resultImage && /^https?:\/\//i.test(resultImage)
        ? `AI try-on result: ${resultImage}`
        : "Virtual try-on preview (open the link to see the piece).";
    const body = [
      `I tried on "${productResolved.title}" at FitSnap.`,
      "",
      previewLine,
      "",
      tryOnUrl,
    ].join("\n");
    return { body, subject: `My FitSnap try-on: ${productResolved.title}` };
  };

  const openWhatsAppShare = () => {
    const { body } = buildTryOnShare();
    shareWhatsApp(body);
    toast.success("Opening WhatsApp…");
  };

  const openEmailShare = async () => {
    const { subject, body } = buildTryOnShare();
    await shareEmail(subject, body);
    toast.success("Opening Gmail — message also copied to clipboard");
  };

  const handleFacebookShare = () => {
    shareFacebook(getQuickTryPageUrl());
    toast.success("Opening Facebook…");
  };

  const handleCopyShareLink = async () => {
    const ok = await copyLinkForShare(getQuickTryPageUrl());
    if (ok) toast.success("Link copied");
    else toast.error("Could not copy link");
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare()) {
      await handleCopyShareLink();
      return;
    }
    const url = getQuickTryPageUrl();
    const { subject, body } = buildTryOnShare();
    const result = await shareNative({
      title: subject,
      text: body,
      url,
      imageSrc: resultImage || userImg,
    });
    if (result === "unsupported" || result === "error") {
      await handleCopyShareLink();
      return;
    }
    if (result === "shared") toast.success("Shared");
  };

  const getAISize = () => {
    const w = Number(weight);
    const h = Number(height);
    const a = Number(age);
    if (!w || !h || !a) return toast.error("Please enter height, weight, and age");
    const size = w < 50 ? "XS" : w < 65 ? "S" : w < 80 ? "M" : w < 95 ? "L" : "XL";
    setAiSize(size);
    setSelectedSize(size);
    toast.success(`We recommend size ${size}`);
  };

  const toggleSavedItem = () => {
    const nowSaved = toggleSavedItemStore({
      id: productKey,
      title: productResolved.title,
      image: normalizeAssetPath(selectedColorBaseImage),
      price: displayPrice,
      category: productResolved.category,
    });
    setIsSaved(nowSaved);
    toast.success(nowSaved ? "Saved to your wishlist" : "Removed from your wishlist");
  };

  const resetStage = () => {
    if (userImg) URL.revokeObjectURL(userImg);
    setUserImg(null);
    setResultImage(null);
    setCompareMode(false);
  };

  useEffect(() => {
    let isCancelled = false;

    const loadGallery = async () => {
      if (productResolved.images?.length) {
        const normalized = productResolved.images.map((img) => {
          if (/^https?:\/\//i.test(img)) return img;
          if (selectedColor === "default") return normalizeAssetPath(img);
          const clean = img.replace(/^\/?assets\//, "");
          const dot = clean.lastIndexOf(".");
          const base = dot > -1 ? clean.slice(0, dot) : clean;
          const ext = dot > -1 ? clean.slice(dot) : ".png";
          return normalizeAssetPath(`${base}-${selectedColor}${ext}`);
        });
        const checks = await Promise.all(normalized.map((src) => imageExists(src)));
        const existing = normalized.filter((_, idx) => checks[idx]);
        if (!isCancelled) {
          setGalleryImages(
            existing.length ? existing : productResolved.images.map(normalizeAssetPath)
          );
          setActiveThumb(0);
        }
        return;
      }

      const defaultMain = normalizeAssetPath(productResolved.image);
      const main = normalizeAssetPath(selectedColorBaseImage);
      if (/^https?:\/\//i.test(main)) {
        if (!isCancelled) {
          setGalleryImages([main]);
          setActiveThumb(0);
        }
        return;
      }

      const cleanDefault = defaultMain.replace(/^\/assets\//, "");
      const dot = cleanDefault.lastIndexOf(".");
      const base = dot > -1 ? cleanDefault.slice(0, dot) : cleanDefault;
      const ext = dot > -1 ? cleanDefault.slice(dot) : "";

      // Auto-gallery naming convention in /assets:
      // default: dress.png, dress-1.png ...
      // black: dress-black.png + both index styles:
      //   dress-black-1.png and dress-1-black.png
      const baseCandidates = Array.from(new Set([base, base.toLowerCase()]));
      const candidates =
        selectedColor === "default"
          ? baseCandidates.flatMap((name) => [
              `/assets/${name}${ext}`,
              ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${i + 1}${ext}`),
            ])
          : baseCandidates.flatMap((name) => [
              `/assets/${name}-${selectedColor}${ext}`,
              ...Array.from(
                { length: 8 },
                (_, i) => `/assets/${name}-${selectedColor}-${i + 1}${ext}`
              ),
              ...Array.from(
                { length: 8 },
                (_, i) => `/assets/${name}-${i + 1}-${selectedColor}${ext}`
              ),
            ]);

      const checks = await Promise.all(candidates.map((src) => imageExists(src)));
      let existing = candidates.filter((_, idx) => checks[idx]);
      if (!existing.length && selectedColor !== "default") {
        const fallbackBases = Array.from(new Set([base, base.toLowerCase()]));
        const fallbackCandidates = fallbackBases.flatMap((name) => [
          `/assets/${name}${ext}`,
          ...Array.from({ length: 8 }, (_, i) => `/assets/${name}-${i + 1}${ext}`),
        ]);
        const fallbackChecks = await Promise.all(fallbackCandidates.map((src) => imageExists(src)));
        existing = fallbackCandidates.filter((_, idx) => fallbackChecks[idx]);
      }
      const uniqueExisting = Array.from(new Set(existing));

      if (!isCancelled) {
        setGalleryImages(uniqueExisting.length ? uniqueExisting : [main]);
        setActiveThumb(0);
      }
    };

    loadGallery();
    return () => {
      isCancelled = true;
    };
  }, [productResolved.image, productResolved.images, selectedColor, selectedColorBaseImage]);

  useEffect(() => {
    if (activeThumb >= previewGallery.length) setActiveThumb(0);
  }, [activeThumb, previewGallery.length]);

  useEffect(() => {
    setIsSaved(isItemSaved(productKey));
  }, [productKey]);

  const stageImage = resultImage || userImg;
  const canCompare = Boolean(resultImage && userImg);
  const shareDisabled = !stageImage;

  const shareActions = [
    { label: "WhatsApp", Icon: MessageCircle, onClick: openWhatsAppShare },
    { label: "Email", Icon: Mail, onClick: () => void openEmailShare() },
    { label: "Facebook", Icon: Facebook, onClick: handleFacebookShare },
    { label: "Copy link", Icon: Share2, onClick: () => void handleCopyShareLink() },
  ];

  return (
    <>
      <div className="border-b border-line bg-subtle">
        <Container className="flex items-center justify-between gap-3 py-3.5">
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<ArrowLeft size={16} />}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<Heart size={15} />}
              onClick={() => navigate("/saved-items")}
            >
              <span className="hidden sm:inline">Saved items</span>
            </Button>
            <IconButton
              label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
              variant="surface"
              size="sm"
              isActive={isSaved}
              onClick={toggleSavedItem}
              icon={<Heart size={15} fill={isSaved ? "currentColor" : "none"} />}
            />
          </div>
        </Container>
      </div>

      <Container className="py-8 pb-28 sm:py-10 lg:pb-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-8">
          {/* ── AI stage ─────────────────────────────────────────────── */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand"
                  aria-hidden
                >
                  <Wand2 size={16} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold">AI try-on preview</h2>
                  <p className="text-xs text-muted">
                    {isProcessing
                      ? "Rendering your look…"
                      : resultImage
                        ? "Result ready — download or share it"
                        : userImg
                          ? "Photo ready — generate your look"
                          : "Upload a full-body photo to begin"}
                  </p>
                </div>
              </div>

              {canCompare ? (
                <Button
                  variant={compareMode ? "primary" : "secondary"}
                  size="sm"
                  leadingIcon={<Columns2 size={15} />}
                  onClick={() => setCompareMode((prev) => !prev)}
                >
                  {compareMode ? "Show result" : "Compare"}
                </Button>
              ) : null}
            </div>

            <div className="p-5">
              {!userImg ? (
                <UploadBox
                  onFile={handleUpload}
                  title="Upload your photo"
                  description="Drag and drop a full-body photo, or browse your device"
                  className="min-h-[22rem]"
                  fill
                />
              ) : compareMode && resultImage ? (
                <BeforeAfter
                  beforeSrc={userImg}
                  afterSrc={resultImage}
                  aspect="aspect-[3/4] sm:aspect-[4/3]"
                />
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-line bg-muted">
                  <img
                    src={stageImage ?? ""}
                    alt={resultImage ? "AI generated try-on result" : "Your uploaded photo"}
                    className="mx-auto max-h-[34rem] w-full object-contain"
                    loading="eager"
                    decoding="async"
                  />

                  {resultImage ? (
                    <div className="absolute left-3 top-3">
                      <Badge tone="brand" size="sm" icon={<Wand2 size={11} />}>
                        AI generated
                      </Badge>
                    </div>
                  ) : null}

                  {isProcessing ? (
                    <div
                      className="absolute inset-0 flex items-center justify-center bg-inverse/45 backdrop-blur-[2px]"
                      role="status"
                      aria-live="polite"
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-1/3 animate-sweep-y bg-gradient-to-b from-transparent via-brand/50 to-transparent"
                        aria-hidden
                      />
                      <p className="relative flex items-center gap-2.5 rounded-full bg-white/95 px-4 py-2.5 text-sm font-medium shadow-lg">
                        <Wand2 size={15} className="animate-pulse-soft text-brand" aria-hidden />
                        Generating your look…
                      </p>
                    </div>
                  ) : null}
                </div>
              )}

              <Button
                variant="ai"
                size="lg"
                fullWidth
                className="mt-5"
                leadingIcon={<Wand2 size={17} />}
                isLoading={isProcessing}
                loadingText="Generating your look…"
                disabled={!userImg}
                onClick={startAI}
              >
                {resultImage ? "Regenerate look" : "Generate AI look"}
              </Button>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<RotateCcw size={15} />}
                  onClick={resetStage}
                  disabled={!userImg}
                >
                  Reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<Download size={15} />}
                  onClick={handleSave}
                  disabled={shareDisabled}
                >
                  Download
                </Button>
                {canUseNativeShare() ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Share2 size={15} />}
                    onClick={() => void handleNativeShare()}
                    disabled={shareDisabled}
                  >
                    Share
                  </Button>
                ) : null}
              </div>

              <div className="mt-5 border-t border-line pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                  Share this look
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {shareActions.map(({ label, Icon, onClick }) => (
                    <Button
                      key={label}
                      variant="outline"
                      size="sm"
                      leadingIcon={<Icon size={15} />}
                      onClick={onClick}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-line bg-subtle px-5 py-5">
              <h3 className="text-sm font-semibold">Photo guidelines</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {PHOTO_GUIDELINES.map((tip) => (
                  <li key={tip} className="flex gap-2 text-xs leading-relaxed text-secondary">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" aria-hidden />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          {/* ── Product panel ────────────────────────────────────────── */}
          <div className="space-y-6">
            <Card padding="none" className="overflow-hidden">
              <div className="relative aspect-[3/4] bg-muted">
                <img
                  src={previewGallery[activeThumb] ?? previewGallery[0]}
                  alt={productResolved.title}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </div>

              {previewGallery.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto border-t border-line p-3 lm-no-scrollbar">
                  {previewGallery.map((img, index) => (
                    <button
                      key={`${img}-${index}`}
                      type="button"
                      onClick={() => setActiveThumb(index)}
                      aria-label={`View image ${index + 1}`}
                      aria-current={activeThumb === index}
                      className={cn(
                        "h-16 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                        activeThumb === index ? "border-brand" : "border-transparent hover:border-line-strong"
                      )}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="p-5">
                {productResolved.category ? (
                  <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                    {productResolved.category}
                  </p>
                ) : null}
                <h1 className="lm-heading-2 mt-2">{productResolved.title}</h1>

                <div className="mt-3 flex items-center gap-2">
                  <span className="flex text-warning" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} className={i < 4 ? "fill-current" : ""} />
                    ))}
                  </span>
                  <span className="text-xs text-muted">4.8 · 128 reviews</span>
                </div>

                <p className="mt-4 text-xl font-semibold tabular-nums">{displayPrice}</p>
                <p className="lm-body-sm mt-3">
                  {productResolved.description?.trim() || DEFAULT_TRY_ON_DESCRIPTION}
                </p>

                <div className="mt-6">
                  <p className="lm-label mb-2.5">Colour</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Select a colour">
                    {COLOR_OPTIONS.map((color) => (
                      <Chip
                        key={color.key}
                        active={selectedColor === color.key}
                        onClick={() => {
                          setSelectedColor(color.key);
                          setResultImage(null);
                          setCompareMode(false);
                        }}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: color.swatch }}
                          aria-hidden
                        />
                        {color.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <p className="lm-label">Size</p>
                    <Button
                      variant="link"
                      size="sm"
                      leadingIcon={<Ruler size={14} />}
                      onClick={() => setIsSizeGuideOpen(true)}
                    >
                      Size guide
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Select a size">
                    {SIZES.map((size) => (
                      <Chip
                        key={size}
                        active={selectedSize === size}
                        onClick={() => setSelectedSize(size)}
                        className="min-w-[3rem]"
                      >
                        {size}
                      </Chip>
                    ))}
                  </div>
                  {aiSize ? (
                    <p className="mt-2.5 text-xs text-success">
                      AI recommends size <strong>{aiSize}</strong> for your measurements.
                    </p>
                  ) : null}
                </div>

                <Button
                  size="lg"
                  fullWidth
                  className="mt-7 hidden lg:inline-flex"
                  leadingIcon={<ShoppingBag size={17} />}
                  onClick={() => void handleAddToBag()}
                >
                  Add to bag
                </Button>

                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                  <li className="flex items-center gap-1.5 text-xs text-muted">
                    <RefreshCcw size={13} aria-hidden /> Easy returns
                  </li>
                  <li className="flex items-center gap-1.5 text-xs text-muted">
                    <ShieldCheck size={13} aria-hidden /> Secure payment
                  </li>
                </ul>
              </div>
            </Card>

            <Card variant="brand" padding="md">
              <div className="flex items-start gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white"
                  aria-hidden
                >
                  <Ruler size={16} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold">AI personal tailor</h2>
                  <p className="mt-1 text-xs text-secondary">
                    Get a size recommendation with 95% accuracy.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Field label="Height">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="number"
                      inputMode="numeric"
                      placeholder="cm"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Weight">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="number"
                      inputMode="numeric"
                      placeholder="kg"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                    />
                  )}
                </Field>
                <Field label="Age">
                  {({ id }) => (
                    <Input
                      id={id}
                      type="number"
                      inputMode="numeric"
                      placeholder="yrs"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                    />
                  )}
                </Field>
              </div>

              <Button variant="ai" fullWidth className="mt-4" onClick={getAISize}>
                Match my size
              </Button>
            </Card>
          </div>
        </div>
      </Container>

      {/* Mobile purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-[90] border-t border-line bg-canvas/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:hidden">
        {/* Right padding keeps the CTA clear of the floating stylist launcher. */}
        <div className="flex items-center gap-3 pr-16">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">
              {productResolved.title} · {selectedSize}
            </p>
            <p className="text-base font-semibold tabular-nums">{displayPrice}</p>
          </div>
          <Button
            leadingIcon={<ShoppingBag size={16} />}
            onClick={() => void handleAddToBag()}
            className="shrink-0"
          >
            Add to bag
          </Button>
        </div>
      </div>

      <Modal
        open={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        title="Size guide"
        description="Measurements are in centimetres."
        size="lg"
      >
        <img
          src="/assets/sizeguide.png"
          alt="FitSnap size chart"
          className="w-full rounded-xl border border-line"
          loading="lazy"
          decoding="async"
        />
      </Modal>
    </>
  );
};

export default QuickTryOn;
