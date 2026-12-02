// Storefront (homepage) content managed from Admin → Banners & Offers / Homepage.
// Stored as JSON in the existing `Setting` table, so no DB migration is needed.

export type BannerPlacement = "hero" | "promo" | "wide" | "popup";

export interface Banner {
  id: string;
  placement: BannerPlacement;
  /** "designed" = we compose text + product image on a coloured background.
   *  "image"    = a ready-made creative (from Canva/Photoshop) is shown as-is. */
  mode: "designed" | "image";
  eyebrow?: string; // small line above the title e.g. "LIMITED OFFER"
  title: string;
  highlight?: string; // part of the title shown in accent colour
  subtitle?: string;
  ctaLabel?: string;
  ctaLink?: string; // e.g. /category/roasted-peanuts or /product/slug
  couponCode?: string; // shown as a copyable chip
  image?: string; // product / side image (designed mode)
  imageStyle?: "frame" | "cutout"; // frame = photo in a white frame, cutout = transparent pack shot floating
  desktopImage?: string; // full creative (image mode) — recommended 1600x600 for hero
  mobileImage?: string; // optional creative for phones — 800x800
  bgColor?: string; // hex
  accentColor?: string; // hex
  textTheme?: "dark" | "light";
  isActive: boolean;
  startsAt?: string | null; // ISO
  endsAt?: string | null; // ISO
  order: number;
}

export type HomeSectionId =
  | "hero"
  | "trustStrip"
  | "categories"
  | "tenPacks"
  | "promo"
  | "deals"
  | "popular"
  | "wide"
  | "bestsellers"
  | "whyUs"
  | "testimonials"
  | "newsletter";

export interface HomeConfig {
  logoUrl?: string;
  announcements: string[]; // rotating top-bar offers
  heroAutoplaySeconds: number;
  categoriesTitle: string;
  tenPacksTitle: string;
  tenPacksCategory: string; // category slug whose products show in the ₹10 section
  dealsTitle: string;
  /** "midnight" = countdown resets every night (IST). "fixed" = counts down to dealsEndsAt. "off" = no timer */
  dealsTimer: "midnight" | "fixed" | "off";
  dealsEndsAt?: string | null;
  popularTitle: string;
  popularTabs: string[]; // category slugs; empty = all categories
  bestsellersTitle: string;
  popupEnabled: boolean;
  popupDelaySeconds: number;
  sections: { id: HomeSectionId; enabled: boolean }[];
}

export interface StorefrontData {
  banners: Banner[];
  config: HomeConfig;
}

export const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Hero banner slider",
  trustStrip: "Trust strip (No added colour • Traditionally roasted …)",
  categories: "Shop by category tiles",
  tenPacks: "Pack of 10 Combos section",
  promo: "Promo banners (2 side-by-side)",
  deals: "Deals of the Day + countdown",
  popular: "Popular products with tabs",
  wide: "Full-width offer banner",
  bestsellers: "Bestsellers",
  whyUs: "Why choose us",
  testimonials: "Customer reviews",
  newsletter: "Newsletter / offer signup",
};

export const DEFAULT_HOME_CONFIG: HomeConfig = {
  logoUrl: "/brand/satnam-logo.png",
  announcements: [
    "🚚 Delivery: Gujarat ₹20/kg • Mumbai ₹30/kg • Rest of India ₹50/kg",
    "🥜 Traditionally roasted — Quality is our recipe, since 1992",
    "📦 ₹10 pouches available in Pack of 10 value combos — ₹100",
  ],
  heroAutoplaySeconds: 5,
  categoriesTitle: "Shop by Category",
  tenPacksTitle: "Pack of 10 Value Combos",
  tenPacksCategory: "pack-of-10",
  dealsTitle: "Featured Products",
  dealsTimer: "midnight",
  dealsEndsAt: null,
  popularTitle: "Popular Products",
  popularTabs: [],
  bestsellersTitle: "Bestsellers",
  popupEnabled: false,
  popupDelaySeconds: 6,
  sections: [
    { id: "hero", enabled: true },
    { id: "trustStrip", enabled: true },
    { id: "categories", enabled: true },
    { id: "tenPacks", enabled: true },
    { id: "promo", enabled: true },
    { id: "deals", enabled: false },
    { id: "popular", enabled: true },
    { id: "wide", enabled: false },
    { id: "bestsellers", enabled: true },
    { id: "whyUs", enabled: true },
    { id: "testimonials", enabled: true },
    { id: "newsletter", enabled: true },
  ],
};

const P = "/products/satnam";

