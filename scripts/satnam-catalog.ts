/**
 * Satnam Sing Chana — real product catalog.
 *
 * Keeps ONLY the Satnam products listed below (all other products & categories are deleted).
 * Safe to run more than once (it upserts by slug).
 *
 *   npx tsx scripts/satnam-catalog.ts                  # products + categories
 *   npx tsx scripts/satnam-catalog.ts --reset-banners  # also reset homepage banners to the new defaults
 *
 * Uses DATABASE_URL from .env — run it once against the live database after deploying.
 */
import { db } from "../src/lib/db";

const IMG = "/products/satnam";

const CATEGORIES = [
  {
    slug: "roasted-peanuts",
    name: "Roasted Sing",
    description: "Traditionally roasted Khari Sing and Mori Sing — 250g & 500g packs.",
    color: "#e9d7c1",
    icon: "🥜",
    image: `${IMG}/khari-sing.webp`,
    order: 1,
  },
  {
    slug: "roasted-chana",
    name: "Roasted Chana",
    description: "Export-quality Khara Chana & Mora Chana, roasted the traditional way.",
    color: "#efd27a",
    icon: "🫘",
    image: `${IMG}/khara-chana.webp`,
    order: 2,
  },
  {
    slug: "masala-range",
    name: "Masala Range",
    description: "Chatpata Masala Chana & Masala Sing — bold spices, no added colour.",
    color: "#f3c2a6",
    icon: "🌶️",
    image: `${IMG}/masala-chana-family.webp`,
    order: 3,
  },
  {
    slug: "pack-of-10",
    name: "Pack of 10",
    description: "Your favourite ₹10 pouches in value Pack of 10 combos — ₹100 per pack.",
    color: "#ffe27a",
    icon: "📦",
    image: `${IMG}/masala-chana-10.webp`,
    order: 4,
  },
];

type Variant = { label: string; value: string; price: number; mrp?: number };

const BENEFITS = ["No Added Colour & Preservatives", "Traditionally Roasted", "Protein Rich"];
const STORAGE = "Store in a cool, dry hygienic place away from direct sunlight. Once opened, keep in an airtight container.";

const CHANA_NUTRITION = {
  "Energy": "392.2 Kcal",
  "Protein": "20.9 g",
  "Total Carbohydrate": "66.1 g",
  "Total Sugar": "3.9 g",
  "Added Sugar": "0.0 g",
  "Total Fat": "4.9 g",
  "Saturated Fat": "0.8 g",
  "Trans Fat": "0.0 g",
  "Cholesterol": "0.0 mg",
  "Sodium": "590.1 mg",
};

