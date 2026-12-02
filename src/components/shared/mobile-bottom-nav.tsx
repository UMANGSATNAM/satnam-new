"use client";

import { useState } from "react";
import {
  Home,
  ShoppingBag,
  MessageCircle,
  ShoppingCart,
  Truck,
  User,
} from "lucide-react";
import { useRouter } from "@/lib/router";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { WhatsAppOrderModal } from "@/components/shared/whatsapp-order-modal";
import { buildWhatsAppUrl, WHATSAPP_ORDER_NUMBER } from "@/lib/whatsapp";
import type { Settings } from "@/lib/types";

interface MobileBottomNavProps {
  settings: Settings;
}

export function MobileBottomNav({ settings }: MobileBottomNavProps) {
  const { route, navigate } = useRouter();
  const { items, openCart } = useCart();
  const [waModalOpen, setWaModalOpen] = useState(false);

  const cartCount = items.reduce((n, i) => n + i.quantity, 0);

  const isCurrent = (p: string) => {
    if (p === "/") return route.path === "/" || route.path === "";
    return route.path.startsWith(p);
  };

  const handleWhatsAppAction = () => {
    if (items.length > 0) {
      setWaModalOpen(true);
    } else {
      // If cart empty, open direct WhatsApp chat
      const url = buildWhatsAppUrl(
        WHATSAPP_ORDER_NUMBER,
        `Hello ${settings.brandName}! I'm browsing your online store and would like to order fresh roasted snacks. Please share your catalog & pricing!`
      );
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-border/80 bg-card/95 px-2 backdrop-blur-lg shadow-[0_-4px_25px_rgba(0,0,0,0.08)] sm:hidden pb-[env(safe-area-inset-bottom)]"
      >
        {/* Home */}
        <button
          onClick={() => navigate("/")}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors",
            isCurrent("/")
              ? "text-primary font-bold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Home size={20} className={isCurrent("/") ? "stroke-[2.5]" : "stroke-[1.8]"} />
          <span>Home</span>
        </button>

        {/* Shop / Products */}
        <button
          onClick={() => navigate("/products")}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors",
            isCurrent("/products")
              ? "text-primary font-bold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <ShoppingBag size={20} className={isCurrent("/products") ? "stroke-[2.5]" : "stroke-[1.8]"} />
          <span>Shop</span>
        </button>

        {/* WhatsApp Center Highlight Button */}
        <div className="relative -top-3.5 flex flex-1 items-center justify-center">
          <button
            onClick={handleWhatsAppAction}
            aria-label="Order on WhatsApp"
            className="flex h-14 w-14 flex-col items-center justify-center rounded-full bg-gradient-to-tr from-[#1ebd59] to-[#25D366] text-white shadow-xl shadow-[#25D366]/40 transition-transform active:scale-95"
          >
            <MessageCircle size={24} className="fill-white" />
            <span className="text-[9px] font-extrabold uppercase tracking-tight">Order</span>
          </button>
        </div>

        {/* Cart */}
        <button
          onClick={openCart}
          className="relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <div className="relative">
            <ShoppingCart size={20} className="stroke-[1.8]" />
            {cartCount > 0 && (
              <span
                suppressHydrationWarning
                className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-primary-foreground"
              >
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        {/* Track / Account */}
        <button
          onClick={() => navigate("/track")}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors",
            isCurrent("/track")
              ? "text-primary font-bold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Truck size={20} className={isCurrent("/track") ? "stroke-[2.5]" : "stroke-[1.8]"} />
          <span>Track</span>
        </button>
      </nav>

      {/* WhatsApp Order Modal */}
      <WhatsAppOrderModal
        open={waModalOpen}
        onOpenChange={setWaModalOpen}
        settings={settings}
      />
    </>
  );
}
