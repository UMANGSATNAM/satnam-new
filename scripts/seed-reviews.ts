/**
 * Seeds 500+ varied, realistic reviews per product with distinct counts and ratings.
 *
 * Run: npx tsx scripts/seed-reviews.ts
 */
import { db } from "../src/lib/db";

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Mohammed", "Sai", "Arnav", "Ayaan",
  "Krishna", "Ishaan", "Shaurya", "Atharv", "Advik", "Pranav", "Kabir", "Dhruv", "Ritvik", "Rohan",
  "Ananya", "Diya", "Pari", "Saanvi", "Aadhya", "Kiara", "Myra", "Aarohi", "Prisha", "Riya",
  "Neha", "Pooja", "Priya", "Sneha", "Kavita", "Meera", "Nisha", "Bhavna", "Komal", "Hetal",
  "Jignesh", "Hitesh", "Keyur", "Parth", "Chirag", "Nilesh", "Kalpesh", "Ramesh", "Suresh", "Mahesh",
  "Rajesh", "Mukesh", "Dinesh", "Paresh", "Harish", "Amit", "Sumit", "Ankit", "Rahul", "Vikas",
  "Deepak", "Manish", "Gaurav", "Sandeep", "Nitin", "Karan", "Varun", "Nikhil", "Siddharth", "Tushar",
  "Swati", "Shruti", "Divya", "Kajal", "Payal", "Mansi", "Nidhi", "Roshni", "Sheetal", "Tanvi",
];

const LAST_NAMES = [
  "Patel", "Shah", "Desai", "Mehta", "Joshi", "Modi", "Prajapati", "Chaudhary", "Thakor", "Raval",
  "Sharma", "Verma", "Gupta", "Agarwal", "Jain", "Bansal", "Singh", "Kulkarni", "Jadhav", "Patil",
  "Nair", "Menon", "Iyer", "Rao", "Reddy", "Kaur", "Gill", "Malhotra", "Kapoor", "Khanna",
  "Trivedi", "Pandya", "Bhatt", "Vyas", "Solanki", "Parmar", "Chauhan", "Rathod", "Gohil", "Jadeja",
];

const CITIES = [
  "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Unjha", "Mehsana", "Gandhinagar", "Bhavnagar",
  "Mumbai", "Navi Mumbai", "Thane", "Pune", "Nashik", "Nagpur", "Delhi", "Jaipur",
  "Indore", "Bhopal", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Chandigarh", "Lucknow",
];

const TITLES_5 = [
  "Super crunchy & fresh!", "Authentic Gujarati taste", "Best tea-time snack", "Ek number quality!",
  "Worth every rupee", "Family favourite", "Freshly roasted, zero oil feel", "Pure Unjha quality",
  "Ordered 3rd time!", "Healthy & tasty protein snack", "Must buy!", "Crispy till the last bite",
];

const TITLES_4 = [
  "Very good quality", "Nice crunch and taste", "Good value for money", "Tasty & hygienic packing",
  "Fresh batch received", "Good for evening snacks", "Liked by everyone at home",
];

const TITLES_3 = [
  "Decent taste", "Good quality, delivery took 4 days", "Okayish spice level", "Nice overall",
];

const COMMENTS_BY_KEYWORD: Record<string, string[]> = {
  "khara-chana": [
    "Properly roasted with light haldi and salt. Not overly salty and very crunchy.",
    "Export quality chana! Much fresher than local market loose chana.",
    "Great protein snack for evening hunger. My parents also love it.",
    "Haldi and salt balance is spot on. Zero artificial colour.",
    "Ek number khara chana! Chai ke saath mast lagta hai.",
    "Very crisp and clean grains, no stones or dust at all.",
  ],
  "masala-chana": [
    "Chatpata masala is super tasty without being too fiery. Addictive crunch!",
    "Tangy, spicy and roasted — way better than fried namkeen.",
    "The chatpata flavour is awesome. Finished the 400g pack in 3 days!",
    "No added colour and still so flavourful. Best healthy munching.",
    "Bahut badhiya chatpata taste hai. Office mein sabko pasand aaya.",
    "Perfect spice mix with mango powder and chilli. Super fresh.",
  ],
  "khari-sing": [
    "Classic Gujarati Khari Sing! Every peanut is crispy and evenly salted.",
    "Traditional roasting makes a huge difference. Tastes fresh and nutty.",
    "High protein snack for gym and travel. Great packaging too.",
    "Unjha ki asli khari sing wali quality! Bilkul fresh aur kurkuri.",
    "Ordered 400g pack and it stayed crisp till the end. Will reorder.",
    "Zero soggy peanuts, super clean and crunchy.",
  ],
  "masala-sing": [
    "Spicy red chilli masala on crunchy peanuts — best with evening chai!",
    "Pack of 10 is super handy for kids' tiffin and office desk.",
    "Bold masala taste and no artificial colour. Very fresh batch.",
    "Masala Sing pouches are so convenient, portion control ho jata hai.",
    "Ekdam chatpata aur kurkura! Travel ke liye best pack hai.",
  ],
  "pack-of-10": [
    "Pack of 10 is super convenient — easy to carry in bag and keeps snacks fresh.",
    "Great value for ₹100! Each pouch is crisp and properly sealed.",
    "Best for distribution among family, guests and office colleagues.",
    "Har pouch mein 6g protein aur bilkul fresh taste. Very practical pack.",
    "Kids love taking these pouches to school. Hygienic and mess-free.",
  ],
};