const PRODUCTS: {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  images: string[];
  price: number;
  salePrice: number | null;
  weight: string;
  variants: Variant[];
  tags: string[];
  ingredients: string;
  nutritionalInfo?: Record<string, string>;
  benefits: string[];
  isFeatured?: boolean;
  isBestseller?: boolean;
}[] = [
  {
    slug: "satnam-traditionally-roasted-khari-sing",
    name: "Satnam Traditionally Roasted Khari Sing",
    category: "roasted-peanuts",
    shortDescription: "Gujarat's classic salted roasted peanuts — rich in fibre, good fat & protein. 250g (₹50) & 500g (₹100).",
    description:
      "Satnam Traditionally Roasted Khari Sing is the classic Gujarati salted peanut, roasted the traditional way so every peanut stays crisp and evenly salted. Rich in fibre, contains good fat, fights free-radicals and is a good source of protein — with no artificial colours or flavours.",
    images: [`${IMG}/khari-sing.webp`],
    price: 50,
    salePrice: null,
    weight: "250g",
    variants: [
      { label: "250g", value: "250g", price: 50 },
      { label: "500g", value: "500g", price: 100 },
    ],
    tags: ["khari sing", "peanuts", "salted", "traditionally roasted", "high protein", "250g", "500g"],
    ingredients: "Peanuts, Salt",
    benefits: ["Rich In Fibre", "Good Source Of Protein", "No Artificial Colours & Flavours", "Traditionally Roasted"],
    isFeatured: true,
    isBestseller: true,
  },
  {
    slug: "satnam-mori-sing",
    name: "Satnam Mori Sing (Plain Roasted Peanuts)",
    category: "roasted-peanuts",
    shortDescription: "Plain roasted peanuts with no salt or masala — pure, simple crunch. 250g (₹50) & 500g (₹100).",
    description:
      "Satnam Mori Sing is plain roasted peanuts — no salt, no masala, just the natural taste of well-roasted sing. Ideal for fasting days, cooking, or anyone who prefers pure unsalted peanuts with no added colour or preservatives.",
    images: [`${IMG}/mori-sing.webp`],
    price: 50,
    salePrice: null,
    weight: "250g",
    variants: [
      { label: "250g", value: "250g", price: 50 },
      { label: "500g", value: "500g", price: 100 },
    ],
    tags: ["mori sing", "plain peanuts", "unsalted", "roasted peanuts", "250g", "500g"],
    ingredients: "Peanuts",
    benefits: BENEFITS,
    isFeatured: true,
  },
  {
    slug: "satnam-roasted-khara-chana",
    name: "Satnam Roasted Khara Chana",
    category: "roasted-chana",
    shortDescription: "Export-quality roasted chana with salt & turmeric (haldi). 250g (₹45) & 400g (₹75).",
    description:
      "Satnam Roasted Khara Chana is whole chana roasted the traditional way and lightly seasoned with salt and turmeric. Crunchy, wholesome and export quality, with no added colour or preservatives. A protein-rich snack the whole family can enjoy.",
    images: [`${IMG}/khara-chana.webp`, `${IMG}/khara-chana-back.webp`],
    price: 45,
    salePrice: null,
    weight: "250g",
    variants: [
      { label: "250g", value: "250g", price: 45 },
      { label: "400g", value: "400g", price: 75 },
    ],
    tags: ["khara chana", "roasted chana", "haldi", "export quality", "protein", "250g", "400g"],
    ingredients: "Grams, Salt, Turmeric",
    nutritionalInfo: CHANA_NUTRITION,
    benefits: [...BENEFITS, "Export Quality"],
    isFeatured: true,
    isBestseller: true,
  },
  {
    slug: "satnam-mora-chana",
    name: "Satnam Mora Chana (Plain Roasted Chana)",
    category: "roasted-chana",
    shortDescription: "Plain roasted chana with no salt or masala — wholesome and protein rich. 250g (₹45) & 400g (₹75).",
    description:
      "Satnam Mora Chana is plain roasted chana — no salt, no masala, just crunchy roasted chana the way it has always been made. A light, protein-rich snack with no added colour or preservatives.",
    images: [`${IMG}/mora-chana.webp`],
    price: 45,
    salePrice: null,
    weight: "250g",
    variants: [
      { label: "250g", value: "250g", price: 45 },
      { label: "400g", value: "400g", price: 75 },
    ],
    tags: ["mora chana", "plain chana", "unsalted", "roasted chana", "250g", "400g"],
    ingredients: "Roasted Chana",
    nutritionalInfo: CHANA_NUTRITION,
    benefits: BENEFITS,
    isFeatured: true,
  },
  {
    slug: "satnam-chatpata-masala-chana",
    name: "Satnam Chatpata Masala Chana",
    category: "masala-range",
    shortDescription: "Export-quality roasted chana in a bold chatpata masala coating. 400g pack — ₹90.",
    description:
      "Satnam Chatpata Masala Chana is roasted chana coated in a bold, tangy masala with red chilli and mango powder. Export quality, traditionally roasted and free from added colour and preservatives. High in protein and full of crunch.",
    images: [`${IMG}/masala-chana-family.webp`, `${IMG}/masala-chana-back.webp`],
    price: 90,
    salePrice: null,
    weight: "400g",
    variants: [],
    tags: ["masala chana", "chatpata", "spicy", "roasted chana", "export quality", "400g"],
    ingredients: "Roasted Grams, Refined Edible Oil (Palm Oil), Refined Salt, Turmeric, Red Chili Powder, Mango Powder, Chatpata Masala",
    nutritionalInfo: CHANA_NUTRITION,
    benefits: [...BENEFITS, "Export Quality"],
    isFeatured: true,
    isBestseller: true,
  },
  {
    slug: "satnam-masala-sing",
    name: "Satnam Masala Sing",
    category: "masala-range",
    shortDescription: "Crunchy roasted peanuts tossed in chatpata red chilli masala. 200g pack — ₹50.",
    description:
      "Satnam Masala Sing is crunchy roasted peanuts coated in a spicy, tangy masala of red chilli and Indian spices. Traditionally roasted with no added colour or preservatives — the perfect chatpata snack.",
    images: [`${IMG}/masala-sing.webp`],
    price: 50,
    salePrice: null,
    weight: "200g",
    variants: [],
    tags: ["masala sing", "masala peanuts", "spicy", "chatpata", "200g"],
    ingredients: "Peanuts, Red Chilli, Spices, Salt",
    benefits: BENEFITS,
    isFeatured: true,
    isBestseller: true,
  },
  {
    slug: "satnam-roasted-khari-sing-pack-of-10",
    name: "Satnam Roasted Khari Sing, Pack of 10",
    category: "pack-of-10",
    shortDescription: "10 × 30g handy pouches of Roasted Khari Sing in one value pack — ₹100.",
    description:
      "The same Satnam Roasted Khari Sing — salted, roasted in shell and extra crunchy — packed as a convenient Pack of 10 pouches (10 × 30g = 300g total). Perfect for sharing, office drawers, travel or school tiffins.",
    images: [`${IMG}/khari-sing-10.webp`],
    price: 100,
    salePrice: null,
    weight: "10 × 30g",
    variants: [],
    tags: ["khari sing", "pack of 10", "combo", "peanuts", "30g"],
    ingredients: "Peanuts (in shell), Salt",
    benefits: ["High Protein", ...BENEFITS.slice(0, 2)],
    isFeatured: true,
  },
  {
    slug: "satnam-chatpata-masala-chana-pack-of-10",
    name: "Satnam Chatpata Masala Chana, Pack of 10",
    category: "pack-of-10",
    shortDescription: "10 × 30g handy pouches of Chatpata Masala Chana in one value pack — ₹100.",
    description:
      "Satnam Chatpata Masala Chana — roasted chana in a bold, tangy masala with 6g protein per pouch — packed as a convenient Pack of 10 pouches (10 × 30g = 300g total). No added colour or preservatives.",
    images: [`${IMG}/masala-chana-10.webp`],
    price: 100,
    salePrice: null,
    weight: "10 × 30g",
    variants: [],
    tags: ["masala chana", "pack of 10", "combo", "chatpata", "30g"],
    ingredients: "Roasted Grams, Refined Edible Oil (Palm Oil), Refined Salt, Turmeric, Red Chili Powder, Mango Powder, Chatpata Masala",
    nutritionalInfo: CHANA_NUTRITION,
    benefits: BENEFITS,
    isFeatured: true,
  },
  {
    slug: "satnam-masala-sing-pack-of-10",
    name: "Satnam Masala Sing, Pack of 10",
    category: "pack-of-10",
    shortDescription: "10 × 25g handy pouches of spicy Masala Sing in one value pack — ₹100.",
    description:
      "Satnam Masala Sing — crunchy roasted peanuts tossed in a spicy, tangy red chilli masala with 6g protein per pouch — packed as a convenient Pack of 10 pouches (10 × 25g = 250g total). No added colour or preservatives.",
    images: [`${IMG}/masala-sing-10.webp`],
    price: 100,
    salePrice: null,
    weight: "10 × 25g",
    variants: [],
    tags: ["masala sing", "pack of 10", "combo", "spicy", "peanuts", "25g"],
    ingredients: "Peanuts, Red Chilli, Spices, Salt",
    benefits: BENEFITS,
    isFeatured: true,
  },
];

