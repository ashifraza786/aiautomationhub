import type { Request, RequestHandler } from "express";
import { TRPCError } from "@trpc/server";
import { isIP } from "node:net";

export const headers = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
};

export const protect: RequestHandler = (req, res, next) => {
  res.set(headers);
  if (req.path.startsWith("/api/"))
    res.set("Cache-Control", "private, no-store");
  if (req.method === "POST") {
    const site = req.get("sec-fetch-site");
    const origin = req.get("origin");
    if (
      (site && site !== "same-origin" && site !== "none") ||
      (origin &&
        !["https://" + req.get("host"), "http://" + req.get("host")].includes(
          origin,
        ))
    ) {
      res.status(403).json({ error: "Origin not allowed" });
      return;
    }
    if (!req.is("application/json")) {
      res.status(415).json({ error: "JSON required" });
      return;
    }
  }
  next();
};

// This limit belongs to one process. Use upstream limits across serverless instances.
export function quota(max: number, windowMs: number, capacity = 10000) {
  const counters = new Map<string, { expires: number; hits: number }>();
  return (key: string, now = Date.now()) => {
    let item = counters.get(key);
    if (!item || item.expires <= now) {
      if (counters.size >= capacity) {
        const oldest = counters.entries().next();
        if (oldest.done || oldest.value[1].expires > now) return false;
        counters.delete(oldest.value[0]);
      }
      item = { expires: now + windowMs, hits: 0 };
      counters.delete(key);
      counters.set(key, item);
    }
    if (item.hits >= max) return false;
    item.hits++;
    return true;
  };
}
const budgets = {
  login: quota(8, 15 * 60_000),
  contact: quota(6, 10 * 60_000),
};
export function guard(req: Request, kind: keyof typeof budgets) {
  const forwarded =
    process.env.VERCEL === "1"
      ? req.headers["x-vercel-forwarded-for"]
      : undefined;
  const raw =
    typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "";
  const key = isIP(raw) ? raw : req.socket?.remoteAddress || "unknown";
  if (!budgets[kind](key))
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Too many requests. Please try again later.",
    });
}
