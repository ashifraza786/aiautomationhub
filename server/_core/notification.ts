import { createHash } from "node:crypto";
// Optional owner webhook. Never log the enquiry body.

export async function webhook({
  title,
  content,
}: {
  title: string;
  content: string;
}): Promise<void> {
  // Optional: Send to a webhook (e.g. Discord, Slack, Make.com)
  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const result = await fetch(webhookUrl, {
        method: "POST",
        signal: AbortSignal.timeout(4000),
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      if (!result.ok) console.warn("Notification delivery failed");
    } catch {
      console.error("Webhook notification failed");
      // Don't throw — notification failure should not break form submission
    }
  }
}

type Notice = {
  title: string;
  content: string;
  recipient?: string;
  source?: "contact" | "consultation";
};

function dashboard() {
  try {
    const url = new URL(process.env.LEAD_DASHBOARD_URL || "/admin");
    if (
      (url.protocol === "https:" ||
        (url.protocol === "http:" && url.hostname === "localhost")) &&
      !url.username &&
      !url.password &&
      ["/admin", "/leads"].includes(url.pathname)
    )
      return url.origin + url.pathname;
  } catch {}
  return "/admin";
}

async function email(notice: Notice, client: boolean) {
  const {
    RESEND_API_KEY: key,
    LEAD_EMAIL_FROM: from,
    LEAD_EMAIL_TO: owner,
    LEAD_CLIENT_ACK: enabled,
  } = process.env;
  if (client && (enabled !== "true" || !notice.recipient || !notice.source))
    return;
  if (!key && !from && !owner && enabled !== "true") return;
  const to = client ? notice.recipient : owner;
  if (!key || !from || !to || (client && !owner))
    throw Error("Incomplete email settings");
  const consult = notice.source === "consultation";
  const subject = client
    ? consult
      ? "We received your consultation request"
      : "We received your enquiry"
    : notice.title;
  const message = consult
    ? "Thanks for requesting a free consultation. We will review your project and contact you to agree on a meeting time. Your preferred time is not yet confirmed."
    : "Thanks for contacting AI Automation Hub. We will review your enquiry and follow up using the contact details you provided.";
  const text = client
    ? [
        message,
        "You can reply to this email to add details. Please leave out passwords and confidential records.",
        "If you did not submit this request, you can ignore this email.",
        "AI Automation Hub",
      ].join("\n\n")
    : [
        notice.title,
        "A new lead is saved. Sign in to review the request and update its status.",
        dashboard(),
      ].join("\n\n");
  const headers: Record<string, string> = {
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  // Same receipt per address, source and UTC hour. Each lead still gets its own owner alert.
  if (client)
    headers["Idempotency-Key"] =
      "receipt-" +
      createHash("sha256")
        .update(
          JSON.stringify([
            from,
            to.toLowerCase(),
            owner,
            notice.source,
            Math.floor(Date.now() / 3600000),
          ]),
        )
        .digest("hex");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(4000),
    redirect: "error",
    body: JSON.stringify({
      from,
      to: [client ? to.toLowerCase() : to],
      subject,
      text,
      ...(client ? { reply_to: owner } : {}),
    }),
  });
  if (!res.ok) throw Error("Mail declined");
}
export async function notifyOwner(notice: Notice) {
  const delivery = await Promise.allSettled([
    webhook(notice),
    email(notice, false),
    email(notice, true),
  ]);
  delivery.forEach((result, i) => {
    if (result.status === "rejected")
      console.warn(
        ["Webhook", "Owner email", "Client receipt"][i] +
          " unavailable. Lead saved.",
      );
  });
}