async function main() {
  console.log("🥜 Setting up Satnam catalog…");

  const catIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, color: c.color, icon: c.icon, image: c.image, order: c.order },
      create: c,
    });
    catIds[c.slug] = row.id;
    console.log(`  ✓ category ${c.name}`);
  }

  for (const p of PRODUCTS) {
    const data = {
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      categoryId: catIds[p.category],
      images: JSON.stringify(p.images),
      price: p.price,
      salePrice: p.salePrice,
      variants: JSON.stringify(p.variants),
      weight: p.weight,
      inStock: true,
      stockQuantity: 200,
      isFeatured: p.isFeatured ?? false,
      isBestseller: p.isBestseller ?? false,
      isDealOfDay: false,
      isNew: true,
      tags: p.tags.join(","),
      ingredients: p.ingredients,
      nutritionalInfo: p.nutritionalInfo ? JSON.stringify(p.nutritionalInfo) : null,
      benefits: JSON.stringify(p.benefits),
      storageInfo: STORAGE,
    };
    await db.product.upsert({
      where: { slug: p.slug },
      update: data,
      create: { ...data, slug: p.slug, rating: 0, reviewCount: 0, soldCount: 0 },
    });
    console.log(`  ✓ product ${p.name}`);
  }

  // Keep ONLY the products listed above — everything else is removed.
  const keepSlugs = PRODUCTS.map((p) => p.slug);
  const removed = await db.product.deleteMany({ where: { slug: { notIn: keepSlugs } } });
  console.log(`  ✓ removed ${removed.count} other products`);

  const keepCats = CATEGORIES.map((c) => c.slug);
  const removedCats = await db.category.deleteMany({ where: { slug: { notIn: keepCats } } });
  console.log(`  ✓ removed ${removedCats.count} other categories`);

  if (process.argv.includes("--reset-banners")) {
    await db.setting.deleteMany({ where: { key: "storefront_banners" } });
    console.log("  ✓ homepage banners reset to the new Satnam defaults");
  }

  console.log("✅ Done.");
}

main()
  .catch((e) => {
    console.error("❌ Failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
