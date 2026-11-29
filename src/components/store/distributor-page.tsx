"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  TrendingUp,
  Award,
  Truck,
  PackageCheck,
  Send,
  MessageCircle,
  ShieldCheck,
  Users,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { Settings } from "@/lib/types";

interface DistributorPageProps {
  settings: Settings;
}

const FAST_MOVING_SKUS = [
  {
    name: "Roasted Khari Sing",
    pack: "200g & 400g + ₹10 Pouch",
    image: "/products/satnam/khari-sing.webp",
  },
  {
    name: "Roasted Khara Chana",
    pack: "400g Family Pack",
    image: "/products/satnam/khara-chana.webp",
  },
  {
    name: "Chatpata Masala Chana",
    pack: "400g + ₹10 Pouch",
    image: "/products/satnam/masala-chana-family.webp",
  },
  {
    name: "Masala Sing",
    pack: "₹10 Retail Pouch",
    image: "/products/satnam/masala-sing-10.webp",
  },
];

export function DistributorPage({ settings }: DistributorPageProps) {
  const [form, setForm] = useState({
    name: "",
    firmName: "",
    cityState: "",
    phone: "",
    email: "",
    partnerType: "District Distributor",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.cityState) {
      toast.error("Please fill Name, Phone, and City/State");
      return;
    }
    setSubmitting(true);
    try {
      const subject = `Distributor Inquiry: ${form.partnerType} — ${form.firmName || form.name} (${form.cityState})`;
      const fullMessage = [
        `Partner Type: ${form.partnerType}`,
        `Firm / Business Name: ${form.firmName || "N/A"}`,
        `City & State: ${form.cityState}`,
        `Phone / WhatsApp: ${form.phone}`,
        `Email: ${form.email || "N/A"}`,
        "",
        `Details:`,
        form.message || "Interested in becoming a Satnam Sing Chana distributor.",
      ].join("\n");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email || "distributor-inquiry@satnamsingchana.in",
          phone: form.phone,
          subject,
          message: fullMessage,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setSubmitted(true);
      toast.success("Distributor application submitted! Our sales team will contact you within 24 hours.");
      setForm({
        name: "",
        firmName: "",
        cityState: "",
        phone: "",
        email: "",
        partnerType: "District Distributor",
        message: "",
      });
    } catch {
      toast.error("Failed to submit inquiry. Please try WhatsApp or call us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const openWhatsApp = () => {
    const num = (settings.whatsappNumber || settings.phone || "918849866193").replace(/\D/g, "");
    const text = encodeURIComponent(
      `Namaste Satnam Team! Main distribution / dealership ke liye apply karna chahta hoon.\nName: ${form.name || "-"}\nFirm: ${form.firmName || "-"}\nCity/State: ${form.cityState || "-"}\nType: ${form.partnerType}`
    );
    window.open(`https://wa.me/${num}?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-gradient p-7 text-primary-foreground shadow-xl sm:p-10 md:p-12">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] backdrop-blur-sm">
              <Building2 size={13} /> Looking for Distributors
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Grow With Gujarat{"'"}s Trusted Snack Brand Since 1992
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
              We are expanding our Pan-India distribution network! Partner with{" "}
              <strong>Satnam Sing Chana</strong> as a Super Stockist, District Distributor, or
              Wholesale Partner for high-demand ₹10 pouches & family packs.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="button"
                onClick={() => document.getElementById("distributor-form")?.scrollIntoView({ behavior: "smooth" })}
                className="rounded-full bg-white px-6 font-bold text-[#0f6b43] hover:bg-white/90"
              >
                Apply for Distributorship
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={openWhatsApp}
                className="gap-2 rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <MessageCircle size={16} /> WhatsApp Trade Desk
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {FAST_MOVING_SKUS.map((sku) => (
              <div
                key={sku.name}
                className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-sm"
              >
                <div className="relative h-20 w-20 sm:h-24 sm:w-24">
                  <Image src={sku.image} alt={sku.name} fill className="object-contain" sizes="100px" />
                </div>
                <p className="mt-1.5 text-xs font-bold leading-tight">{sku.name}</p>
                <p className="text-[10px] text-primary-foreground/80">{sku.pack}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Partner With Us */}
      <section className="mt-10">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Why Partner With Satnam
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Built for High Repeat Orders & Strong Margins
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: TrendingUp,
              title: "Attractive Margins",
              desc: "Competitive trade pricing with healthy retailer & distributor margins on every carton.",
            },
            {
              icon: PackageCheck,
              title: "Fast-Moving ₹10 & 400g SKUs",
              desc: "High-velocity ₹10 pouches for kirana stores plus 200g/400g family packs for supermarkets.",
            },
            {
              icon: Award,
              title: "32+ Years Brand Trust",
              desc: "Established in 1992 in Unjha, Gujarat — known for export-quality roasting & zero added colour.",
            },
            {
              icon: Truck,
              title: "Reliable Dispatch",
              desc: "Consistent factory supply, fresh batch rotation, and dedicated partner support.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon size={22} />
              </div>
              <h3 className="font-bold text-foreground">{item.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Types + Inquiry Form */}
      <section id="distributor-form" className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.15fr]">
        {/* Left info */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold">Who Can Apply?</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                { icon: Building2, title: "Super Stockists", desc: "State or regional level stockists with warehousing & sub-distributor network." },
                { icon: Users, title: "District / City Distributors", desc: "FMCG & namkeen distributors covering local kirana, pan-parlor & general trade." },
                { icon: Store, title: "Modern Trade & Wholesale", desc: "Supermarket suppliers, institutional buyers & bulk wholesale traders." },
              ].map((p) => (
                <li key={p.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <p.icon size={16} />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-muted/40 p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-primary" />
              <h3 className="font-bold">Direct Trade & Factory Desk</h3>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Manufactured & Marketed by <strong>SATNAM TRADERS</strong>
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
                <span className="text-muted-foreground">
                  {settings.address || "Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-primary" />
                <div className="flex flex-wrap items-center gap-2">
                  <a href={`tel:${settings.phone}`} className="font-medium text-foreground hover:text-primary">
                    {settings.phone}
                  </a>
                  <span className="text-muted-foreground">|</span>
                  <a href="tel:+918155992672" className="font-medium text-foreground hover:text-primary">
                    +91 81559 92672
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-primary" />
                <a href={`mailto:${settings.email}`} className="font-medium text-foreground hover:text-primary">
                  {settings.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right form */}
        <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-display text-2xl font-bold">Distributor Application Form</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill in your details below — our distribution team will reach out with price lists & territory availability.
          </p>

          {submitted && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
              Thank you! Your inquiry has been received. We will contact you shortly.
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="d-name">Your Full Name *</Label>
                <Input
                  id="d-name"
                  placeholder="e.g. Rajesh Patel"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="d-firm">Firm / Business Name</Label>
                <Input
                  id="d-firm"
                  placeholder="e.g. Patel Trading Co."
                  value={form.firmName}
                  onChange={(e) => setForm({ ...form, firmName: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="d-phone">Phone / WhatsApp Number *</Label>
                <Input
                  id="d-phone"
                  placeholder="+91 98XXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="d-email">Email Address</Label>
                <Input
                  id="d-email"
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="d-city">City & State *</Label>
                <Input
                  id="d-city"
                  placeholder="e.g. Ahmedabad, Gujarat"
                  value={form.cityState}
                  onChange={(e) => setForm({ ...form, cityState: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Partnership Type</Label>
                <Select
                  value={form.partnerType}
                  onValueChange={(v) => setForm({ ...form, partnerType: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Super Stockist">Super Stockist</SelectItem>
                    <SelectItem value="District Distributor">District / City Distributor</SelectItem>
                    <SelectItem value="Wholesale / Bulk Buyer">Wholesale / Bulk Buyer</SelectItem>
                    <SelectItem value="Modern Trade / Retail Chain">Modern Trade / Retail Chain</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="d-msg">Current Business & Area Coverage</Label>
              <Textarea
                id="d-msg"
                rows={4}
                placeholder="Tell us about your current FMCG/snacks distribution experience, area you cover, and products you are interested in..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit" disabled={submitting} className="gap-2 rounded-full px-6">
                <Send size={15} /> {submitting ? "Submitting..." : "Submit Application"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={openWhatsApp}
                className="gap-2 rounded-full border-emerald-600/40 text-emerald-700 hover:bg-emerald-50"
              >
                <MessageCircle size={15} /> Apply via WhatsApp
              </Button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
