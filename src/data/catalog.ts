import type { ProductCardProduct } from "../components/ui/ProductCard";

export interface CatalogProduct extends ProductCardProduct {
  id: number | string;
  title: string;
  price: string;
  image: string;
  category: string;
  images?: string[];
  description?: string;
  stock?: number | boolean;
  is_active?: boolean;
}

/** 6 curated home pieces; Search merges these with the shop set (18 total). */
export const HOME_COLLECTION_PRODUCTS: CatalogProduct[] = [
  {
    id: 1,
    title: "Ethereal Elegance",
    price: "329",
    image: "Elegance.png",
    category: "PARTY WEAR",
    description:
      "Floor-sweeping evening piece with sculptural drape - made for candlelit rooms, cameras, and quiet luxury.",
  },
  {
    id: 2,
    title: "Summer Zest Embroidered Kurti",
    price: "249",
    image: "kurti2.png",
    category: "CASUAL WEAR",
    description:
      "Sun-washed kurti with playful embroidery - breathable color for markets, lunches, and long summer days.",
  },
  {
    id: 3,
    title: "PJ Set",
    price: "199",
    image: "pj.png",
    category: "CASUAL WEAR",
    images: ["pj.png", "pj-1.png"],
    description:
      "Coordinated PJ set in soft fabric with tailored piping - rest-day polish that still feels like a retreat.",
  },
  {
    id: 4,
    title: "Midnight Elegance",
    price: "450",
    image: "chiffon.png",
    category: "TRADITIONAL WEAR",
    images: ["chiffon.png", "chiffon-1.png", "chiffon-2.png"],
    description:
      "Sheer-tiered chiffon in deep tones - movement and mist for formal teas and moonlit occasions.",
  },
  {
    id: 5,
    title: "Urban Elegance Skirt Set",
    price: "180",
    image: "skirt.png",
    category: "FORMAL WEAR",
    description:
      "Modern skirt co-ord with sharp proportion - from gallery openings to rooftop dinners without a wardrobe change.",
  },
  {
    id: 6,
    title: "Chiffon Long Frock",
    price: "299",
    image: "lalic.png",
    category: "PARTY WEAR",
    images: ["lalic.png", "lalic-1.png"],
    description:
      "Light chiffon long frock with refined detailing - fluid length for evenings and celebrations.",
  },
];

/** 12 shop-only items  -  keep in sync with Search (Shop + Home = 18). */
export const SHOP_PAGE_PRODUCTS: CatalogProduct[] = [
  // TRADITIONAL WEAR
  {
    id: 10,
    title: "Royal Pink Frok",
    price: "350",
    image: "pinkfrok.png",
    category: "TRADITIONAL WEAR",
    description:
      "Tiered frok in vivid pink with ornate accents - statement traditional wear for weddings and festive calendars.",
  },
  {
    id: 11,
    title: "Embellished Maksi",
    price: "180",
    image: "Premium.png",
    category: "TRADITIONAL WEAR",
    description:
      "Embellished maksi with controlled shine and a structured bodice - grandeur that still lets you move comfortably.",
  },
  {
    id: 12,
    title: "Classic Lehnga",
    price: "550",
    image: "lehnga.png",
    category: "TRADITIONAL WEAR",
    description:
      "Layered lehnga with rich volume and a timeless silhouette - the reception look you will wear on repeat.",
  },
  // FORMAL WEAR
  {
    id: 13,
    title: "Midnight Tuxedo",
    price: "499",
    image: "greylong.png",
    category: "FORMAL WEAR",
    description:
      "Tailored midnight tux with satin lapels - sharp lines for galas, dinners, and black-tie evenings.",
  },
  {
    id: 14,
    title: "White Blazer",
    price: "145",
    image: "white.png",
    category: "FORMAL WEAR",
    description:
      "Crisp white blazer with a relaxed structure - pairs with denim or tailored trousers for elevated daytime dressing.",
  },
  {
    id: 15,
    title: "Charcoal Wool Blazer",
    price: "275",
    image: "blue.png",
    category: "FORMAL WEAR",
    description:
      "Deep charcoal wool blazer - warm enough for commutes, polished enough for after-work plans.",
  },
  // CASUAL WEAR
  {
    id: 16,
    title: "Linen Day Dress",
    price: "120",
    image: "kurti1.png",
    category: "CASUAL WEAR",
    description:
      "Light linen dress with an airy line - effortless for warm days, markets, and weekend travel.",
  },
  {
    id: 17,
    title: "Minimalist Tunic",
    price: "95",
    image: "kurti4.png",
    category: "CASUAL WEAR",
    description: "Minimal tunic with quiet detailing - the easy piece that still feels considered.",
  },
  {
    id: 18,
    title: "Knitted Cardigan",
    price: "110",
    image: "kurti3.png",
    category: "CASUAL WEAR",
    description: "Cozy knit with clean edges - layer over dresses or tees when the evening cools.",
  },
  // PARTY WEAR
  {
    id: 19,
    title: "Sequined Bodycon Dress",
    price: "299",
    image: "blackbodycon.png",
    category: "PARTY WEAR",
    description:
      "Sequined bodycon that catches every light - built for celebrations that run past midnight.",
  },
  {
    id: 20,
    title: "Emerald Velvet Wrap",
    price: "380",
    image: "redvelvet.png",
    category: "PARTY WEAR",
    description:
      "Jewel-toned velvet wrap with a plush drape - winter parties and formal tables alike.",
  },
  {
    id: 21,
    title: "Ivory Satin Blouse",
    price: "420",
    image: "Silk.png",
    category: "PARTY WEAR",
    description:
      "Ivory satin blouse with liquid movement - elevates skirts, trousers, or layered under tailoring.",
  },
];
