import { it, expect, vi, afterEach } from "vitest";
import { quota, guard } from "./_core/security";
import { createContext, login, type TrpcContext } from "./_core/context";
import { COOKIE_NAME } from "../shared/const";
import type { Request } from "express";
afterEach(() => {
  vi.unstubAllEnvs();
});
it("counts each attempt and expires fixed windows", () => {
  const allow = quota(2, 100, 2);
  expect([
    allow("one", 0),
    allow("one", 1),
    allow("one", 2),
    allow("two", 3),
    allow("three", 4),
    allow("three", 100),
  ]).toEqual([true, true, false, true, false, true]);
});
it("keeps login and enquiry budgets separate", () => {
  const req = {
    headers: {},
    socket: { remoteAddress: "192.0.2.22" },
  } as Request;
  for (let i = 0; i < 6; i++) guard(req, "contact");
  expect(() => guard(req, "contact")).toThrow("Too many requests");
  for (let i = 0; i < 8; i++) guard(req, "login");
  expect(() => guard(req, "login")).toThrow("Too many requests");
});
it("requires distinct secrets and invalidates sessions on key rotation", async () => {
  const access = "a".repeat(40);
  vi.stubEnv("ADMIN_ACCESS_KEY", access);
  vi.stubEnv("ADMIN_SESSION_SECRET", access);
  const cookie = vi.fn();
  const ctx = {
    req: { headers: { cookie: "" }, protocol: "https" },
    res: { cookie, setHeader: vi.fn() },
  } as unknown as TrpcContext;
  expect(await login(ctx, access)).toBe(false);
  vi.stubEnv("ADMIN_SESSION_SECRET", "b".repeat(40));
  expect(await login(ctx, "wrong")).toBe(false);
  expect(await login(ctx, access)).toBe(true);
  expect(cookie.mock.calls[0][2]).toMatchObject({
    secure: true,
    httpOnly: true,
    maxAge: 3600000,
  });
  ctx.req.headers.cookie = COOKIE_NAME + "=" + cookie.mock.calls[0][1];
  expect((await createContext(ctx)).user?.role).toBe("admin");
  vi.stubEnv("ADMIN_ACCESS_KEY", "c".repeat(40));
  expect((await createContext(ctx)).user).toBeNull();
});
