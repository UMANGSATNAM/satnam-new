import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendNewsletterNotification } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email } = body;
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }
  let isNew = false;
  try {
    const existing = await db.newsletterSubscriber.findUnique({ where: { email } });
    if (!existing) {
      await db.newsletterSubscriber.create({ data: { email } });
      isNew = true;
    }
  } catch {
    // already subscribed
  }
  if (isNew) {
    sendNewsletterNotification(email).catch((e) =>
      console.error("Newsletter alert error:", e)
    );
  }
  return NextResponse.json({ success: true });
}
