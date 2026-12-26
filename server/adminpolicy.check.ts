import { test } from "node:test";
import assert from "node:assert/strict";
import {
  privateResponse,
  protectRequest,
  requireAdmin,
} from "./adminPolicy.js";
const origin = "https://admin.example.org";
const browser = { origin, "sec-fetch-site": "same-origin" };
test("Only the admin role passes", () => {
  assert.throws(() => requireAdmin(null), { code: "UNAUTHORIZED" });
  for (const role of ["user", "Admin", "", undefined])
    assert.throws(() => requireAdmin({ role }), { code: "FORBIDDEN" });
  requireAdmin({ role: "admin" });
});
test("Reads permit missing metadata and reject foreign browser requests", () => {
  protectRequest({}, false, undefined);
  for (const site of ["cross-site", "same-site", "none"])
    assert.throws(
      () => protectRequest({ "sec-fetch-site": site }, false, undefined),
      { code: "FORBIDDEN" },
    );
});
test("Writes require an origin and same-origin evidence", () => {
  protectRequest(browser, true, undefined);
  protectRequest({ origin }, true, origin);
  for (const headers of [
    {},
    { origin },
    { ...browser, origin: "null" },
    { ...browser, origin: "" },
    { ...browser, origin: "invalid" },
    { ...browser, "sec-fetch-site": "same-site" },
  ])
    assert.throws(() => protectRequest(headers, true, undefined), {
      code: "FORBIDDEN",
    });
  assert.throws(() => protectRequest(browser, true, "https://example.org"), {
    code: "FORBIDDEN",
  });
});
test("Private responses cannot be cached", () => {
  const headers = new Map<string, string>();
  privateResponse({ setHeader: (k, v) => headers.set(k, v) });
  assert.equal(headers.get("Cache-Control"), "private, no-store");
  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
});
