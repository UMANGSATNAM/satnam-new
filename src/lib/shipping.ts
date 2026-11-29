export interface ShippingItemInput {
  weight?: string | null;
  variant?: string | null;
  quantity: number;
}

export interface ShippingCalculation {
  totalGrams: number;
  totalKg: number;
  billedKg: number;
  ratePerKg: number;
  zoneLabel: "Gujarat" | "Mumbai" | "Rest of India";
  shipping: number;
}

/**
 * Parse a product weight string (e.g. "400g", "200g", "10 × 30g", "1.5 kg") into grams.
 */
export function parseWeightGrams(weight?: string | null): number {
  if (!weight) return 400;
  const raw = weight.toLowerCase().trim();

  // Multi-pack like "10 × 30g" or "10 x 25 g"
  const multiMatch = raw.match(/(\d+(?:\.\d+)?)\s*[×x*]\s*(\d+(?:\.\d+)?)\s*(kg|g|gm|grams?)?/i);
  if (multiMatch) {
    const count = parseFloat(multiMatch[1]);
    const unitWeight = parseFloat(multiMatch[2]);
    const unit = multiMatch[3] || "g";
    const multiplier = unit.startsWith("kg") ? 1000 : 1;
    return Math.round(count * unitWeight * multiplier);
  }

  // Single weight like "400g", "1.5kg"
  const singleMatch = raw.match(/(\d+(?:\.\d+)?)\s*(kg|g|gm|grams?)/i);
  if (singleMatch) {
    const val = parseFloat(singleMatch[1]);
    const unit = singleMatch[2];
    return Math.round(val * (unit.startsWith("kg") ? 1000 : 1));
  }

  return 400;
}

/**
 * Determine per-kg shipping rate based on delivery city/state:
 * - Gujarat: ₹20/kg
 * - Mumbai (incl. Navi Mumbai & Thane): ₹30/kg
 * - Rest of India: ₹50/kg
 */
export function getShippingZone(state?: string | null, city?: string | null): {
  ratePerKg: number;
  zoneLabel: "Gujarat" | "Mumbai" | "Rest of India";
} {
  const c = (city || "").toLowerCase().trim();
  const s = (state || "").toLowerCase().trim();

  if (c.includes("mumbai") || c.includes("thane")) {
    return { ratePerKg: 30, zoneLabel: "Mumbai" };
  }
  if (s.includes("gujarat") || s === "gj") {
    return { ratePerKg: 20, zoneLabel: "Gujarat" };
  }
  return { ratePerKg: 50, zoneLabel: "Rest of India" };
}

/**
 * Calculate weight-based shipping (rounded up to nearest kg, minimum 1 kg slab).
 */
export function calculateWeightShipping(
  items: ShippingItemInput[],
  state?: string | null,
  city?: string | null
): ShippingCalculation {
  const totalGrams = items.reduce((sum, item) => {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const g = parseWeightGrams(item.weight || item.variant);
    return sum + g * qty;
  }, 0);

  const { ratePerKg, zoneLabel } = getShippingZone(state, city);
  if (totalGrams <= 0) {
    return { totalGrams: 0, totalKg: 0, billedKg: 0, ratePerKg, zoneLabel, shipping: 0 };
  }

  const totalKg = Number((totalGrams / 1000).toFixed(2));
  const billedKg = Math.max(1, Math.ceil(totalGrams / 1000));
  const shipping = billedKg * ratePerKg;

  return { totalGrams, totalKg, billedKg, ratePerKg, zoneLabel, shipping };
}
