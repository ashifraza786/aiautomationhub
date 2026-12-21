import { afterEach, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { notifyOwner } from "./_core/notification";
import { updateLeadStatus, getContactSubmissions } from "./db";
vi.mock("./db", () => ({
  updateLeadStatus: vi.fn(),
  getContactSubmissions: vi.fn(),
}));
const caller = (role: "admin" | "user") =>
  appRouter.createCaller({
    req: { headers: {}, socket: { remoteAddress: "192.0.2.40" } },
    user: { role, name: "Sample", email: null },
  } as TrpcContext).contact;
const change = { id: 1, previous: "new", status: "contacted" } as const;
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("rejects non-admin status changes", async () => {
  await expect(caller("user").setStatus(change)).rejects.toMatchObject({
    code: "FORBIDDEN",
  });
  expect(updateLeadStatus).not.toHaveBeenCalled();
});
it("reports a stale update", async () => {
  await expect(caller("admin").setStatus(change)).rejects.toMatchObject({
    code: "CONFLICT",
  });
  expect(updateLeadStatus).toHaveBeenCalledWith(1, "new", "contacted");
});
it("passes both filters to the database", async () => {
  const filters = {
    page: 2,
    limit: 20,
    status: "new",
    source: "consultation",
  } as const;
  await caller("admin").getLeads(filters);
  expect(getContactSubmissions).toHaveBeenCalledWith(filters);
});
it("rejects invalid phone numbers", async () => {
  await expect(
    caller("user").submitForm({
      fullName: "Demo",
      phone: "abcdef",
      email: "demo@example.test",
      requirements: "Demo test",
    }),
  ).rejects.toMatchObject({ code: "BAD_REQUEST" });
});
it("sends a minimal owner alert without enquiry details", async () => {
  vi.stubEnv("NOTIFY_WEBHOOK_URL", "");
  vi.stubEnv("RESEND_API_KEY", "dummy");
  vi.stubEnv("LEAD_EMAIL_FROM", "test@example.test");
  vi.stubEnv("LEAD_EMAIL_TO", "owner@example.test");
  const send = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", send);
  await notifyOwner({
    title: "New consultation request",
    content: "private enquiry",
  });
  expect(send).toHaveBeenCalledOnce();
  expect(send.mock.calls[0][1].body).not.toContain("private enquiry");
  expect(JSON.parse(send.mock.calls[0][1].body).to).toEqual([
    "owner@example.test",
  ]);
});
