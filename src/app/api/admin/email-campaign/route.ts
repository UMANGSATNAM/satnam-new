import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminFromRequest } from "@/lib/auth";
import { sendPromotionalEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

const TEMPLATE_KEYS = [
  "promoSubject",
  "promoHeading",
  "promoBody",
  "promoCtaLabel",
  "promoCtaUrl",
];

export async function GET() {
  const admin = await getAdminFromRequest();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [subscribers, orders, settingsRows] = await Promise.all([
    db.newsletterSubscriber.findMany({ select: { email: true } }),
    db.order.findMany({ select: { email: true } }),
    db.setting.findMany({ where: { key: { in: TEMPLATE_KEYS } } }),
  ]);

  const subEmails = new Set(
    subscribers.map((s) => s.email.trim().toLowerCase()).filter((e) => e.includes("@"))
  );
  const custEmails = new Set(
    orders
      .map((o) => o.email.trim().toLowerCase())
      .filter((e) => e.includes("@") && !e.endsWith("@whatsapp.satnam.com"))
  );
  const allEmails = new Set([...subEmails, ...custEmails]);

  const templates: Record<string, string> = {};
  for (const r of settingsRows) templates[r.key] = r.value;

  return NextResponse.json({
    counts: {
      subscribers: subEmails.size,
      customers: custEmails.size,
      all: allEmails.size,
    },
    templates,
  });
}

export async function POST(req: NextRequest) {
  const admin = await getAdminFromRequest();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { action } = body;

  if (action === "save-templates") {
    const { templates } = body as { templates: Record<string, string> };
    for (const key of TEMPLATE_KEYS) {
      if (typeof templates?.[key] === "string") {
        await db.setting.upsert({
          where: { key },
          update: { value: templates[key] },
          create: { key, value: templates[key] },
        });
      }
    }
    return NextResponse.json({ ok: true, message: "Templates saved!" });
  }

  if (action === "send-campaign") {
    const { audience, customEmails, subject, heading, bodyText, ctaLabel, ctaUrl } = body;
    if (!subject || !heading || !bodyText) {
      return NextResponse.json({ error: "Subject, Heading, and Message Body are required." }, { status: 400 });
    }

    let recipients: string[] = [];
    if (audience === "custom") {
      recipients = String(customEmails || "")
        .split(/[,;\n]+/)
        .map((e) => e.trim())
        .filter((e) => e.includes("@"));
    } else {
      const [subscribers, orders] = await Promise.all([
        audience === "subscribers" || audience === "all"
          ? db.newsletterSubscriber.findMany({ select: { email: true } })
          : Promise.resolve([]),
        audience === "customers" || audience === "all"
          ? db.order.findMany({ select: { email: true } })
          : Promise.resolve([]),
      ]);
      const set = new Set<string>();
      for (const s of subscribers) {
        const e = s.email.trim().toLowerCase();
        if (e.includes("@")) set.add(e);
      }
      for (const o of orders) {
        const e = o.email.trim().toLowerCase();
        if (e.includes("@") && !e.endsWith("@whatsapp.satnam.com")) set.add(e);
      }
      recipients = Array.from(set);
    }

    if (recipients.length === 0) {
      return NextResponse.json({ error: "No valid recipient emails found for this audience." }, { status: 400 });
    }

    const result = await sendPromotionalEmail({
      recipients,
      subject,
      heading,
      bodyText,
      ctaLabel,
      ctaUrl,
    });

    if (!result.ok && result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      sent: result.sent,
      failed: result.failed,
      total: recipients.length,
      message: `Sent ${result.sent} of ${recipients.length} emails${result.failed ? ` (${result.failed} failed)` : ""}.`,
    });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