export const DEFAULT_BANNERS: Banner[] = [
  {
    id: "hero-1",
    placement: "hero",
    mode: "designed",
    eyebrow: "Since 1992",
    title: "Gujarat's Famous Roasted Khari Sing",
    highlight: "Khari Sing",
    subtitle: "Roasted in the shell, perfectly salted and extra crunchy. Quality is our recipe!",
    ctaLabel: "Shop Now",
    ctaLink: "/product/satnam-traditionally-roasted-khari-sing",
    image: `${P}/khari-sing.webp`,
    imageStyle: "cutout",
    bgColor: "#e9d7c1",
    accentColor: "#2f6b3a",
    textTheme: "dark",
    isActive: true,
    order: 1,
  },
  {
    id: "hero-2",
    placement: "hero",
    mode: "designed",
    eyebrow: "Chatpata Range",
    title: "Masala Sing & Masala Chana",
    highlight: "Masala",
    subtitle: "Bold red-chilli masala, traditionally roasted. No added colour, no preservatives.",
    ctaLabel: "Shop Masala Range",
    ctaLink: "/category/masala-range",
    image: `${P}/masala-sing.webp`,
    imageStyle: "cutout",
    bgColor: "#f3c2a6",
    accentColor: "#5a2d3c",
    textTheme: "dark",
    isActive: true,
    order: 2,
  },
  {
    id: "hero-3",
    placement: "hero",
    mode: "designed",
    eyebrow: "Export Quality",
    title: "Satnam Roasted Khara Chana",
    highlight: "Khara Chana",
    subtitle: "Roasted the traditional way with salt & turmeric — 250g (₹45) & 400g (₹75).",
    ctaLabel: "Shop Khara Chana",
    ctaLink: "/product/satnam-roasted-khara-chana",
    image: `${P}/khara-chana.webp`,
    imageStyle: "cutout",
    bgColor: "#efd27a",
    accentColor: "#2f6b3a",
    textTheme: "dark",
    isActive: true,
    order: 3,
  },
  {
    id: "hero-4",
    placement: "hero",
    mode: "designed",
    eyebrow: "Value Combos",
    title: "Pack of 10 Pouches, Sirf ₹100",
    highlight: "₹100",
    subtitle: "Khari Sing, Masala Sing & Masala Chana in convenient Pack of 10 combos.",
    ctaLabel: "Shop Pack of 10",
    ctaLink: "/category/pack-of-10",
    image: `${P}/masala-chana-10.webp`,
    imageStyle: "cutout",
    bgColor: "#ffe27a",
    accentColor: "#1f3554",
    textTheme: "dark",
    isActive: true,
    order: 4,
  },
  {
    id: "promo-1",
    placement: "promo",
    mode: "designed",
    title: "Chatpata Masala Chana",
    highlight: "Masala Chana",
    subtitle: "Spicy, tangy, export quality — 400g at ₹90",
    ctaLabel: "Shop Now",
    ctaLink: "/product/satnam-chatpata-masala-chana",
    image: `${P}/masala-chana-family.webp`,
    imageStyle: "cutout",
    bgColor: "#1f3554",
    accentColor: "#f5c542",
    textTheme: "light",
    isActive: true,
    order: 1,
  },
  {
    id: "promo-2",
    placement: "promo",
    mode: "designed",
    title: "Roasted Khari Sing",
    highlight: "Khari Sing",
    subtitle: "High protein, extra crunchy — 250g (₹50) & 500g (₹100)",
    ctaLabel: "Shop Now",
    ctaLink: "/product/satnam-traditionally-roasted-khari-sing",
    image: `${P}/khari-sing.webp`,
    imageStyle: "cutout",
    bgColor: "#c5d9a0",
    accentColor: "#2f6b3a",
    textTheme: "dark",
    isActive: true,
    order: 2,
  },
  {
    id: "wide-1",
    placement: "wide",
    mode: "designed",
    eyebrow: "Special Offer",
    title: "Flat ₹50 OFF on orders above ₹499",
    highlight: "₹50 OFF",
    subtitle: "Stock up on Khari Sing, Khara Chana, Masala Sing & Masala Chana. Limited period only.",
    ctaLabel: "Grab the Deal",
    ctaLink: "/products",
    couponCode: "FLAT50",
    image: `${P}/masala-chana-family.webp`,
    imageStyle: "cutout",
    bgColor: "#2f6b3a",
    accentColor: "#f5c542",
    textTheme: "light",
    isActive: true,
    order: 1,
  },
  {
    id: "popup-1",
    placement: "popup",
    mode: "designed",
    eyebrow: "Welcome Gift",
    title: "Get 10% OFF your first order",
    highlight: "10% OFF",
    subtitle: "Use the code below at checkout. Valid on all Satnam sing & chana.",
    ctaLabel: "Start Shopping",
    ctaLink: "/products",
    couponCode: "WELCOME10",
    image: `${P}/khari-sing.webp`,
    imageStyle: "cutout",
    bgColor: "#fff6df",
    accentColor: "#2f6b3a",
    textTheme: "dark",
    isActive: true,
    order: 1,
  },
];

export function isBannerLive(b: Banner, now = new Date()): boolean {
  if (!b.isActive) return false;
  if (b.startsAt && new Date(b.startsAt) > now) return false;
  if (b.endsAt && new Date(b.endsAt) < now) return false;
  return true;
}
