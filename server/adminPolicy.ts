import { TRPCError } from "@trpc/server";
import type { IncomingHttpHeaders } from "node:http";

export function requireAdmin(user: unknown) {
  if (!user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (typeof user !== "object" || !("role" in user) || user.role !== "admin")
    throw new TRPCError({ code: "FORBIDDEN" });
}

export function protectRequest(
  headers: IncomingHttpHeaders,
  write: boolean,
  configured: string | undefined,
) {
  const site = headers["sec-fetch-site"];
  const deny = (): never => {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Request origin rejected.",
    });
  };
  if (site !== undefined && site !== "same-origin") deny();
  const expected = configured?.trim();
  if (
    process.env.NODE_ENV === "production" &&
    (!expected || !expected.startsWith("https://"))
  )
    return deny();
  if (headers.origin !== undefined && expected && headers.origin !== expected)
    return deny();
  if (!write) return;
  const origin = headers.origin;
  if (!origin || origin === "null") return deny();
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return deny();
  }
  if (url.origin !== origin || !["http:", "https:"].includes(url.protocol))
    return deny();
  // Modern same-origin browser requests carry Fetch Metadata.
  // Without it, require an explicit trusted origin. Never trust a forwarded host.
  if (expected) {
    if (origin !== expected) return deny();
  } else if (site !== "same-origin") return deny();
}

export function privateResponse(res: {
  setHeader: (key: string, value: string) => unknown;
}) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
}
