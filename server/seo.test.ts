import { it, expect } from "vitest";
import { siteOrigin, pages, head, publicPaths } from "../shared/seo";
const origin = siteOrigin();
it("generates unique titles and descriptions", () => {
  for (const field of ["title", "description"] as const)
    expect(new Set(publicPaths.map((p) => pages[p][field])).size).toBe(
      publicPaths.length,
    );
});
it("excludes private, draft and unknown URLs", () => {
  for (const path of [
    "/privacy-policy",
    "/terms-and-conditions",
    "/leads",
    "/404",
    "/unlisted",
    "/__proto__",
  ]) {
    expect(publicPaths).not.toContain(path);
    expect(head(path, origin)).toContain("noindex");
    expect(head(path, origin)).not.toContain("canonical");
  }
});
it("disables indexing for preview builds", () => {
  for (const path of publicPaths)
    expect(head(path, origin, true)).toContain("noindex");
});
it("generates valid structured data and canonical links", () => {
  for (const path of publicPaths) {
    const html = head(path, origin);
    expect(html).toContain('rel="canonical" href="' + origin + path + '"');
    const data = JSON.parse(
      html.split('application/ld+json">')[1].split("</script>")[0],
    );
    expect(
      data["@graph"].some(
        (item: { url: string }) => item.url === origin + path,
      ),
    ).toBe(true);
  }
});
it("rejects non-HTTPS origins and paths", () => {
  for (const url of ["http://example.org", "https://example.org/staging"])
    expect(() => siteOrigin(url)).toThrow();
});
