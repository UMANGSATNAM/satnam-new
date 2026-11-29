import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import type { Order } from "./types";

// Cache transporter keyed by user+pass so changing settings in admin picks up
let cachedTransporter: { key: string; transporter: nodemailer.Transporter } | null = null;

function isPlaceholder(v: string) {
  return !v || v.includes("yourgmail") || v.includes("your-16-char") || v.includes("xxxx");
}

/**
 * Build a nodemailer transporter from DB-stored Gmail credentials (with env fallback).
 * Returns null if not configured.
 */
async function getTransporter(): Promise<nodemailer.Transporter | null> {
  const settings = await getSettings();
  const user = settings.gmailUser;
  const pass = settings.gmailAppPassword;
  if (isPlaceholder(user) || isPlaceholder(pass)) {
    return null;
  }
  const isGmail = user.toLowerCase().endsWith("@gmail.com");
  const smtpHost = process.env.SMTP_HOST || "smtp.hostinger.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const cacheKey = `${user}:${pass}:${isGmail ? "gmail" : smtpHost}:${smtpPort}`;
  if (cachedTransporter && cachedTransporter.key === cacheKey) {
    return cachedTransporter.transporter;
  }
  const t = isGmail
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      })
    : nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user, pass },
      });
  cachedTransporter = { key: cacheKey, transporter: t };
  return t;
}

/** Check whether Gmail SMTP is fully configured (DB or env). */
export async function isEmailConfigured(): Promise<boolean> {
  const settings = await getSettings();
  return !isPlaceholder(settings.gmailUser) && !isPlaceholder(settings.gmailAppPassword);
}

