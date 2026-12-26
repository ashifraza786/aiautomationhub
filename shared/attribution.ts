import { z } from "zod";
export const channels = [
  "Tagged",
  "Referral",
  "Direct or unknown",
  "Untracked",
] as const;
export type Channel = (typeof channels)[number];
export type Attribution = {
  landing: string;
  page: string;
  referrer: string;
  source: string;
  medium: string;
  campaign: string;
  channel: Exclude<Channel, "Untracked">;
};
const tag = z
  .string()
  .trim()
  .max(100)
  .regex(/^[\p{L}\p{N} ._+~-]*$/u)
  .catch("");
const path = z
  .string()
  .max(180)
  .regex(/^\/(?!\/)(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]*$/)
  .refine((v) => !/^\/(admin|api|leads)(\/|$)/i.test(v))
  .catch("");
const host = z
  .string()
  .toLowerCase()
  .max(150)
  .regex(/^[a-z0-9.-]+$/)
  .catch("");
const fields = z.object({
  source: tag,
  medium: tag,
  campaign: tag,
  landing: path,
  page: path,
  referrer: host,
});
export function cleanAttribution(data: unknown): Attribution | null {
  const parsed = fields.safeParse(data);
  if (!parsed.success) return null;
  const f = parsed.data;
  if (!Object.values(f).some(Boolean)) return null;
  return {
    ...f,
    channel:
      f.source || f.medium || f.campaign
        ? "Tagged"
        : f.referrer
          ? "Referral"
          : "Direct or unknown",
  };
}
