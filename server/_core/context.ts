import type { Request, Response } from "express";
import { parse } from "cookie";
import { SignJWT, jwtVerify } from "jose";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { COOKIE_NAME } from "../../shared/const.js";
import { getSessionCookieOptions } from "./cookies.js";

export interface TrpcContext {
  user: {
    role: "admin" | "user";
    name: string | null;
    email: string | null;
  } | null;
  req: Request;
  res: Response;
}

function sessionKey() {
  const key = process.env.ADMIN_SESSION_SECRET;
  if (key && key.length >= 32 && key !== process.env.ADMIN_ACCESS_KEY)
    return createHmac("sha256", key)
      .update("hub-admin-v2:" + process.env.ADMIN_ACCESS_KEY)
      .digest();
}

const digest = (value: string) => createHash("sha256").update(value).digest();
export async function login(ctx: TrpcContext, value: string) {
  const secret = process.env.ADMIN_ACCESS_KEY;
  const key = sessionKey();
  if (
    !key ||
    !secret ||
    secret.length < 32 ||
    !timingSafeEqual(digest(value), digest(secret))
  )
    return false;
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("ai-automation-hub")
    .setSubject("admin")
    .setAudience("hub-leads")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);
  ctx.res.cookie(COOKIE_NAME, token, {
    ...getSessionCookieOptions(ctx.req),
    maxAge: 3600000,
  });
  return true;
}

export async function createContext({
  req,
  res,
}: Pick<TrpcContext, "req" | "res">): Promise<TrpcContext> {
  res.setHeader("Cache-Control", "private, no-store");
  const ctx: TrpcContext = { user: null, req, res };
  const key = sessionKey();
  const token = parse(req.headers.cookie || "")[COOKIE_NAME];
  if (token && key && (process.env.ADMIN_ACCESS_KEY?.length ?? 0) >= 32) {
    try {
      await jwtVerify(token, key, {
        algorithms: ["HS256"],
        issuer: "ai-automation-hub",
        requiredClaims: ["exp", "iat"],
        subject: "admin",
        audience: "hub-leads",
        maxTokenAge: "1h",
      });
      ctx.user = { role: "admin", name: "Administrator", email: null };
    } catch {
      /* Expired and invalid sessions stay anonymous. */
    }
  }
  return ctx;
}