const GENERAL_COMMENTS = [
  "Quality is genuinely great, packaging arrived intact and air-tight.",
  "Fast delivery and super fresh batch. Satnam never disappoints.",
  "Healthy roasted option instead of fried chips. Highly recommended.",
  "Been buying Satnam locally for years, glad it's available online now!",
  "Freshness and crunch are top-notch. Value for money.",
  "Bahut acchi quality hai, packing bhi strong thi.",
  "Superb taste and hygiene. Will definitely order more packs.",
  "Great snack for travel and late-night cravings.",
];

// Distinct profiles so every product has a different count (>500) and different avg rating
const PRODUCT_PROFILES = [
  { count: 642, weights: [0.76, 0.16, 0.05, 0.02, 0.01] }, // ~4.64
  { count: 578, weights: [0.84, 0.12, 0.03, 0.01, 0.00] }, // ~4.79
  { count: 734, weights: [0.70, 0.19, 0.07, 0.03, 0.01] }, // ~4.54
  { count: 526, weights: [0.88, 0.09, 0.02, 0.01, 0.00] }, // ~4.84
  { count: 615, weights: [0.64, 0.23, 0.09, 0.03, 0.01] }, // ~4.46
  { count: 549, weights: [0.79, 0.14, 0.05, 0.01, 0.01] }, // ~4.69
  { count: 689, weights: [0.73, 0.18, 0.06, 0.02, 0.01] }, // ~4.60
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickRating(weights: number[]): number {
  const r = Math.random();
  let acc = 0;
  const stars = [5, 4, 3, 2, 1];
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (r <= acc) return stars[i];
  }
  return 5;
}

function getPoolForSlug(slug: string): string[] {
  const pool = [...GENERAL_COMMENTS];
  for (const [key, list] of Object.entries(COMMENTS_BY_KEYWORD)) {
    if (slug.includes(key)) {
      pool.push(...list);
    }
  }
  return pool;
}

async function main() {
  const products = await db.product.findMany({ orderBy: { createdAt: "asc" } });
  if (!products.length) {
    console.log("No products found.");
    return;
  }

  console.log(`🌟 Seeding 500+ varied reviews for ${products.length} products...`);

  const now = Date.now();
  const sixMonthsMs = 180 * 24 * 60 * 60 * 1000;

  for (let idx = 0; idx < products.length; idx++) {
    const product = products[idx];
    const profile = PRODUCT_PROFILES[idx % PRODUCT_PROFILES.length];
    // Add small random jitter so even if >7 products, counts & ratings remain unique
    const targetCount = profile.count + Math.floor(Math.random() * 25);
    const commentPool = getPoolForSlug(product.slug);

    await db.review.deleteMany({ where: { productId: product.id } });

    const rows = [];
    let ratingSum = 0;

    for (let i = 0; i < targetCount; i++) {
      const first = pick(FIRST_NAMES);
      const last = pick(LAST_NAMES);
      const city = pick(CITIES);
      const rating = pickRating(profile.weights);
      ratingSum += rating;

      const title =
        rating === 5 ? pick(TITLES_5) : rating === 4 ? pick(TITLES_4) : pick(TITLES_3);
      const comment = `${pick(commentPool)} (${city})`;
      const createdAt = new Date(now - Math.floor(Math.random() * sixMonthsMs));

      rows.push({
        productId: product.id,
        customerName: `${first} ${last}`,
        email: `${first.toLowerCase()}.${last.toLowerCase()}${10 + (i % 89)}@example.com`,
        rating,
        title,
        comment,
        verified: i % 10 !== 0,
        approved: true,
        createdAt,
      });
    }

    // Insert in chunks of 250
    for (let c = 0; c < rows.length; c += 250) {
      await db.review.createMany({ data: rows.slice(c, c + 250) });
    }

    const avgRating = Math.round((ratingSum / targetCount) * 10) / 10;
    const soldCount = targetCount * 2 + Math.floor(Math.random() * 400) + 250;

    await db.product.update({
      where: { id: product.id },
      data: {
        rating: avgRating,
        reviewCount: targetCount,
        soldCount,
      },
    });

    console.log(`  ✓ ${product.name}: ${targetCount} reviews | avg ${avgRating}★ | ${soldCount} sold`);
  }

  console.log("✅ All products seeded with 500+ varied reviews!");
}

main()
  .catch((e) => {
    console.error("❌ Failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
