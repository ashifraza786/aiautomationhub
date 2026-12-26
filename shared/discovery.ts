import { z } from "zod";

export const statuses = [
  "Scheduled",
  "Confirmed",
  "Completed",
  "No-show",
  "Cancelled",
] as const;
export const feasibility = [
  "Not assessed",
  "Feasible",
  "Needs review",
  "Blocked",
] as const;
export const modes = ["Video call", "Phone", "In person"] as const;
export const brief = z.object({
  title: z.string().trim().min(1).max(160),
  status: z.enum(statuses),
  mode: z.enum(modes),
  duration: z.number().int().min(5).max(480),
  location: z.string().trim().max(500),
  participants: z.string().trim().max(600),
  goal: z.string().trim().max(2000),
  workflow: z.string().trim().max(2000),
  requirements: z.string().trim().max(4000),
  budget: z.string().trim().max(500),
  timeline: z.string().trim().max(500),
  feasibility: z.enum(feasibility),
  risks: z.string().trim().max(2000),
  notes: z.string().trim().max(5000),
  outcome: z.string().trim().max(2000),
  nextAction: z.string().trim().max(1000),
  owner: z.string().trim().max(150),
  due: z.union([z.literal(""), z.iso.date()]),
});
export type Brief = z.infer<typeof brief>;
export function missingForProposal(b: Brief) {
  const gaps: string[] = [];
  if (b.status !== "Completed") gaps.push("Completed meeting");
  if (b.feasibility !== "Feasible") gaps.push("Feasible solution");
  for (const [key, label] of [
    ["goal", "Goal"],
    ["requirements", "Scope"],
    ["budget", "Budget discussion"],
    ["timeline", "Timeline"],
    ["outcome", "Outcome"],
    ["nextAction", "Next action"],
    ["owner", "Owner"],
    ["due", "Due date"],
  ] as const) {
    if (!b[key].trim()) gaps.push(label);
  }
  return gaps;
}
