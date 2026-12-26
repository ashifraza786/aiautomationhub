import { timelineInput, leadTimeline } from "./leadTimeline.js";
import { batch, inspectBatch } from "./leadImport.js";
import { leadContacts } from "../shared/leadContacts.js";
import { companyBrief } from "../shared/companyBrief.js";
import { leadIntelligence, intelligenceFilter } from "./leadIntelligence.js";
import * as activityFeed from "./enquiryActivity.js";
import * as owners from "./ownership.js";
import * as protection from "./enquiryProtection.js";
import * as duplicates from "./enquiryReview.js";
import { channels, cleanAttribution } from "../shared/attribution.js";
import { websiteInbox } from "./websiteInbox.js";
import * as audit from "./securityEvents.js";
import * as team from "./teamAccess.js";
import { allows, roles, type Area, type Action } from "../shared/access.js";
import * as founder from "./founderPassword.js";
import { categories } from "../shared/finance.js";
import { receipt } from "../shared/invoice.js";
import { planSchema } from "../shared/project.js";
import { account, acceptance } from "../shared/clientAccount.js";
import { proposal, totals, todayIST } from "../shared/proposal.js";
import { ENV } from "./_core/env.js";
function founderToken(user: unknown) {
  const id = (user as { openId?: unknown } | null)?.openId;
  return typeof id === "string" &&
    id.trim() &&
    id === ENV.ownerOpenId &&
    process.env.ENABLE_FOUNDER_APPROVAL === "true"
    ? id
    : null;
}
import { brief } from "../shared/discovery.js";
import { guard } from "./_core/security.js";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies.js";
import { systemRouter } from "./_core/systemRouter.js";
import {
  publicProcedure,
  router,
  adminProcedure as baseAdminProcedure,
} from "./_core/trpc.js";
import { login } from "./_core/context.js";
import { z } from "zod";
import {
  saveContactSubmission,
  getContactSubmissions,
  getContactStats,
  updateLeadStatus,
  getPipeline,
  getHistory,
  profileById,
  getResearch,
  listMeetings,
  quoteVersions,
  clientDirectory,
  projectList,
  billingSource,
  issueInvoice,
  financials,
  notificationFeed,
  vendorSave,
  postCost,
  repeatCost,
  changeCost,
  invoiceList,
  billHistory,
  addReceipt,
  projectSource,
  projectLog,
  writeProject,
  readClient,
  convertClient,
  updateClient,
  appendQuote,
  approveQuote,
  writeMeeting,
  saveResearch,
  writeProfile,
  followUpQueue,
  recordFollowUp,
} from "./db.js";
import { notifyOwner } from "./_core/notification.js";

const researchUrl = z
  .string()
  .trim()
  .max(2000)
  .url()
  .refine((value) => {
    try {
      const u = new URL(value);
      return (
        ["https:", "http:"].includes(u.protocol) && !u.username && !u.password
      );
    } catch {
      return false;
    }
  });
const period = z.string().regex(/^20[0-9]{2}-(0[1-9]|1[0-2])$/);
const billDay = z
  .string()
  .date()
  .refine((d) => d >= "2000-01-01" && d <= todayIST());
const refCode = z.string().trim().min(1).max(80).toUpperCase();
const paiseValue = z.number().int().min(0).max(99999999999);
const researchId = z.number().int().positive().max(2147483647);
const stage = z.enum([
  "new",
  "contacted",
  "qualified",
  "discovery",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "on_hold",
  "closed",
]);
import {
  privateResponse,
  protectRequest,
  requireAdmin,
} from "./adminPolicy.js";
const authProcedure = publicProcedure.use(({ ctx, type, next }) => {
  privateResponse(ctx.res);
  protectRequest(
    ctx.req.headers,
    type === "mutation",
    process.env.ADMIN_ORIGIN,
  );
  return next();
});
const adminProcedure = baseAdminProcedure.use(async ({ ctx, type, next }) => {
  privateResponse(ctx.res);
  requireAdmin(ctx.user);
  if ((await team.resolveRole(ctx.user, ctx.req.headers.cookie)) !== "Founder")
    throw new TRPCError({ code: "UNAUTHORIZED" });
  protectRequest(
    ctx.req.headers,
    type === "mutation",
    process.env.ADMIN_ORIGIN,
  );
  return next();
});
const permit = (area: Area, action: Action = "View") =>
  !team.enabled()
    ? adminProcedure
    : authProcedure.use(async ({ ctx, next }) => {
        const role = await team.resolveRole(ctx.user, ctx.req.headers.cookie);
        if (!role || !allows(role, area, action))
          throw new TRPCError({ code: "FORBIDDEN" });
        return next();
      });
