import { z } from "zod";
export const teamSizes = [
  "Unknown",
  "1–10",
  "11–50",
  "51–200",
  "201–500",
  "501–1000",
  "1001+",
] as const;
export const siteStates = [
  "Not reviewed",
  "No website found",
  "Reviewed",
] as const;
export const companyBrief = z.object({
  categories: z
    .string()
    .max(400)
    .refine((value) => {
      const tags = value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      return tags.length <= 8 && tags.every((t) => t.length <= 48);
    }, "Use up to eight categories of 48 characters each.")
    .transform((value) => {
      const seen = new Set<string>();
      return value
        .split(",")
        .map((t) => t.trim())
        .filter((t) => {
          const key = t.toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join(", ");
    })
    .optional(),
  size: z.enum(teamSizes),
  model: z.enum(["Unknown", "B2B", "B2C", "Both", "Other"]),
  location: z.string().trim().max(160),
  summary: z.string().trim().max(2000),
  siteState: z.enum(siteStates),
  reviewedOn: z.union([z.literal(""), z.iso.date()]),
  siteNotes: z.string().trim().max(2000),
  tools: z.string().trim().max(500),
  notes: z.string().trim().max(3000),
});
export type CompanyBrief = z.infer<typeof companyBrief>;
export const emptyBrief: CompanyBrief = {
  size: "Unknown",
  model: "Unknown",
  location: "",
  summary: "",
  siteState: "Not reviewed",
  reviewedOn: "",
  siteNotes: "",
  tools: "",
  notes: "",
};
