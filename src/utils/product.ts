const FALLBACK_IMAGE = "/assets/tshirt.png";

/** Resolves a catalogue image reference to a servable URL under `/assets`. */
export function assetSrc(image: string): string {
  const raw = String(image ?? "").trim();
  if (!raw) return FALLBACK_IMAGE;
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  if (raw.startsWith("/assets/")) return raw;
  return `/assets/${raw.replace(/^\/+/, "").replace(/^assets\//, "")}`;
}

export { FALLBACK_IMAGE };

/** One currency format for the whole product surface. */
export function formatPrice(price: string | number): string {
  const numeric = Number(String(price).replace(/[^\d.]/g, ""));
  if (Number.isFinite(numeric) && numeric > 0) {
    return `$${numeric.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  }
  const raw = String(price).trim();
  return raw.startsWith("$") ? raw : `$${raw}`;
}

export function tryOnHref(id: number | string): string {
  return `/quick-try-on?productId=${encodeURIComponent(String(id))}`;
}