const backup = z
  .string()
  .max(50)
  .refine((v) => /^[a-f0-9]{32}$/i.test(v.replace(/[- ]/g, "")));
const factorCode = z.string().regex(/^(?:[0-9]{6})?$/);
const currentPassword = z.string().min(1).max(128);
export const appRouter = router({
  system: systemRouter,

  auth: router({
    access: authProcedure.query(({ ctx }) =>
      team.resolveRole(ctx.user, ctx.req.headers.cookie),
    ),
    team: adminProcedure.query(() => team.directory()),
    assign: adminProcedure
      .input(
        z.object({
          id: researchId,
          subject: z.string().min(1).max(64),
          role: z.enum(roles).nullable(),
        }),
      )
      .mutation(({ input }) => team.assign(input)),
    summary: permit("Project summary").query(() => team.summary()),
    login: authProcedure
      .use(({ ctx, next }) => {
        guard(ctx.req, "login");
        return next();
      })
      .input(
        z.object({
          password: z.string().min(1).max(128),
          code: z.string().regex(/^(?:[0-9]{6})?$/),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const key = process.env.ADMIN_LOGIN_KEY;
        if (!key || !ENV.ownerOpenId?.trim())
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Login unavailable",
          });
        const token = await founder.signIn(
          input.password,
          input.code,
          async () => (await login(ctx, key)) === true,
          ctx.req.headers["user-agent"],
        );
        if (!token) await audit.rejected("Founder sign-in");
        if (token)
          ctx.res.cookie(founder.cookieName, token, {
            ...founder.cookieOptions,
            maxAge: founder.lifetime,
          });
        return { success: !!token };
      }),
    me: authProcedure.query(async ({ ctx }) =>
      ctx.user &&
      (await team.resolveRole(ctx.user, ctx.req.headers.cookie)) === "Founder"
        ? { role: ctx.user.role, id: ctx.user.id, name: ctx.user.name }
        : null,
    ),
    securityEvents: adminProcedure
      .input(audit.filters)
      .query(({ input }) => audit.history(input)),
    securityAlerts: adminProcedure.query(() => audit.alerts()),
    issueCodes: adminProcedure
      .input(z.object({ password: currentPassword, code: factorCode }))
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const codes = await founder.issueCodes(
          ctx.req.headers.cookie,
          input.password,
          input.code,
        );
        if (!codes) await audit.rejected("Backup code request");
        return codes;
      }),
    recoverPassword: authProcedure
      .input(
        z.object({
          backup,
          code: factorCode,
          password: currentPassword.refine((v) => v.trim().length >= 15),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const ok = await founder.recoverPassword(
          input.backup,
          input.code,
          input.password,
        );
        if (!ok) await audit.rejected("Password recovery");
        return ok;
      }),
    replaceStart: authProcedure
      .input(z.object({ backup, password: currentPassword }))
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const result = await founder.replaceStart(input.backup, input.password);
        if (!result) await audit.rejected("Authenticator recovery");
        return result;
      }),
    replaceFinish: authProcedure
      .input(
        z.object({
          ticket: z.string().regex(/^[a-f0-9]{64}$/),
          code: z.string().regex(/^[0-9]{6}$/),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const ok = await founder.replaceFinish(input.ticket, input.code);
        if (!ok) await audit.rejected("Authenticator recovery");
        return ok;
      }),
    devices: adminProcedure.query(({ ctx }) =>
      founder.listDevices(ctx.req.headers.cookie),
    ),
    revokeDevice: adminProcedure
      .input(z.union([z.literal("all"), z.string().regex(/^[0-9a-f]{32}$/)]))
      .mutation(async ({ ctx, input }) => {
        const success = await founder.revoke(ctx.req.headers.cookie, input);
        if (success && input === "all") {
          const { maxAge, ...options } = getSessionCookieOptions(ctx.req);
          ctx.res.clearCookie(COOKIE_NAME, options);
          ctx.res.clearCookie(founder.cookieName, founder.cookieOptions);
        }
        return { success };
      }),
    mfaStatus: adminProcedure.query(() => founder.mfaEnabled()),
    beginMfa: adminProcedure
      .input(z.string().min(1).max(128))
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const image = await founder.beginMfa(ctx.req.headers.cookie, input);
        if (!image) await audit.rejected("Authenticator setup");
        return image;
      }),
    confirmMfa: adminProcedure
      .input(z.string().regex(/^[0-9]{6}$/))
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const success = await founder.confirmMfa(ctx.req.headers.cookie, input);
        if (!success) await audit.rejected("Authenticator confirmation");
        if (success) {
          const { maxAge, ...options } = getSessionCookieOptions(ctx.req);
          ctx.res.clearCookie(COOKIE_NAME, options);
          ctx.res.clearCookie(founder.cookieName, founder.cookieOptions);
        }
        return { success };
      }),
    changePassword: adminProcedure
      .input(
        z.object({
          current: z.string().min(1).max(128),
          password: z
            .string()
            .max(128)
            .refine((v) => v.trim().length >= 15),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        guard(ctx.req, "login");
        const success = await founder.change(
          ctx.req.headers.cookie,
          input.current,
          input.password,
        );
        if (!success) await audit.rejected("Password change");
        if (success) {
          const { maxAge, ...options } = getSessionCookieOptions(ctx.req);
          ctx.res.clearCookie(COOKIE_NAME, options);
          ctx.res.clearCookie(founder.cookieName, founder.cookieOptions);
        }
        return { success };
      }),
    logout: authProcedure.mutation(async ({ ctx }) => {
      await founder.signOut(ctx.req.headers.cookie);
      ctx.res.clearCookie(founder.cookieName, founder.cookieOptions);
      const { maxAge, ...cookieOptions } = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, cookieOptions);
      return { success: true } as const;
    }),
  }),

  contact: router({
    // ── Public: Submit contact form ──────────────────────────────────────────
    submitForm: publicProcedure
      .use(async ({ ctx, next }) => {
        guard(ctx.req, "contact");
        await protection.limitEnquiries(ctx.req.ip);
        return next();
      })
      .input(
        z.object({
          websiteCheck: z.string().max(255).optional(),
          attribution: z.unknown().optional(),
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
          const reason = protection.flag(input);
          await saveContactSubmission({
            moderation: reason ? "review" : "inbox",
            moderationReason: reason,
            attribution: cleanAttribution(input.attribution),
            source: input.source,
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            company: input.company || null,
            requirements: input.requirements,
          });

          if (!reason)
            await notifyOwner({
              recipient: input.email,
              source: input.source,
              title:
                input.source === "consultation"
                  ? "New consultation request"
                  : "New contact enquiry",
              content: `New inquiry from ${input.fullName}\n\nEmail: ${input.email}\nPhone: ${input.phone}\nCompany: ${input.company || "Not provided"}\n\nRequirements:\n${input.requirements}`,
            }).catch(() =>
              console.warn("Lead saved. Notification unavailable."),
            );

          return { success: true, message: "Form submitted successfully" };
        } catch (error) {
          console.error("Contact form submission failed");
          throw new Error("Failed to submit contact form");
        }
      }),

    // ── Admin: Get all leads with pagination ─────────────────────────────────
    enquiryMatches: permit("CRM")
      .input(duplicates.historyInput)
      .query(({ input }) => duplicates.matches(input)),
    reviewEnquiry: permit("CRM", "Edit")
      .input(duplicates.reviewInput)
      .mutation(({ input }) => duplicates.decide(input)),
    moderateEnquiry: permit("CRM", "Edit")
      .input(protection.moderationInput)
      .mutation(({ input }) => protection.moderate(input)),
    enquiryActivity: permit("CRM")
      .input(activityFeed.filters)
      .query(({ ctx, input }) => activityFeed.feed(ctx.user, input)),
    readEnquiryEvent: permit("CRM")
      .input(activityFeed.decision)
      .mutation(({ ctx, input }) => activityFeed.mark(ctx.user, input)),
    previewCsv: permit("CRM", "Edit")
      .input(batch)
      .mutation(({ input }) => inspectBatch(input)),
    importCsv: permit("CRM", "Edit")
      .input(batch)
      .mutation(({ input }) => inspectBatch(input, true)),
    exportCsv: permit("CRM", "Edit")
      .input(intelligenceFilter)
      .mutation(async ({ input }) => {
        const { rows } = await leadIntelligence({ ...input, page: 1 }, true);
        if (rows.length > 1000)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Narrow filters to 1,000 leads.",
          });
        return rows;
      }),
    leadIntelligence: permit("CRM")
      .input(intelligenceFilter)
      .query(({ input }) => leadIntelligence(input)),
    enquiryOwners: permit("CRM").query(() => owners.directory()),
    assignEnquiry: permit("CRM", "Edit")
      .input(owners.change)
      .mutation(({ ctx, input }) => owners.assign(input, ctx.user)),
    ownershipHistory: permit("CRM")
      .input(researchId)
      .query(({ input }) => owners.history(input)),
    websiteInbox: permit("CRM")
      .input(
        z.object({
          owner: owners.filter.optional(),
          queue: protection.queue.default("inbox"),
          review: z
            .enum(["pending", "separate", "linked", "unique"])
            .optional(),
          channel: z.enum(channels).optional(),
          source: z.enum(["all", "contact", "consultation"]),
          status: z.union([stage, z.literal("all")]),
          search: z.string().trim().max(120),
          before: researchId.optional(),
        }),
      )
      .query(({ input }) => websiteInbox(input)),
    getLeads: permit("CRM")
      .input(
        z
          .object({
            page: z.number().int().min(1).max(1000000).default(1),
            limit: z.number().int().min(1).max(100).default(20),
            source: z
              .enum(["all", "contact", "consultation", "legacy", "manual"])
              .default("all"),
            status: z
              .enum([
                "all",
                "new",
                "contacted",
                "qualified",
                "discovery",
                "proposal_sent",
                "negotiation",
                "won",
                "lost",
                "on_hold",
                "closed",
              ])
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

    notifications: permit("Notifications").query(() => notificationFeed()),
    finance: permit("Finance")
      .input(period)
      .query(({ input }) => financials(input)),
    saveVendor: permit("Finance", "Edit")
      .input(
        z.object({
          id: researchId.optional(),
          name: z.string().trim().min(1).max(100),
          contact: z.string().trim().max(150),
        }),
      )
      .mutation(({ input }) => vendorSave(input)),
    addCost: permit("Finance", "Create")
      .input(
        z
          .object({
            vendor: researchId,
            description: z.string().trim().min(1).max(160),
            reference: refCode,
            category: z.enum(categories),
            incurred: billDay,
            amount: paiseValue.positive(),
            credit: paiseValue,
            recurring: z.union([z.literal(0), z.literal(1)]),
          })
          .refine((x) => x.credit <= x.amount, "Credit exceeds amount"),
      )
      .mutation(({ input }) => postCost(input)),
    monthlyCost: permit("Finance", "Create")
      .input(z.object({ id: researchId, month: period, reference: refCode }))
      .mutation(({ input }) => repeatCost(input)),
    payCost: permit("Finance", "Edit")
      .input(z.object({ id: researchId, paid: billDay }))
      .mutation(({ input }) => changeCost(input.id, { paid: input.paid })),
    stopCost: permit("Finance", "Edit")
      .input(researchId)
      .mutation(({ input }) => changeCost(input, { recurring: 0 })),
    billingProjects: permit("Invoices").query(async () =>
      (await projectList()).map(({ id, organization, plan }) => ({
        id,
        organization,
        title: plan.title,
        phase: plan.phase,
      })),
    ),
    invoices: permit("Invoices").query(() => invoiceList()),
    invoiceSource: permit("Invoices")
      .input(researchId)
      .query(({ input }) => billingSource(input)),
    receipts: permit("Invoices")
      .input(researchId)
      .query(({ input }) => billHistory(input)),
    issueInvoice: permit("Invoices", "Create")
      .input(
        z.object({
          projectId: researchId,
          projectRevision: researchId,
          clientRevision: researchId,
          proposalId: researchId,
          milestone: z.number().int().min(0).max(11),
          due: z.iso.date(),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const day = todayIST();
        if (input.due < day) throw new TRPCError({ code: "BAD_REQUEST" });
        const actor = ctx.user as { id?: number } | null;
        const row = await issueInvoice(
          input,
          day,
          actor?.id ? "Admin #" + actor.id : "Admin",
        );
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return row;
      }),
    recordReceipt: permit("Invoices", "Create")
      .input(receipt)
      .mutation(async ({ input, ctx }) => {
        if (input.received > todayIST())
          throw new TRPCError({ code: "BAD_REQUEST" });
        const actor = ctx.user as { id?: number } | null;
        const row = await addReceipt({
          ...input,
          recordedBy: actor?.id ? "Admin #" + actor.id : "Admin",
        });
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return row;
      }),
    projects: permit("Projects").query(() => projectList()),
    projectSource: permit("Projects")
      .input(researchId)
      .query(({ input }) => projectSource(input)),
    projectLog: permit("Projects")
      .input(researchId)
      .query(({ input }) => projectLog(input)),
    saveProject: permit("Projects", "Edit")
      .input(
        z.object({
          clientId: researchId,
          target: z.object({ id: researchId, revision: researchId }).nullable(),
          plan: planSchema,
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const actor = ctx.user as { id?: number; name?: string } | null;
        const row = await writeProject(
          input.clientId,
          input.target,
          input.plan,
          actor?.id ? "Admin #" + actor.id : actor?.name || "Admin",
        );
        if (!row)
          throw new TRPCError({
            code: "CONFLICT",
            message:
              "Check client status, duplicate project name or a newer revision.",
          });
        return row;
      }),
    clients: permit("Clients").query(() => clientDirectory()),
    client: permit("Clients")
      .input(researchId)
      .query(async ({ input }) => (await readClient(input)) ?? null),
    convertClient: adminProcedure
      .input(
        z.object({
          leadId: researchId,
          proposalId: researchId,
          leadRevision: z.number().int().min(0).max(2147483646),
          acceptance,
          details: account,
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const owner = founderToken(ctx.user);
        if (!owner) throw new TRPCError({ code: "FORBIDDEN" });
        if (
          input.details.state !== "Onboarding" ||
          input.details.checks.some(Boolean)
        )
          throw new TRPCError({ code: "BAD_REQUEST" });
        const row = await convertClient({ ...input, convertedBy: owner });
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return row;
      }),
    updateClient: permit("Clients", "Edit")
      .input(
        z.object({ id: researchId, revision: researchId, details: account }),
      )
      .mutation(async ({ input }) => {
        const row = await updateClient(input);
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return row;
      }),
    proposals: permit("CRM")
      .input(researchId)
      .query(async ({ input, ctx }) => ({
        canApprove: ctx.user?.role === "admin" && !!founderToken(ctx.user),
        versions: (await quoteVersions(input)).map(
          ({ approvedBy, ...row }) => row,
        ),
      })),
    saveProposal: permit("CRM", "Create")
      .input(
        z.object({
          leadId: researchId,
          base: z.number().int().min(0).max(2147483646),
          quote: proposal,
        }),
      )
      .mutation(async ({ input }) => {
        if (input.quote.validUntil < todayIST())
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Expiry date has passed.",
          });
        if (!(await profileById(input.leadId)))
          throw new TRPCError({ code: "NOT_FOUND" });
        const row = await appendQuote(input.leadId, input.base, {
          quote: input.quote,
          amounts: totals(input.quote),
        });
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return { id: row.id };
      }),
    approveProposal: adminProcedure
      .input(z.object({ leadId: researchId, id: researchId }))
      .mutation(async ({ input, ctx }) => {
        const owner = founderToken(ctx.user);
        if (!owner) throw new TRPCError({ code: "FORBIDDEN" });
        const row = await approveQuote(input.leadId, input.id, owner);
        if (!row) throw new TRPCError({ code: "CONFLICT" });
        return { id: row.id };
      }),
    meetings: permit("CRM")
      .input(researchId)
      .query(({ input }) => listMeetings(input)),
    saveMeeting: permit("CRM", "Edit")
      .input(
        z.object({
          leadId: researchId,
          target: z
            .object({
              id: researchId,
              revision: z.number().int().positive().max(2147483646),
            })
            .nullable(),
          date: z.iso.date(),
          time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          details: brief,
        }),
      )
      .mutation(async ({ input }) => {
        const { leadId, target, date, time, details } = input;
        const startsAt = new Date(date + "T" + time + ":00+05:30");
        const finished = ["Completed", "No-show"].includes(details.status);
        if (finished && startsAt.getTime() > Date.now())
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "The meeting has not started yet.",
          });
        if (details.status === "Completed" && !details.outcome)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Record a meeting outcome.",
          });
        if (details.due && (!details.nextAction || details.due < date))
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "Add an action and choose a due date on or after the meeting.",
          });
        if (!(await profileById(leadId)))
          throw new TRPCError({ code: "NOT_FOUND" });
        const row = await writeMeeting(leadId, target, startsAt, details);
        if (!row)
          throw new TRPCError({
            code: "CONFLICT",
            message:
              "This slot is occupied or the meeting has changed. Refresh and check the schedule.",
          });
        return row;
      }),
    research: permit("CRM")
      .input(researchId)
      .query(({ input }) => getResearch(input)),
    saveResearch: permit("CRM", "Edit")
      .input(
        z.object({
          leadId: researchId,
          revision: z.number().int().min(0).max(2147483646),
          contacts: leadContacts.optional(),
          companyBrief: companyBrief.optional(),
          website: z.union([z.literal(""), researchUrl]),
          problem: z.string().trim().max(3000),
          opportunity: z.string().trim().max(3000),
          service: z.string().trim().max(500),
          decisionMaker: z.string().trim().max(200),
          decisionRole: z.string().trim().max(200),
          draft: z.string().trim().max(5000),
          evidence: z
            .array(
              z.object({
                url: researchUrl,
                finding: z.string().trim().min(1).max(1500),
                verifiedOn: z.iso
                  .date()
                  .refine(
                    (d) =>
                      d <=
                      new Date().toLocaleDateString("sv-SE", {
                        timeZone: "Asia/Kolkata",
                      }),
                  )
                  .nullable(),
              }),
            )
            .max(10),
        }),
      )
      .mutation(async ({ input }) => {
        if (!(await profileById(input.leadId)))
          throw new TRPCError({ code: "NOT_FOUND" });
        const info = input.companyBrief;
        if (info) {
          const reviewed = info.siteState === "Reviewed";
          if (
            (info.siteState === "Not reviewed") !== !info.reviewedOn ||
            info.reviewedOn > todayIST() ||
            (reviewed && (!input.website || !info.siteNotes)) ||
            (info.siteState === "No website found" && input.website)
          )
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Check website, observations and review date.",
            });
        }
        if (input.contacts) {
          input.decisionMaker = input.contacts[0]?.name ?? "";
          input.decisionRole = input.contacts[0]?.role ?? "";
        }
        const row = await saveResearch(input);
        if (!row)
          throw new TRPCError({
            code: "CONFLICT",
            message: "Research changed. Reload before saving.",
          });
        return row;
      }),
    profile: permit("CRM")
      .input(z.number().int().positive().max(2147483647))
      .query(async ({ input }) => {
        const row = await profileById(input);
        if (!row) throw new TRPCError({ code: "NOT_FOUND" });
        return row;
      }),
    saveProfile: permit("CRM", "Edit")
      .input(
        z.object({
          target: z
            .object({
              id: z.number().int().positive().max(2147483647),
              revision: z.number().int().min(0).max(2147483646),
            })
            .nullable(),
          fullName: z.string().trim().min(1).max(255),
          company: z.string().trim().max(255),
          email: z.string().trim().max(320).email(),
          phone: z
            .string()
            .trim()
            .max(20)
            .regex(/^\+?[0-9 ()-]+$/)
            .refine((v) => /^\d{7,15}$/.test(v.replace(/\D/g, ""))),
          requirements: z.string().trim().min(1).max(20000),
          industry: z.string().trim().max(120),
          acquisition: z.enum([
            "Manual",
            "Referral",
            "LinkedIn",
            "WhatsApp",
            "Instagram",
            "Facebook",
            "Google Maps",
            "Justdial",
            "Email",
            "Market research",
          ]),
          sourceUrl: z.union([
            z.literal(""),
            z
              .string()
              .max(2000)
              .url()
              .regex(/^https?:\/\//i),
          ]),
          assessment: z
            .array(z.number().int().min(0).max(100).nullable())
            .length(5),
        }),
      )
      .mutation(async ({ input }) => {
        const { target, ...fields } = input;
        const result = await writeProfile(target, fields);
        if (!result)
          throw new TRPCError({
            code: "CONFLICT",
            message:
              "Record changed or duplicate manual lead. Refresh and check existing leads.",
          });
        return result;
      }),
    followUps: permit("CRM")
      .input(
        z.object({
          bucket: z.enum(["today", "overdue", "upcoming"]),
          page: z.number().int().min(1).max(1000000),
        }),
      )
      .query(({ input }) => followUpQueue(input.bucket, input.page)),
    recordFollowUp: permit("CRM", "Edit")
      .input(
        z
          .object({
            id: z.number().int().positive().max(2147483647),
            revision: z.number().int().min(0).max(2147483646),
            previous: z.iso.date(),
            next: z.iso.date().nullable(),
            action: z.enum(["log", "complete", "reschedule"]),
            channel: z.enum([
              "Phone",
              "Email",
              "WhatsApp",
              "Meeting",
              "Internal",
            ]),
            note: z.string().trim().min(1).max(800),
          })
          .refine(
            (v) =>
              v.action !== "reschedule" || (!!v.next && v.next !== v.previous),
            "Choose a different date",
          )
          .refine(
            (v) => v.action !== "log" || v.next === null,
            "Log keeps the current date",
          ),
      )
      .mutation(async ({ input }) => {
        const row = await recordFollowUp(input);
        if (!row)
          throw new TRPCError({
            code: "CONFLICT",
            message: "Refresh the lead and check the date.",
          });
        return row;
      }),
    pipeline: permit("CRM").query(() => getPipeline()),
    timeline: permit("CRM")
      .input(timelineInput)
      .query(({ input }) => leadTimeline(input)),
    history: permit("CRM")
      .input(z.number().int().positive().max(2147483647))
      .query(({ input }) => getHistory(input)),
    setStatus: permit("CRM", "Edit")
      .input(
        z
          .object({
            id: z.number().int().positive().max(2147483647),
            previous: stage,
            status: stage,
            revision: z.number().int().min(0).max(2147483646),
            dealInr: z
              .string()
              .regex(/^\d{1,12}(?:\.\d{1,2})?$/)
              .nullable(),
            followUp: z.iso.date().nullable(),
            lossReason: z.string().trim().max(500).nullable(),
            changeNote: z.string().trim().max(1000).nullable(),
          })
          .refine(
            (v) => v.status !== "lost" || !!v.lossReason,
            "Enter a loss reason",
          )
          .refine(
            (v) => v.status !== "closed" || v.previous === "closed",
            "Closed is reserved for older records",
          )
          .refine(
            (v) => v.status === "lost" || !v.lossReason,
            "Reason only applies to lost leads",
          )
          .refine(
            (v) => !["won", "lost", "closed"].includes(v.status) || !v.followUp,
            "Clear the follow-up for a final stage",
          ),
      )
      .mutation(async ({ input }) => {
        try {
          const row = await updateLeadStatus(
            input.id,
            input.previous,
            input.status,
            input,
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
    getStats: permit("CRM").query(async () => {
      try {
        return await getContactStats();
      } catch {
        throw new Error("Statistics unavailable");
      }
    }),
  }),
});
export type AppRouter = typeof appRouter;
