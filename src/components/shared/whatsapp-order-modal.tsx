"use client";

import { useState } from "react";
import Image from "next/image";
import {
  MessageCircle,
  Truck,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Send,
  X,
  Phone,
  MapPin,
  User,
  ExternalLink,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/utils";
import { calculateWeightShipping } from "@/lib/shipping";
import {
  formatWhatsAppOrderMessage,
  formatSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  WHATSAPP_ORDER_NUMBER,
  type WhatsAppOrderItem,
} from "@/lib/whatsapp";
import { useCart } from "@/lib/cart";
import { useRouter } from "@/lib/router";
import { toast } from "sonner";
import type { Settings } from "@/lib/types";

export interface WhatsAppOrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
  // If singleItem is provided, we order that single item; otherwise we order current cart items
  singleItem?: {
    productId: string;
    slug: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    weight?: string | null;
    variant?: string | null;
  };
}

export function WhatsAppOrderModal({
  open,
  onOpenChange,
  settings,
  singleItem,
}: WhatsAppOrderModalProps) {
  const { items: cartItems, subtotal, couponCode, couponDiscount, clear, closeCart } = useCart();
  const { navigate } = useRouter();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    state: "Gujarat",
    pincode: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Determine items to order
  const orderItems: WhatsAppOrderItem[] = singleItem
    ? [
        {
          name: singleItem.name,
          quantity: singleItem.quantity,
          weight: singleItem.weight || singleItem.variant,
          price: singleItem.price,
          total: singleItem.price * singleItem.quantity,
        },
      ]
    : cartItems.map((i) => {
        const itemPrice = i.salePrice != null && i.salePrice < i.price ? i.salePrice : i.price;
        return {
          name: i.name,
          quantity: i.quantity,
          weight: i.weight || i.variant,
          price: itemPrice,
          total: itemPrice * i.quantity,
        };
      });

  const sub = singleItem
    ? singleItem.price * singleItem.quantity
    : subtotal();
  const discount = 0;
  const weightCalc = calculateWeightShipping(
    orderItems.map((i) => ({ weight: i.weight, quantity: i.quantity })),
    form.state,
    form.city
  );
  const shipping = weightCalc.shipping;
  const total = Math.max(0, sub + shipping);

  const validate = () => {
    const err: Record<string, string> = {};
    if (!form.name.trim()) err.name = "Enter your full name";
    const cleanPhone = form.phone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) err.phone = "Enter a valid 10-digit mobile";
    if (!form.address.trim()) err.address = "Enter your delivery address";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handlePlaceWhatsAppOrder = async () => {
    if (orderItems.length === 0) {
      toast.error("No items to order!");
      return;
    }
    if (!validate()) {
      toast.error("Please fill in your name, WhatsApp number and delivery address");
      return;
    }

    setLoading(true);
    try {
      // 1. Submit order to API to create verified DB record and stock decrement
      const payloadItems = singleItem
        ? [
            {
              productId: singleItem.productId,
              name: singleItem.name,
              image: singleItem.image,
              price: singleItem.price,
              quantity: singleItem.quantity,
              weight: singleItem.weight,
              variant: singleItem.variant,
              total: singleItem.price * singleItem.quantity,
            },
          ]
        : cartItems.map((i) => ({
            productId: i.productId,
            name: i.name,
            image: i.image,
            price: i.salePrice != null && i.salePrice < i.price ? i.salePrice : i.price,
            quantity: i.quantity,
            weight: i.weight,
            variant: i.variant,
            total: (i.salePrice != null && i.salePrice < i.price ? i.salePrice : i.price) * i.quantity,
          }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim() || "Local",
          state: form.state.trim() || "Gujarat",
          pincode: form.pincode.trim() || "384170",
          notes: form.notes.trim() || undefined,
          items: payloadItems,
          paymentMethod: "WHATSAPP",
        }),
      });

      const orderData = await res.json();
      if (!res.ok) {
        throw new Error(orderData.error || "Failed to save order");
      }

      const billUrl = `${window.location.origin}/#/bill/${orderData.orderNumber}`;

      // 2. Format WhatsApp text with official orderNumber + bill & shipping label link
      const message = formatWhatsAppOrderMessage({
        storePhone: settings.phone,
        brandName: settings.brandName,
        orderNumber: orderData.orderNumber,
        customerName: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        notes: form.notes.trim(),
        items: orderItems,
        subtotal: orderData.subtotal ?? sub,
        discount: 0,
        shipping: orderData.shipping ?? shipping,
        total: orderData.total ?? total,
        billUrl,
        paymentPreference: "WhatsApp Order (UPI / Cash on Delivery)",
      });

      const waUrl = buildWhatsAppUrl(WHATSAPP_ORDER_NUMBER, message);

      // 3. Clear cart if cart order
      if (!singleItem) {
        clear();
        closeCart();
      }

      onOpenChange(false);
      toast.success("Order registered! Opening WhatsApp to confirm...", {
        icon: <MessageCircle className="text-[#25D366]" />,
      });

      // 4. Open WhatsApp directly in new window / app
      window.open(waUrl, "_blank", "noopener,noreferrer");

      // 5. Navigate to order confirmation page
      navigate(`/order/${orderData.orderNumber}`);
    } catch (e) {
      toast.error((e as Error).message || "Could not place WhatsApp order");
    } finally {
      setLoading(false);
    }
  };

  const handleDirectChat = () => {
    const message = singleItem
      ? formatSingleProductWhatsAppMessage({
          storePhone: settings.phone,
          brandName: settings.brandName,
          productName: singleItem.name,
          weight: singleItem.weight,
          variant: singleItem.variant,
          quantity: singleItem.quantity,
          price: singleItem.price,
          customerName: form.name || undefined,
          phone: form.phone || undefined,
        })
      : formatWhatsAppOrderMessage({
          storePhone: settings.phone,
          brandName: settings.brandName,
          items: orderItems,
          subtotal: sub,
          discount,
          shipping,
          total,
        });

    const waUrl = buildWhatsAppUrl(settings.phone, message);
    window.open(waUrl, "_blank", "noopener,noreferrer");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[95vw] max-w-lg overflow-y-auto p-0 sm:rounded-3xl">
        {/* Header */}
        <div className="relative border-b border-border/60 bg-gradient-to-br from-[#25D366]/15 via-primary/5 to-transparent p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-lg shadow-[#25D366]/30">
              <MessageCircle size={26} className="fill-white" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold sm:text-xl">
                Quick Order on WhatsApp
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                No passwords or cards needed. Instant confirmation with our team!
              </DialogDescription>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            <span className="flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 dark:bg-emerald-950">
              <ShieldCheck size={12} /> 100% Authentic Batch
            </span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 dark:bg-emerald-950">
              <Truck size={12} /> Fast Dispatch
            </span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 dark:bg-emerald-950">
              <Sparkles size={12} /> Pay via UPI or COD
            </span>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Order Summary Mini List */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Items to Order ({orderItems.reduce((n, i) => n + i.quantity, 0)})</span>
              <span>Subtotal: {formatINR(sub)}</span>
            </div>

            <div className="max-h-36 divide-y divide-border/60 overflow-y-auto rounded-xl border border-border/70 bg-muted/20 px-3">
              {orderItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="line-clamp-1 font-semibold text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.weight ? `${item.weight} • ` : ""}Qty: {item.quantity} × {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-foreground">
                    {formatINR((item.total ?? item.price * item.quantity))}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2 flex items-center justify-between rounded-lg bg-primary/5 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground">
                Shipping: {shipping === 0 ? <strong className="text-primary font-bold">FREE 🚚</strong> : formatINR(shipping)}
              </span>
              <span className="font-bold text-primary">
                Total: {formatINR(total)}
              </span>
            </div>
          </div>

          <Separator />

          {/* Customer Delivery Details Form */}
          <div className="space-y-3.5">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <User size={13} className="text-primary" /> Delivery Details
            </h4>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="wa-name" className="text-xs font-medium">
                  Your Full Name *
                </Label>
                <Input
                  id="wa-name"
                  placeholder="e.g. Ramesh Kumar"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 h-10 text-xs sm:text-sm"
                />
                {errors.name && <p className="mt-1 text-[11px] text-destructive">{errors.name}</p>}
              </div>

              <div>
                <Label htmlFor="wa-phone" className="text-xs font-medium">
                  WhatsApp Number *
                </Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                    +91
                  </span>
                  <Input
                    id="wa-phone"
                    placeholder="10-digit mobile"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      })
                    }
                    className="h-10 pl-11 text-xs sm:text-sm"
                  />
                </div>
                {errors.phone && <p className="mt-1 text-[11px] text-destructive">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <Label htmlFor="wa-address" className="text-xs font-medium">
                Delivery Address (House no, Street, Locality) *
              </Label>
              <Textarea
                id="wa-address"
                placeholder="Complete postal address for quick courier delivery..."
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                rows={2}
                className="mt-1 text-xs sm:text-sm"
              />
              {errors.address && <p className="mt-1 text-[11px] text-destructive">{errors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="wa-city" className="text-xs font-medium">
                  City / Town
                </Label>
                <Input
                  id="wa-city"
                  placeholder="e.g. Delhi / Surat"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="wa-pincode" className="text-xs font-medium">
                  Pincode
                </Label>
                <Input
                  id="wa-pincode"
                  placeholder="e.g. 110001"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                  className="mt-1 h-9 text-xs"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="wa-notes" className="text-xs font-medium">
                Special Instructions (Optional)
              </Label>
              <Input
                id="wa-notes"
                placeholder="e.g. Extra spicy, Urgent delivery, Gift packing..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 h-9 text-xs"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              onClick={handlePlaceWhatsAppOrder}
              disabled={loading}
              className="h-12 w-full gap-2 rounded-xl bg-[#25D366] text-sm font-bold text-white shadow-lg shadow-[#25D366]/25 transition-all hover:bg-[#20ba59] hover:shadow-xl active:scale-98"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Confirming Order...
                </>
              ) : (
                <>
                  <MessageCircle size={20} className="fill-white" /> Send Order on WhatsApp ({formatINR(total)})
                </>
              )}
            </Button>

            <button
              onClick={handleDirectChat}
              type="button"
              className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <Send size={12} /> Or Chat directly without filling address <ExternalLink size={11} />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