function orderItemsHtml(order: Order): string {
  return order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${item.image ? `<img src="${item.image}" alt="${item.name}" width="48" height="48" style="border-radius:6px;object-fit:cover;" />` : ""}
            <div>
              <div style="font-weight:600;color:#1a1a1a;">${item.name}</div>
              ${item.weight ? `<div style="font-size:12px;color:#888;">${item.weight}</div>` : ""}
            </div>
          </div>
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">₹${item.total.toFixed(0)}</td>
      </tr>`
    )
    .join("");
}

function baseTemplate(title: string, content: string, brandName: string, tagline: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1ea;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f1ea;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e1d4;box-shadow:0 6px 24px rgba(15,45,30,0.06);">
          <!-- Gold top accent -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#0f6b43,#d9a441,#0f6b43);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#0f6b43 0%,#0b4a2e 100%);padding:28px 24px;">
              <div style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:rgba(255,255,255,0.14);color:#ffe08a;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;margin-bottom:8px;">
                Est. 1992 • Unjha, Gujarat
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:800;letter-spacing:0.3px;">${brandName}</h1>
              <p style="margin:6px 0 0;color:#d8f3dc;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;">${tagline}</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:28px 28px 24px;color:#232a25;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#f9f7f2;padding:20px 24px;border-top:1px solid #ebe5d8;">
              <p style="margin:0;color:#1f2a24;font-size:12px;font-weight:700;">SATNAM TRADERS — ${brandName}</p>
              <p style="margin:4px 0 0;color:#666;font-size:11px;line-height:1.5;">
                Zavori Paru, Behind LIC Office, Station Road, Unjha, Gujarat - 384170<br>
                📞 +91 88498 66193 | +91 81559 92672 &nbsp;•&nbsp; ✉️ info@satnamsingchana.in<br>
                🌐 <a href="https://www.satnamsingchana.in" style="color:#0f6b43;text-decoration:none;font-weight:600;">www.satnamsingchana.in</a>
              </p>
              <p style="margin:10px 0 0;color:#999;font-size:10px;">© ${new Date().getFullYear()} ${brandName}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendOrderConfirmationEmail(order: Order): Promise<boolean> {
  const t = await getTransporter();
  if (!t) {
    console.log("[email] Gmail not configured, skipping order confirmation email for", order.orderNumber);
    return false;
  }
  const settings = await getSettings();
  const content = `
    <h2 style="margin:0 0 8px;color:#1a1a1a;">Thank you for your order, ${order.customerName}! 🎉</h2>
    <p style="margin:0 0 20px;color:#555;">Your order has been confirmed and is being processed. Here are the details:</p>

    <div style="background:#f9f7f2;border-radius:8px;padding:16px;margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <span style="color:#888;font-size:13px;">Order Number</span>
        <span style="font-weight:700;color:#2d6a4f;">${order.orderNumber}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <span style="color:#888;font-size:13px;">Order Date</span>
        <span style="color:#1a1a1a;font-size:13px;">${new Date(order.createdAt).toLocaleString("en-IN")}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <span style="color:#888;font-size:13px;">Payment Status</span>
        <span style="color:${order.paymentStatus === "PAID" ? "#2d6a4f" : "#b8860b"};font-weight:600;font-size:13px;">${order.paymentStatus}</span>
      </div>
      <div style="display:flex;justify-content:space-between;">
        <span style="color:#888;font-size:13px;">Order Status</span>
        <span style="color:#1a1a1a;font-size:13px;">${order.status}</span>
      </div>
    </div>

    <h3 style="margin:0 0 12px;color:#1a1a1a;font-size:16px;">Order Summary</h3>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
      <thead>
        <tr style="background:#f9f7f2;">
          <th style="padding:10px;text-align:left;font-size:12px;color:#888;text-transform:uppercase;">Product</th>
          <th style="padding:10px;text-align:center;font-size:12px;color:#888;text-transform:uppercase;">Qty</th>
          <th style="padding:10px;text-align:right;font-size:12px;color:#888;text-transform:uppercase;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${orderItemsHtml(order)}
      </tbody>
    </table>

    <div style="background:#f9f7f2;border-radius:8px;padding:16px;margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
        <span style="color:#555;font-size:13px;">Subtotal</span>
        <span style="color:#1a1a1a;">₹${order.subtotal.toFixed(0)}</span>
      </div>
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;font-size:13px;">Discount${order.couponCode ? ` (${order.couponCode})` : ""}</span><span style="color:#2d6a4f;">-₹${order.discount.toFixed(0)}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
        <span style="color:#555;font-size:13px;">Shipping</span>
        <span style="color:#1a1a1a;">${order.shipping === 0 ? "FREE" : "₹" + order.shipping.toFixed(0)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:2px solid #2d6a4f;margin-top:6px;">
        <span style="font-weight:700;color:#1a1a1a;">Total Paid</span>
        <span style="font-weight:700;color:#2d6a4f;font-size:18px;">₹${order.total.toFixed(0)}</span>
      </div>
    </div>

    <h3 style="margin:0 0 12px;color:#1a1a1a;font-size:16px;">Shipping Address</h3>
    <div style="background:#f9f7f2;border-radius:8px;padding:16px;margin-bottom:20px;color:#555;font-size:14px;line-height:1.6;">
      <strong style="color:#1a1a1a;">${order.customerName}</strong><br>
      ${order.address}<br>
      ${order.city}, ${order.state} - ${order.pincode}<br>
      📞 ${order.phone}<br>
      ✉️ ${order.email}
    </div>

    <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:12px 16px;border-radius:6px;margin-bottom:8px;">
      <p style="margin:0;color:#92400e;font-size:13px;">📦 Your order will be shipped within 1-2 business days and delivered in 3-7 days. You'll receive tracking updates via email.</p>
    </div>

    <p style="margin:24px 0 0;color:#888;font-size:13px;text-align:center;">Questions? Reply to this email or contact us at ${settings.email}</p>
  `;
  const html = baseTemplate(`Order Confirmed - ${order.orderNumber}`, content, settings.brandName, settings.tagline);

  try {
    await t.sendMail({
      from: `"${settings.brandName}" <${settings.gmailUser || process.env.GMAIL_USER}>`,
      to: order.email,
      subject: `✅ Order Confirmed — ${order.orderNumber} | ${settings.brandName}`,
      html,
    });
    console.log("[email] Order confirmation sent to", order.email);
    return true;
  } catch (e) {
    console.error("[email] Failed to send confirmation:", e);
    return false;
  }
}

export async function sendAdminOrderNotification(order: Order): Promise<boolean> {
  const t = await getTransporter();
  if (!t) {
    console.log("[email] Gmail not configured, skipping admin notification for", order.orderNumber);
    return false;
  }
  const settings = await getSettings();
  const content = `
    <h2 style="margin:0 0 8px;color:#1a1a1a;">🛎️ New Order Received!</h2>
    <p style="margin:0 0 20px;color:#555;">A new order has been placed on your store.</p>

    <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
      <p style="margin:0;color:#92400e;font-size:14px;"><strong>Order:</strong> ${order.orderNumber} &nbsp;|&nbsp; <strong>Total:</strong> ₹${order.total.toFixed(0)} &nbsp;|&nbsp; <strong>Payment:</strong> ${order.paymentStatus}</p>
    </div>

    <h3 style="margin:0 0 12px;color:#1a1a1a;font-size:16px;">Customer Details</h3>
    <div style="background:#f9f7f2;border-radius:8px;padding:16px;margin-bottom:20px;color:#555;font-size:14px;line-height:1.7;">
      <strong style="color:#1a1a1a;">${order.customerName}</strong><br>
      📞 ${order.phone}<br>
      ✉️ ${order.email}<br>
      📍 ${order.address}, ${order.city}, ${order.state} - ${order.pincode}
      ${order.notes ? `<br><br><em>Notes: ${order.notes}</em>` : ""}
    </div>

    <h3 style="margin:0 0 12px;color:#1a1a1a;font-size:16px;">Items Ordered</h3>
    <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
      <thead>
        <tr style="background:#f9f7f2;">
          <th style="padding:10px;text-align:left;font-size:12px;color:#888;text-transform:uppercase;">Product</th>
          <th style="padding:10px;text-align:center;font-size:12px;color:#888;text-transform:uppercase;">Qty</th>
          <th style="padding:10px;text-align:right;font-size:12px;color:#888;text-transform:uppercase;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${orderItemsHtml(order)}
      </tbody>
    </table>

    <div style="background:#f9f7f2;border-radius:8px;padding:16px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;font-size:13px;">Subtotal</span><span>₹${order.subtotal.toFixed(0)}</span></div>
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;font-size:13px;">Discount</span><span style="color:#2d6a4f;">-₹${order.discount.toFixed(0)}</span></div>` : ""}
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="color:#555;font-size:13px;">Shipping</span><span>${order.shipping === 0 ? "FREE" : "₹" + order.shipping.toFixed(0)}</span></div>
      <div style="display:flex;justify-content:space-between;padding-top:10px;border-top:2px solid #2d6a4f;margin-top:6px;"><strong>Total</strong><strong style="color:#2d6a4f;font-size:18px;">₹${order.total.toFixed(0)}</strong></div>
    </div>

    <p style="margin:20px 0 0;color:#888;font-size:13px;">Payment ID: ${order.razorpayPaymentId || "N/A"} | Order ID: ${order.razorpayOrderId || "N/A"}</p>
  `;
  const html = baseTemplate(`New Order — ${order.orderNumber}`, content, settings.brandName, settings.tagline);

  try {
    await t.sendMail({
      from: `"${settings.brandName}" <${settings.gmailUser || process.env.GMAIL_USER}>`,
      to: settings.storeNotifyEmail || process.env.STORE_NOTIFY_EMAIL,
      subject: `🛎️ New Order ${order.orderNumber} — ₹${order.total.toFixed(0)} | ${settings.brandName}`,
      html,
    });
    console.log("[email] Admin notification sent for", order.orderNumber);
    return true;
  } catch (e) {
    console.error("[email] Failed to send admin notification:", e);
    return false;
  }
}

export async function sendContactEmail(name: string, email: string, phone: string, subject: string, message: string): Promise<boolean> {
  const t = await getTransporter();
  if (!t) return false;
  const settings = await getSettings();
  const content = `
    <h2 style="margin:0 0 8px;color:#1a1a1a;">📬 New Contact Message</h2>
    <div style="background:#f9f7f2;border-radius:8px;padding:16px;margin:20px 0;color:#555;font-size:14px;line-height:1.7;">
      <strong style="color:#1a1a1a;">${name}</strong><br>
      ✉️ ${email}<br>
      📞 ${phone || "N/A"}<br>
      <strong>Subject:</strong> ${subject}
    </div>
    <p style="color:#555;font-size:14px;line-height:1.7;">${message}</p>
  `;
  const html = baseTemplate(`Contact: ${subject}`, content, settings.brandName, settings.tagline);
  try {
    await t.sendMail({
      from: `"${settings.brandName}" <${settings.gmailUser || process.env.GMAIL_USER}>`,
      to: settings.storeNotifyEmail || process.env.STORE_NOTIFY_EMAIL,
      replyTo: email,
      subject: `📬 Contact: ${subject}`,
      html,
    });
    return true;
  } catch (e) {
    console.error("[email] Failed contact email:", e);
    return false;
  }
}

export async function sendNewsletterNotification(subscriberEmail: string): Promise<boolean> {
  const t = await getTransporter();
  if (!t) return false;
  const settings = await getSettings();
  const target = settings.storeNotifyEmail || process.env.STORE_NOTIFY_EMAIL;
  if (!target) return false;
  const content = `
    <h2 style="margin:0 0 8px;color:#1a1a1a;">🆕 New Newsletter / Offer Signup</h2>
    <p style="margin:0 0 16px;color:#555;">A new visitor has signed up on your store:</p>
    <div style="background:#f9f7f2;border-radius:8px;padding:16px;color:#1a1a1a;font-size:15px;">
      ✉️ <strong>${subscriberEmail}</strong>
    </div>
    <p style="margin:16px 0 0;color:#888;font-size:12px;">Signed up at: ${new Date().toLocaleString("en-IN")}</p>
  `;
  const html = baseTemplate("New Signup Alert", content, settings.brandName, settings.tagline);
  try {
    await t.sendMail({
      from: `"${settings.brandName}" <${settings.gmailUser || process.env.GMAIL_USER}>`,
      to: target,
      subject: `🆕 New Signup: ${subscriberEmail} | ${settings.brandName}`,
      html,
    });
    return true;
  } catch (e) {
    console.error("[email] Failed newsletter signup alert:", e);
    return false;
  }
}

export async function sendPromotionalEmail(params: {
  recipients: string[];
  subject: string;
  heading: string;
  bodyText: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): Promise<{ ok: boolean; sent: number; failed: number; error?: string }> {
  const t = await getTransporter();
  if (!t) {
    return { ok: false, sent: 0, failed: params.recipients.length, error: "SMTP not configured. Save your Hostinger mailbox password in Admin Settings." };
  }
  const settings = await getSettings();
  const safeBody = params.bodyText
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;color:#3d443f;font-size:14px;line-height:1.7;">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
  const ctaHtml =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:24px 0 8px;text-align:center;">
          <a href="${params.ctaUrl}" style="display:inline-block;background:linear-gradient(135deg,#0f6b43,#0b4a2e);color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">
            ${params.ctaLabel} →
          </a>
        </div>`
      : "";

  const content = `
    <h2 style="margin:0 0 12px;color:#142119;font-size:22px;font-weight:800;line-height:1.25;">${params.heading}</h2>
    <div style="height:3px;width:48px;background-color:#d9a441;border-radius:99px;margin-bottom:18px;"></div>
    ${safeBody}
    ${ctaHtml}
  `;
  const html = baseTemplate(params.subject, content, settings.brandName, settings.tagline);
  const from = `"${settings.brandName}" <${settings.gmailUser || process.env.GMAIL_USER}>`;

  let sent = 0;
  let failed = 0;
  for (const to of params.recipients) {
    try {
      await t.sendMail({ from, to, subject: params.subject, html });
      sent++;
    } catch (e) {
      console.error("[email] Promo send failed for", to, e);
      failed++;
    }
  }
  return { ok: sent > 0, sent, failed };
}

/**
 * Send a test email to verify the SMTP configuration.
 * Returns { ok, message }.
 */
export async function sendTestEmail(toEmail?: string): Promise<{ ok: boolean; message: string }> {
  const settings = await getSettings();
  const t = await getTransporter();
  if (!t) {
    return {
      ok: false,
      message: "Gmail credentials are not configured. Enter your Gmail address and 16-character App Password.",
    };
  }
  const target = toEmail || settings.storeNotifyEmail || settings.gmailUser;
  if (!target) {
    return { ok: false, message: "No recipient email. Set a 'Store Notification Email' first." };
  }
  const content = `
    <h2 style="margin:0 0 8px;color:#1a1a1a;">📧 Test Email from ${settings.brandName}</h2>
    <p style="margin:0 0 20px;color:#555;">This is a test email to confirm your Gmail SMTP configuration is working correctly.</p>
    <div style="background:#ecfdf5;border-left:4px solid #10b981;padding:12px 16px;border-radius:6px;margin-bottom:20px;">
      <p style="margin:0;color:#065f46;font-size:14px;"><strong>✅ Success!</strong> Your email integration is properly configured.</p>
      <p style="margin:6px 0 0;color:#065f46;font-size:13px;">Order confirmation emails will be sent to customers, and order notifications will be sent to <strong>${settings.storeNotifyEmail || settings.gmailUser}</strong>.</p>
    </div>
    <p style="margin:0;color:#888;font-size:13px;">Sent at: ${new Date().toLocaleString("en-IN")}</p>
  `;
  const html = baseTemplate("Test Email — SMTP Configuration", content, settings.brandName, settings.tagline);
  try {
    await t.sendMail({
      from: `"${settings.brandName}" <${settings.gmailUser}>`,
      to: target,
      subject: `✅ Test Email — ${settings.brandName} SMTP Config`,
      html,
    });
    return { ok: true, message: `✅ Test email sent successfully to ${target}! Check the inbox.` };
  } catch (e) {
    const msg = (e as Error).message || String(e);
    console.error("[email] Test email failed:", e);
    return { ok: false, message: `❌ ${msg}` };
  }
}
