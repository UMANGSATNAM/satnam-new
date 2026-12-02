/**
 * WhatsApp Ordering Platform Helpers
 * Formats phone numbers, order messages, and wa.me URLs for Satnam Singh Chana
 */

export const WHATSAPP_ORDER_NUMBER = "918849866193";

export function cleanWhatsAppPhone(phone?: string): string {
  if (!phone) return WHATSAPP_ORDER_NUMBER;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits || WHATSAPP_ORDER_NUMBER;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const clean = cleanWhatsAppPhone(phone);
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export interface WhatsAppOrderItem {
  name: string;
  quantity: number;
  weight?: string | null;
  variant?: string | null;
  price: number;
  total?: number;
}

export interface WhatsAppOrderParams {
  storePhone: string;
  brandName?: string;
  orderNumber?: string;
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  notes?: string;
  items: WhatsAppOrderItem[];
  subtotal: number;
  discount?: number;
  shipping?: number;
  total: number;
  couponCode?: string | null;
  paymentPreference?: string;
  billUrl?: string;
}

export function formatWhatsAppOrderMessage(params: WhatsAppOrderParams): string {
  const brand = params.brandName || "Satnam Singh Chana";
  const lines: string[] = [];

  lines.push(`*NEW ORDER — ${brand.toUpperCase()}*`);
  lines.push(`--------------------------------`);

  if (params.orderNumber) {
    lines.push(`*Order ID:* #${params.orderNumber}`);
    lines.push(``);
  }

  // Customer details if present
  if (params.customerName || params.phone || params.address) {
    lines.push(`*CUSTOMER DETAILS:*`);
    if (params.customerName) lines.push(`- *Name:* ${params.customerName}`);
    if (params.phone) lines.push(`- *Phone:* ${params.phone}`);
    if (params.address) {
      const fullAddr = [params.address, params.city, params.state, params.pincode]
        .filter(Boolean)
        .join(", ");
      lines.push(`- *Delivery Address:* ${fullAddr}`);
    }
    lines.push(``);
  }

  // Items
  lines.push(`*ORDERED ITEMS (${params.items.reduce((n, i) => n + i.quantity, 0)} total):*`);
  params.items.forEach((item, index) => {
    const itemWeight = item.weight || item.variant || "";
    const weightStr = itemWeight ? ` (${itemWeight})` : "";
    const itemTotal = item.total ?? item.price * item.quantity;
    lines.push(`${index + 1}. *${item.name}*${weightStr}`);
    lines.push(`   Qty: ${item.quantity} x Rs.${item.price} = *Rs.${itemTotal}*`);
  });
  lines.push(``);

  // Price breakdown
  lines.push(`*BILL SUMMARY:*`);
  lines.push(`- Subtotal: Rs.${params.subtotal}`);
  if (params.discount && params.discount > 0) {
    lines.push(`- Discount${params.couponCode ? ` (${params.couponCode})` : ""}: -Rs.${params.discount}`);
  }
  lines.push(`- Delivery / Shipping: ${params.shipping === 0 || !params.shipping ? "FREE" : `Rs.${params.shipping}`}`);
  lines.push(`--------------------------------`);
  lines.push(`*GRAND TOTAL: Rs.${params.total}*`);
  lines.push(`--------------------------------`);

  if (params.paymentPreference) {
    lines.push(`*Payment Preference:* ${params.paymentPreference}`);
  } else {
    lines.push(`*Payment:* UPI / Cash on Delivery (COD)`);
  }

  if (params.notes?.trim()) {
    lines.push(`*Special Instructions:* ${params.notes.trim()}`);
  }

  if (params.billUrl) {
    lines.push(``);
    lines.push(`*BILL & SHIPPING LABEL:*`);
    lines.push(params.billUrl);
  }

  lines.push(``);
  lines.push(`*Please confirm my order and share estimated dispatch / delivery time. Thank you!*`);

  return lines.join("\n");
}

export function formatSingleProductWhatsAppMessage(params: {
  storePhone: string;
  brandName?: string;
  productName: string;
  variant?: string | null;
  weight?: string | null;
  quantity: number;
  price: number;
  customerName?: string;
  phone?: string;
  address?: string;
  pincode?: string;
  notes?: string;
}): string {
  const brand = params.brandName || "Satnam Singh Chana";
  const packSize = params.weight || params.variant || "Standard Pack";
  const total = params.price * params.quantity;
  const lines: string[] = [];

  lines.push(`👋 *Hello ${brand}!*`);
  lines.push(`I would like to order:`);
  lines.push(``);
  lines.push(`🌰 *${params.productName}*`);
  lines.push(`• Pack / Size: *${packSize}*`);
  lines.push(`• Quantity: *${params.quantity}*`);
  lines.push(`• Price: ₹${params.price} each`);
  lines.push(`• *Total Amount: ₹${total}*`);
  lines.push(``);

  if (params.customerName || params.phone || params.address) {
    lines.push(`📍 *Deliver To:*`);
    if (params.customerName) lines.push(`• Name: ${params.customerName}`);
    if (params.phone) lines.push(`• Phone: ${params.phone}`);
    if (params.address) lines.push(`• Address: ${params.address}${params.pincode ? ` - ${params.pincode}` : ""}`);
    lines.push(``);
  }

  if (params.notes?.trim()) {
    lines.push(`📝 *Note:* ${params.notes.trim()}`);
    lines.push(``);
  }

  lines.push(`Please confirm if this is available for dispatch and share payment details (UPI/COD). Thanks! 🙏`);

  return lines.join("\n");
}
