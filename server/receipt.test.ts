import { it, expect, vi, afterEach, beforeEach } from "vitest";
import { notifyOwner } from "./_core/notification";
const lead = {
  source: "consultation" as const,
  title: "New consultation request",
  content: "PRIVATE",
  recipient: "client@example.test",
};
const send = vi.fn();
beforeEach(() => {
  for (const [k, v] of Object.entries({
    LEAD_CLIENT_ACK: "true",
    LEAD_DASHBOARD_URL: "https://example.test/admin",
    NOTIFY_WEBHOOK_URL: "",
    LEAD_EMAIL_FROM: "sender@example.test",
    LEAD_EMAIL_TO: "owner@example.test",
    RESEND_API_KEY: "dummy",
  }))
    vi.stubEnv(k, v);
  vi.stubGlobal("fetch", send.mockReset().mockResolvedValue({ ok: true }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("keeps recipients separate and never confirms a booking", async () => {
  await notifyOwner(lead);
  expect(send).toHaveBeenCalledTimes(2);
  const [a, b] = send.mock.calls.map((c) => JSON.parse(c[1].body));
  expect(a.text).toContain("https://example.test/admin");
  expect(b.to).toEqual([lead.recipient]);
  expect(b.reply_to).toBe("owner@example.test");
  expect(b.text).toContain("not yet confirmed");
  expect(JSON.stringify([a, b])).not.toContain("PRIVATE");
});
it("uses a stable receipt key and separate sources", async () => {
  vi.spyOn(Date, "now").mockReturnValue(1000);
  for (const source of ["contact", "contact", "consultation"] as const)
    await notifyOwner({ ...lead, source });
  const keys = send.mock.calls.map((c) => c[1].headers["Idempotency-Key"]);
  expect(keys[1]).toBeTruthy();
  expect(keys[1]).toBe(keys[3]);
  expect(keys[1]).not.toBe(keys[5]);
  expect(send.mock.calls[1][1].body).toContain("received your enquiry");
});
it("keeps client receipts off by default", async () => {
  vi.stubEnv("LEAD_CLIENT_ACK", "");
  await notifyOwner(lead);
  expect(send).toHaveBeenCalledOnce();
});
it("isolates provider failures", async () => {
  send
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValueOnce({ ok: false });
  await expect(notifyOwner(lead)).resolves.toBeUndefined();
  expect(send).toHaveBeenCalledTimes(2);
});
it("preserves an existing webhook", async () => {
  vi.stubEnv("NOTIFY_WEBHOOK_URL", "https://example.test/hook");
  await notifyOwner(lead);
  expect(send).toHaveBeenCalledTimes(3);
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    title: lead.title,
    content: lead.content,
  });
});
