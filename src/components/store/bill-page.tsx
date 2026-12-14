"use client";

import { useEffect, useState } from "react";
import {
  Printer,
  MessageCircle,
  ArrowLeft,
  Loader2,
  Scissors,
  Phone,
  MapPin,
  FileText,
  Package,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/lib/router";
import { formatINR, formatDate } from "@/lib/utils";
import { calculateWeightShipping } from "@/lib/shipping";
import { buildWhatsAppUrl, formatWhatsAppOrderMessage, WHATSAPP_ORDER_NUMBER } from "@/lib/whatsapp";
import { toast } from "sonner";
import type { Order, Settings } from "@/lib/types";

interface BillPageProps {
  orderNumber: string;
  settings: Settings;
}

export function BillPage({ orderNumber, settings }: BillPageProps) {
  const { navigate } = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLabel, setCopiedLabel] = useState(false);
  const [printMode, setPrintMode] = useState<"both" | "label">("both");

  useEffect(() => {
    fetch(`/api/orders/${orderNumber}?by=number`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setOrder(d))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  useEffect(() => {
    if (!order) return;
    const prevTitle = document.title;
    const labelType = printMode === "label" ? "Shipping Label" : "Bill & Shipping Label";
    document.title = `${order.customerName} - ${order.orderNumber} (${labelType})`;
    return () => {
      document.title = prevTitle;
    };
  }, [order, printMode]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center px-4 py-32">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-lg font-semibold">Bill / Order not found</p>
        <Button className="mt-4" onClick={() => navigate("/products")}>
          Back to Store
        </Button>
      </div>
    );
  }

  const weightInfo = calculateWeightShipping(
    order.items.map((i) => ({ weight: i.weight, variant: i.variant, quantity: i.quantity })),
    order.state,
    order.city
  );

  const openWhatsApp = () => {
    const billUrl = `${window.location.origin}/#/bill/${order.orderNumber}`;
    const msg = formatWhatsAppOrderMessage({
      storePhone: settings.phone,
      brandName: settings.brandName,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      notes: order.notes || undefined,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        weight: i.weight,
        variant: i.variant,
        price: i.price,
        total: i.total,
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      billUrl,
      paymentPreference: order.paymentMethod === "COD" ? "Cash on Delivery" : "WhatsApp Order",
    });
    window.open(buildWhatsAppUrl(WHATSAPP_ORDER_NUMBER, msg), "_blank", "noopener,noreferrer");
  };

  const copyShippingLabel = async () => {
    const labelText = [
      "TO (DELIVER TO):",
      `Name: ${order.customerName}`,
      `Mobile: ${order.phone}`,
      `Address: ${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
      "",
      "FROM (SHIPPER):",
      "Satnam Sing Chana (Satnam Traders)",
      "Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170",
      "Phone: +91 88498 66193 | +91 81559 92672",
      "Email: info@satnamsingchana.in | www.satnamsingchana.in",
      "",
      `Order #: ${order.orderNumber} | Weight: ${weightInfo.totalKg} kg | Items: ${order.items.reduce((s, i) => s + i.quantity, 0)} | Mode: ${order.paymentMethod} | Total: ${formatINR(order.total)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(labelText);
      setCopiedLabel(true);
      toast.success("Shipping Label copied! Ready to paste.");
      setTimeout(() => setCopiedLabel(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const triggerPrint = (mode: "both" | "label") => {
    setPrintMode(mode);
    const labelType = mode === "label" ? "Shipping Label" : "Bill & Shipping Label";
    document.title = `${order.customerName} - ${order.orderNumber} (${labelType})`;
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintMode("both"), 300);
    }, 60);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
      {/* Action bar (hidden in print) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm print:hidden">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1.5">
          <ArrowLeft size={15} /> Store
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={copyShippingLabel} className="gap-1.5">
            {copiedLabel ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            {copiedLabel ? "Label Copied!" : "Copy Shipping Label"}
          </Button>
          <Button variant="outline" size="sm" onClick={openWhatsApp} className="gap-1.5 border-emerald-600/40 text-emerald-700 hover:bg-emerald-50">
            <MessageCircle size={15} /> Send on WhatsApp
          </Button>
          <Button variant="outline" size="sm" onClick={() => triggerPrint("label")} className="gap-1.5">
            <Package size={15} /> Print Label Only
          </Button>
          <Button size="sm" onClick={() => triggerPrint("both")} className="gap-1.5">
            <Printer size={15} /> Print Bill + Label
          </Button>
        </div>
      </div>

      {/* 1. INVOICE / BILL */}
      <section className={printMode === "label" ? "hidden print:hidden" : "overflow-hidden rounded-2xl border-2 border-foreground/20 bg-white text-black shadow-sm print:rounded-none print:border print:shadow-none"}>
        {/* Header */}
        <div className="border-b-2 border-foreground/15 bg-[#f7f4ec] px-6 py-5 print:bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0f6b43]">
                SATNAM TRADERS • EST. 1992
              </p>
              <h1 className="font-display text-2xl font-extrabold text-[#142119]">
                {settings.brandName}
              </h1>
              <p className="mt-1 text-xs text-neutral-600">
                {settings.address || "Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170"}
              </p>
              <p className="text-xs text-neutral-600">
                Ph: +91 88498 66193 | +91 81559 92672 • {settings.email}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-block rounded-md border border-[#0f6b43] bg-[#0f6b43]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0f6b43]">
                Invoice / Bill
              </span>
              <p className="mt-2 text-xs text-neutral-600">
                Bill No: <strong className="text-black">#{order.orderNumber}</strong>
              </p>
              <p className="text-xs text-neutral-600">
                Date: <strong className="text-black">{formatDate(order.createdAt)}</strong>
              </p>
              <p className="text-xs text-neutral-600">
                Mode: <strong className="text-black">{order.paymentMethod}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Party Details */}
        <div className="grid gap-4 border-b border-neutral-200 px-6 py-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Party / Customer Details
            </p>
            <p className="mt-1 text-base font-bold text-black">{order.customerName}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
              <Phone size={12} /> {order.phone}
            </p>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-neutral-700">
              <MapPin size={12} className="mt-0.5 shrink-0" />
              <span>
                {order.address}, {order.city}, {order.state} - {order.pincode}
              </span>
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Dispatch Summary
            </p>
            <p className="mt-1 text-xs text-neutral-700">
              Total Weight: <strong className="text-black">{weightInfo.totalKg} kg</strong> ({weightInfo.billedKg} kg slab)
            </p>
            <p className="text-xs text-neutral-700">
              Delivery Zone: <strong className="text-black">{weightInfo.zoneLabel} (₹{weightInfo.ratePerKg}/kg)</strong>
            </p>
            {order.notes && (
              <p className="mt-1 text-xs italic text-neutral-600">Note: {order.notes}</p>
            )}
          </div>
        </div>

        {/* Items table */}
        <div className="overflow-x-auto px-6 py-4">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-neutral-300 text-[11px] uppercase tracking-wider text-neutral-600">
                <th className="py-2 pr-2">#</th>
                <th className="py-2 pr-3">Product Name</th>
                <th className="py-2 pr-3">Weight</th>
                <th className="py-2 pr-3 text-center">Qty</th>
                <th className="py-2 pr-3 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={item.id || idx} className="border-b border-neutral-200">
                  <td className="py-2.5 pr-2 text-neutral-500">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-semibold text-black">{item.name}</td>
                  <td className="py-2.5 pr-3 text-neutral-600">{item.weight || item.variant || "—"}</td>
                  <td className="py-2.5 pr-3 text-center font-medium">{item.quantity}</td>
                  <td className="py-2.5 pr-3 text-right">{formatINR(item.price)}</td>
                  <td className="py-2.5 text-right font-semibold">{formatINR(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end border-t border-neutral-200 bg-neutral-50 px-6 py-4 print:bg-white">
          <div className="w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between text-neutral-700">
              <span>Items Subtotal</span>
              <span className="font-semibold">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-700">
              <span>Delivery Charge ({weightInfo.billedKg} kg × ₹{weightInfo.ratePerKg})</span>
              <span className="font-semibold">{formatINR(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t-2 border-black pt-2 text-base font-extrabold text-black">
              <span>Grand Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cut line (hidden in print; Shipping Label prints on Page 2) */}
      <div className="my-6 flex items-center gap-2 text-xs text-muted-foreground print:hidden">
        <Scissors size={14} />
        <div className="flex-1 border-t-2 border-dashed border-border" />
        <span className="font-semibold uppercase tracking-wider">Shipping Label (Page 2 on Print)</span>
        <div className="flex-1 border-t-2 border-dashed border-border" />
      </div>

      {/* 2. SHIPPING LABEL (Always starts on Page 2 when printing both, or Page 1 when printing label only) */}
      <section className={`rounded-2xl border-2 border-dashed border-black bg-white p-6 text-black shadow-sm print:mt-0 print:break-inside-avoid print:rounded-none print:shadow-none ${printMode === "both" ? "print:break-before-page" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black pb-3">
          <div className="flex items-center gap-2">
            <Package size={20} />
            <span className="font-display text-lg font-extrabold uppercase tracking-wide">
              SHIPPING LABEL
            </span>
          </div>
          <div className="flex items-center gap-3 text-right text-xs">
            <button
              type="button"
              onClick={copyShippingLabel}
              className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold text-black hover:bg-neutral-200 print:hidden"
            >
              {copiedLabel ? <Check size={12} /> : <Copy size={12} />}
              {copiedLabel ? "Copied" : "Copy Label"}
            </button>
            <div>
              <span className="font-bold">ORDER #{order.orderNumber}</span>
              <span className="mx-2">|</span>
              <span className="font-semibold">{order.paymentMethod}</span>
              <span className="mx-2">|</span>
              <span className="font-bold">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-6 sm:grid-cols-[1.3fr_1fr]">
          {/* TO */}
          <div className="rounded-xl border border-neutral-300 bg-neutral-50 p-4 print:bg-white">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-500">
              TO (DELIVER TO):
            </p>
            <p className="mt-1.5 text-xl font-extrabold text-black">{order.customerName}</p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-800">
              {order.address}
              <br />
              {order.city}, {order.state} - <strong className="text-base">{order.pincode}</strong>
            </p>
            <p className="mt-2.5 flex items-center gap-1.5 text-base font-extrabold text-black">
              <Phone size={15} /> Mob: {order.phone}
            </p>
          </div>

          {/* FROM */}
          <div className="flex flex-col justify-between rounded-xl border border-neutral-300 p-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-500">
                FROM (SHIPPER):
              </p>
              <p className="mt-1 text-sm font-extrabold text-black">
                SATNAM SING CHANA (Satnam Traders)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-700">
                Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170
              </p>
              <p className="mt-1.5 text-xs font-bold text-black">
                Ph: +91 88498 66193 | +91 81559 92672
              </p>
              <p className="mt-0.5 text-[11px] text-neutral-700">
                info@satnamsingchana.in • www.satnamsingchana.in
              </p>
            </div>

            <div className="mt-3 border-t border-neutral-200 pt-2 text-xs text-neutral-700">
              <div className="flex justify-between">
                <span>Total Items:</span>
                <strong>{order.items.reduce((s, i) => s + i.quantity, 0)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Parcel Weight:</span>
                <strong>{weightInfo.totalKg} kg</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
