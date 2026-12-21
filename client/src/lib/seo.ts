import { useEffect } from "react";
import { useLocation } from "wouter";
import { head, siteOrigin, indexable } from "@shared/seo";
const origin = siteOrigin(import.meta.env.VITE_SITE_URL);
const preview = !!import.meta.env.VITE_HUB_PREVIEW;
type Payload = Record<string, unknown>;
type Tracker = { track: (map: (data: Payload) => Payload) => unknown };
let loading: Promise<Tracker | undefined> | undefined;
function load() {
  const {
    VITE_ANALYTICS_SCRIPT_URL: url,
    VITE_ANALYTICS_ENDPOINT: endpoint,
    VITE_ANALYTICS_WEBSITE_ID: id,
  } = import.meta.env;
  const src = url || (endpoint ? endpoint.replace(/\/$/, "") + "/umami" : "");
  if (!id || !src || !src.startsWith("https://")) return;
  return (loading ??= new Promise<Tracker | undefined>((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.dataset.websiteId = id;
    script.dataset.autoTrack = "false";
    script.referrerPolicy = "no-referrer";
    script.onload = () =>
      resolve((window as Window & { umami?: Tracker }).umami);
    script.onerror = () => resolve(undefined);
    document.head.append(script);
  }));
}
export function measure(
  event?:
    | "contact_saved"
    | "consultation_saved"
    | "whatsapp_click"
    | "consultation_click",
) {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (
    preview ||
    location.origin !== origin ||
    !indexable(path) ||
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    return;
  const title = document.title;
  void load()
    ?.then((t) =>
      t?.track((data) => ({
        ...data,
        url: path,
        title,
        referrer: "",
        ...(event ? { name: event } : {}),
      })),
    )
    .catch(() => {});
}
export function RouteHead() {
  const [route] = useLocation();
  useEffect(() => {
    const path = route.replace(/\/+$/, "") || "/";
    document.head.querySelectorAll("[data-hub]").forEach((el) => el.remove());
    document.head.insertAdjacentHTML("beforeend", head(path, origin, preview));
    measure();
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link) return;
      if (link.hostname === "wa.me") measure("whatsapp_click");
      else if (
        link.origin === location.origin &&
        link.pathname === "/start-project"
      )
        measure("consultation_click");
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [route]);
  return null;
}
