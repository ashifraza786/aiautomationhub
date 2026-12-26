import { cleanAttribution } from "../../../shared/attribution";

// Capture the first page of this document, including before SPA navigation.
function firstVisit() {
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(
      performance.getEntriesByType("navigation")[0]?.name ||
        window.location.href,
    );
    let referrer = "";
    try {
      const from = new URL(document.referrer);
      if (/^https?:$/.test(from.protocol) && from.hostname !== url.hostname)
        referrer = from.hostname;
    } catch {
      /* No usable referrer */
    }
    return {
      landing: url.pathname,
      referrer,
      source: url.searchParams.get("utm_source"),
      medium: url.searchParams.get("utm_medium"),
      campaign: url.searchParams.get("utm_campaign"),
    };
  } catch {
    return null;
  }
}
const visit = firstVisit();
export function withEnquirySource<T extends object>(
  payload: T,
  allowed: boolean,
) {
  return {
    ...payload,
    attribution:
      allowed && visit
        ? cleanAttribution({ ...visit, page: window.location.pathname })
        : null,
  };
}
