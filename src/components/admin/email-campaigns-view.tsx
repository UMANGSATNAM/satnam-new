"use client";

import { useEffect, useState } from "react";
import { Mail, Send, Save, Loader2, Sparkles, Users, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const PRESETS = [
  {
    name: "Fresh Batch Roasted",
    subject: "Fresh Batch Roasted Today — Satnam Sing Chana 🥜",
    heading: "Fresh From Our Unjha Roastery!",
    bodyText:
      "Namaste!\n\nA fresh batch of Satnam Traditionally Roasted Khari Sing, Khara Chana, and Chatpata Masala Chana has just been packed in our Unjha facility.\n\nNo added colour, no preservatives — just pure export-quality crunch delivered straight to your doorstep.",
    ctaLabel: "Order Fresh Batch",
    ctaUrl: "https://www.satnamsingchana.in/#/products",
  },
  {
    name: "Pack of 10 Value Combos",
    subject: "₹10 Pouches Now in Pack of 10 Value Combos! 📦",
    heading: "Your Favourite ₹10 Snacks in Pack of 10",
    bodyText:
      "Namaste!\n\nStock up on your favourite Satnam snacks — Roasted Khari Sing, Chatpata Masala Chana, and Masala Sing — now available in convenient Pack of 10 combos at ₹100 per pack.\n\nPerfect for family tea-time, office drawers, and travel!",
    ctaLabel: "Shop Pack of 10",
    ctaUrl: "https://www.satnamsingchana.in/#/category/pack-of-10",
  },
  {
    name: "Distributor Invitation",
    subject: "Partner With Satnam Sing Chana — Distributorship Open 🤝",
    heading: "Become an Authorized Satnam Distributor",
    bodyText:
      "Namaste!\n\nSatnam Traders (Est. 1992, Unjha, Gujarat) is expanding across India. We invite Super Stockists, District Distributors, and Wholesale Partners to join our fast-moving snack network.\n\nApply online in 2 minutes or connect directly with our trade desk.",
    ctaLabel: "Apply for Distributorship",
    ctaUrl: "https://www.satnamsingchana.in/#/distribution",
  },
];

export function EmailCampaignsView() {
  const [counts, setCounts] = useState({ subscribers: 0, customers: 0, all: 0 });
  const [audience, setAudience] = useState<"all" | "subscribers" | "customers" | "custom">("all");
  const [customEmails, setCustomEmails] = useState("");
  const [subject, setSubject] = useState(PRESETS[0].subject);
  const [heading, setHeading] = useState(PRESETS[0].heading);
  const [bodyText, setBodyText] = useState(PRESETS[0].bodyText);
  const [ctaLabel, setCtaLabel] = useState(PRESETS[0].ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(PRESETS[0].ctaUrl);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/admin/email-campaign")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.counts) setCounts(d.counts);
        if (d?.templates) {
          if (d.templates.promoSubject) setSubject(d.templates.promoSubject);
          if (d.templates.promoHeading) setHeading(d.templates.promoHeading);
          if (d.templates.promoBody) setBodyText(d.templates.promoBody);
          if (d.templates.promoCtaLabel) setCtaLabel(d.templates.promoCtaLabel);
          if (d.templates.promoCtaUrl) setCtaUrl(d.templates.promoCtaUrl);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setSubject(p.subject);
    setHeading(p.heading);
    setBodyText(p.bodyText);
    setCtaLabel(p.ctaLabel);
    setCtaUrl(p.ctaUrl);
    toast.success(`Loaded "${p.name}" template`);
  };

  const saveTemplates = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/email-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save-templates",
          templates: {
            promoSubject: subject,
            promoHeading: heading,
            promoBody: bodyText,
            promoCtaLabel: ctaLabel,
            promoCtaUrl: ctaUrl,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      toast.success("Email template saved!");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const sendCampaign = async () => {
    if (!subject.trim() || !heading.trim() || !bodyText.trim()) {
      toast.error("Please fill Subject, Heading, and Message Body");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/admin/email-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send-campaign",
          audience,
          customEmails,
          subject,
          heading,
          bodyText,
          ctaLabel,
          ctaUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send campaign");
      toast.success(data.message || "Campaign sent!");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-playfair text-2xl font-bold">Email Templates & Campaigns</h1>
          <p className="text-sm text-muted-foreground">
            Send promotional announcements from <span className="font-semibold text-foreground">info@satnamsingchana.in</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1.5 py-1">
            <Users size={12} /> Subscribers: {counts.subscribers}
          </Badge>
          <Badge variant="outline" className="gap-1.5 py-1">
            <Mail size={12} /> Past Customers: {counts.customers}
          </Badge>
          <Badge className="gap-1.5 py-1">Total Unique: {counts.all}</Badge>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Sparkles size={13} className="text-primary" /> Quick Templates:
        </span>
        {PRESETS.map((p) => (
          <Button key={p.name} variant="outline" size="sm" onClick={() => applyPreset(p)} className="h-8 text-xs">
            {p.name}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Composer */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Composer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs">Target Audience</Label>
              <Select value={audience} onValueChange={(v) => setAudience(v as typeof audience)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subscribers & Past Customers ({counts.all})</SelectItem>
                  <SelectItem value="subscribers">Newsletter Subscribers Only ({counts.subscribers})</SelectItem>
                  <SelectItem value="customers">Past Order Customers Only ({counts.customers})</SelectItem>
                  <SelectItem value="custom">Custom / Test Email Addresses</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {audience === "custom" && (
              <div>
                <Label className="text-xs">Recipient Emails (comma-separated)</Label>
                <Input
                  value={customEmails}
                  onChange={(e) => setCustomEmails(e.target.value)}
                  placeholder="umangptl11@gmail.com, prathamsatnam01@gmail.com"
                  className="mt-1 text-xs"
                />
              </div>
            )}

            <div>
              <Label className="text-xs">Email Subject *</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 text-sm" />
            </div>

            <div>
              <Label className="text-xs">Email Heading *</Label>
              <Input value={heading} onChange={(e) => setHeading(e.target.value)} className="mt-1 text-sm" />
            </div>

            <div>
              <Label className="text-xs">Message Body *</Label>
              <Textarea
                rows={6}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="mt-1 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs">Button Label (optional)</Label>
                <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className="mt-1 text-xs" />
              </div>
              <div>
                <Label className="text-xs">Button URL (optional)</Label>
                <Input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} className="mt-1 text-xs" />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={saveTemplates} disabled={saving} variant="outline" className="gap-1.5">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Template
              </Button>
              <Button onClick={sendCampaign} disabled={sending} className="gap-1.5">
                {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Send Promotional Email
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Live Preview */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border bg-muted/30 py-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Eye size={15} className="text-primary" /> Live Email Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="bg-[#f4f1ea] p-4">
            <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-[#e7e1d4] bg-white shadow-sm">
              <div className="h-1 bg-gradient-to-r from-[#0f6b43] via-[#d9a441] to-[#0f6b43]" />
              <div className="bg-gradient-to-br from-[#0f6b43] to-[#0b4a2e] px-5 py-6 text-center text-white">
                <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#ffe08a]">
                  Est. 1992 • Unjha, Gujarat
                </span>
                <p className="mt-2 text-lg font-extrabold">Satnam Singh Chana</p>
                <p className="text-[10px] uppercase tracking-wider text-emerald-100">
                  Quality is our recipe! • Since 1992
                </p>
              </div>
              <div className="p-5">
                <h3 className="text-base font-extrabold text-[#142119]">{heading || "Email Heading"}</h3>
                <div className="my-2.5 h-0.5 w-10 rounded-full bg-[#d9a441]" />
                <div className="space-y-2.5 text-xs leading-relaxed text-[#3d443f]">
                  {bodyText.split(/\n{2,}/).map((p, i) => (
                    <p key={i} className="whitespace-pre-line">{p}</p>
                  ))}
                </div>
                {ctaLabel && (
                  <div className="mt-5 text-center">
                    <span className="inline-block rounded-full bg-[#0f6b43] px-5 py-2 text-xs font-bold text-white">
                      {ctaLabel} →
                    </span>
                  </div>
                )}
              </div>
              <div className="border-t border-[#ebe5d8] bg-[#f9f7f2] px-4 py-3 text-center text-[10px] text-[#666]">
                <p className="font-bold text-[#1f2a24]">SATNAM TRADERS — Satnam Singh Chana</p>
                <p className="mt-0.5">Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170</p>
                <p>📞 +91 88498 66193 | +91 81559 92672 • ✉️ info@satnamsingchana.in</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
