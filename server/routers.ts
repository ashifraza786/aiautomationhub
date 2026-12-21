import { guard } from "./_core/security.js";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies.js";
import { systemRouter } from "./_core/systemRouter.js";
import { publicProcedure, router, adminProcedure } from "./_core/trpc.js";
import { login } from "./_core/context.js";
import { z } from "zod";
import {
  saveContactSubmission,
  getContactSubmissions,
  getContactStats,
  updateLeadStatus,
} from "./db.js";
import { notifyOwner } from "./_core/notification.js";

const stage = z.enum(["new", "contacted", "closed"]);
export const appRouter = router({
  system: systemRouter,

  auth: router({
    login: publicProcedure
      .use(({ ctx, next }) => {
        guard(ctx.req, "login");
        return next();
      })
      .input(z.string().min(1).max(512))
      .mutation(async ({ ctx, input }) => {
        return { success: await login(ctx, input) };
      }),
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const { maxAge, ...cookieOptions } = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, cookieOptions);
      return { success: true } as const;
    }),
  }),

  contact: router({
    // ── Public: Submit contact form ──────────────────────────────────────────
    submitForm: publicProcedure
      .use(({ ctx, next }) => {
        guard(ctx.req, "contact");
        return next();
      })
      .input(
        z.object({
          source: z.enum(["contact", "consultation"]).default("contact"),
          fullName: z.string().trim().max(255).min(1, "Full name is required"),
          email: z.string().trim().max(320).email("Valid email is required"),
          phone: z
            .string()
            .trim()
            .max(20)
            .regex(/^\+?[0-9 ()-]+$/)
            .refine((v) => /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
          company: z.string().trim().max(255).optional(),
          requirements: z
            .string()
            .trim()
            .max(20000)
            .min(1, "Project requirements are required"),
        }),
      )
      .mutation(async ({ input }) => {
        try {
          await saveContactSubmission({
            source: input.source,
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            company: input.company || null,
            requirements: input.requirements,
          });

          await notifyOwner({
            recipient: input.email,
            source: input.source,
            title:
              input.source === "consultation"
                ? "New consultation request"
                : "New contact enquiry",
            content: `New inquiry from ${input.fullName}\n\nEmail: ${input.email}\nPhone: ${input.phone}\nCompany: ${input.company || "Not provided"}\n\nRequirements:\n${input.requirements}`,
          }).catch(() => console.warn("Lead saved. Notification unavailable."));

          return { success: true, message: "Form submitted successfully" };
        } catch (error) {
          console.error("Contact form submission failed");
          throw new Error("Failed to submit contact form");
        }
      }),

    // ── Admin: Get all leads with pagination ─────────────────────────────────
    getLeads: adminProcedure
      .input(
        z
          .object({
            page: z.number().int().min(1).max(1000000).default(1),
            limit: z.number().int().min(1).max(100).default(20),
            source: z
              .enum(["all", "contact", "consultation", "legacy"])
              .default("all"),
            status: z
              .enum(["all", "new", "contacted", "closed"])
              .default("all"),
          })
          .optional(),
      )
      .query(async ({ input }) => {
        try {
          const page = input?.page ?? 1;
          const limit = input?.limit ?? 20;
          const submissions = await getContactSubmissions({
            page,
            limit,
            status: input?.status,
            source: input?.source,
          });
          return submissions;
        } catch (error) {
          console.error("Get leads failed");
          throw new Error("Failed to fetch leads");
        }
      }),

    setStatus: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive().max(2147483647),
          previous: stage,
          status: stage,
        }),
      )
      .mutation(async ({ input }) => {
        try {
          const row = await updateLeadStatus(
            input.id,
            input.previous,
            input.status,
          );
          if (!row)
            throw new TRPCError({
              code: "CONFLICT",
              message: "Lead changed. Refresh and retry.",
            });
          return row;
        } catch (e) {
          if (e instanceof TRPCError) throw e;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not update lead.",
          });
        }
      }),
    getStats: adminProcedure.query(async () => {
      try {
        return await getContactStats();
      } catch {
        throw new Error("Statistics unavailable");
      }
    }),
  }),
});
export type AppRouter = typeof appRouter;
