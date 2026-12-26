import { z } from "zod";
export const phases = [
  "Planning",
  "In progress",
  "Review",
  "On hold",
  "Delivered",
  "Cancelled",
] as const;
export const priorities = ["Low", "Normal", "High", "Urgent"] as const;
export const taskStates = ["To do", "In progress", "Blocked", "Done"] as const;
const title = z.string().trim().min(1).max(160);
const task = z.object({
  title,
  owner: z.string().trim().max(100),
  priority: z.enum(priorities),
  due: z.iso.date(),
  status: z.enum(taskStates),
});
const milestone = z.object({
  title,
  due: z.iso.date(),
  tasks: z.array(task).max(50),
});
export const planSchema = z
  .object({
    title,
    scope: z.string().trim().min(1).max(5000),
    priority: z.enum(priorities),
    start: z.iso.date(),
    due: z.iso.date(),
    phase: z.enum(phases),
    milestones: z.array(milestone).max(30),
    handover: z.string().trim().max(1000),
    note: z.string().trim().max(500),
  })
  .superRefine((p, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (p.due < p.start) fail("Deadline must be on or after project start.");
    if (
      p.milestones.some(
        (m) =>
          m.due < p.start ||
          m.due > p.due ||
          m.tasks.some((t) => t.due < p.start || t.due > m.due),
      )
    )
      fail(
        "Keep milestones inside the project dates and tasks between project start and their milestone deadline.",
      );
    if (p.milestones.flatMap((m) => m.tasks).length > 200)
      fail("Use at most 200 tasks per project.");
    if (
      p.phase === "Delivered" &&
      (!p.handover ||
        !p.milestones.length ||
        p.milestones.some(
          (m) => !m.tasks.length || m.tasks.some((t) => t.status !== "Done"),
        ))
    )
      fail(
        "Delivery requires a handover reference and at least one completed task in every milestone.",
      );
  });
export type Plan = z.infer<typeof planSchema>;
export function progress(plan: Plan) {
  const tasks = plan.milestones.flatMap((m) => m.tasks);
  const done = tasks.filter((t) => t.status === "Done").length;
  return {
    done,
    total: tasks.length,
    percent: tasks.length ? Math.floor((100 * done) / tasks.length) : 0,
    blocked: tasks.filter((t) => t.status === "Blocked").length,
  };
}
