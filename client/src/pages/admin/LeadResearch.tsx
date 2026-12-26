import LeadContacts from "./LeadContacts";
import {
  leadContacts,
  restoreContacts,
  type LeadPerson,
} from "../../../../shared/leadContacts";
import CompanyBriefFields from "./CompanyBriefFields";
import { emptyBrief } from "../../../../shared/companyBrief";
import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";

type Evidence = { url: string; finding: string; verifiedOn: string | null };
const blank = {
  revision: 0,
  contacts: [] as LeadPerson[],
  companyBrief: emptyBrief,
  website: "",
  decisionMaker: "",
  decisionRole: "",
  problem: "",
  opportunity: "",
  service: "",
  draft: "",
  evidence: [] as Evidence[],
};
const field =
  "mt-1 block w-full rounded-lg border bg-background p-3 text-foreground";
const btn =
  "rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50";
export default function LeadResearch({
  leadId,
  name,
  company,
}: {
  leadId: number;
  name: string;
  company: string;
}) {
  const utils = trpc.useUtils();
  const q = trpc.contact.research.useQuery(leadId, {
    retry: false,
    refetchOnWindowFocus: false,
    gcTime: 0,
  });
  const [local, set] = useState<typeof blank | null>(null);
  const [notice, msg] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const form =
    local ??
    (q.data
      ? {
          ...q.data,
          contacts: restoreContacts(q.data),
          companyBrief: q.data.companyBrief ?? emptyBrief,
        }
      : blank);
  function change(patch: Partial<typeof blank>) {
    set({ ...form, ...patch });
    msg("Unsaved changes");
  }
  const save = trpc.contact.saveResearch.useMutation({
    retry: false,
    onSuccess(row) {
      utils.contact.research.setData(leadId, row);
      void utils.contact.timeline.invalidate({ leadId });
      void utils.contact.leadIntelligence.invalidate();
      set(null);
      msg("Research saved.");
    },
    onError(e) {
      msg(
        e.data?.code === "CONFLICT"
          ? "Another edit was saved. Copy your unsaved work before reloading."
          : "Save failed. Check the sources, dates and text lengths. Your edits are still here.",
      );
    },
  });
  const verified = form.evidence.filter((e) => e.verifiedOn).length;
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
  const update = (i: number, patch: Partial<Evidence>) =>
    change({
      evidence: form.evidence.map((e, j) => (j === i ? { ...e, ...patch } : e)),
    });
  if (!local && q.isError)
    return (
      <button type="button" onClick={() => void q.refetch()}>
        Research unavailable · Retry
      </button>
    );
  if (!local && q.isLoading) return <p>Loading research…</p>;
  return (
    <form
      id="research"
      className="overflow-hidden rounded-2xl border"
      onSubmit={(e) => {
        e.preventDefault();
        if (!local || save.isPending) return;
        const {
          revision,
          website,
          problem,
          opportunity,
          service,
          decisionMaker,
          decisionRole,
          draft,
          evidence,
        } = local;
        const checked = leadContacts.safeParse(local.contacts);
        if (!checked.success) {
          const issue = checked.error.issues[0]!;
          msg(
            (typeof issue.path[0] === "number"
              ? "Contact " + (issue.path[0] + 1) + " · "
              : "") + issue.message,
          );
          return;
        }
        const info = local.companyBrief;
        if (
          info.siteState === "Reviewed" &&
          (!website.trim() || !info.siteNotes.trim())
        ) {
          msg("Add a website URL and review observations.");
          return;
        }
        if (info.siteState === "No website found" && website.trim()) {
          msg("Clear the URL or change the website review status.");
          return;
        }
        save.mutate({
          contacts: checked.data,
          companyBrief: info,
          leadId,
          revision,
          website: website.trim(),
          problem,
          opportunity,
          service,
          decisionMaker,
          decisionRole,
          draft,
          evidence,
        });
      }}
    >
      <header className="bg-[#063f34] p-6 text-white">
        <h2 className="text-xl font-semibold">Lead research</h2>
        <p className="mt-1 text-sm">
          {verified} of {form.evidence.length} sources verified ·{" "}
          {q.data
            ? "Saved " + new Date(q.data.updatedAt).toLocaleString("en-IN")
            : "No saved research"}
        </p>
      </header>
      <fieldset
        disabled={save.isPending}
        className="grid min-w-0 gap-5 p-5 text-sm"
      >
        <p>
          Save research separately from the contact profile. Leave unknown
          fields blank.
        </p>
        <LeadContacts
          people={form.contacts}
          update={(contacts) =>
            change({
              contacts,
              decisionMaker: contacts[0]?.name ?? "",
              decisionRole: contacts[0]?.role ?? "",
            })
          }
        />
        <CompanyBriefFields
          company={company}
          today={today}
          value={form.companyBrief}
          patch={(p) =>
            change({ companyBrief: { ...form.companyBrief, ...p } })
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["website", "Company website", 2000],
              ["service", "Recommended services", 500],
            ] as const
          ).map(([k, title, max]) => (
            <label key={k}>
              {title}
              <input
                className={field}
                type={k === "website" ? "url" : "text"}
                maxLength={max}
                value={form[k]}
                onChange={(e) =>
                  k === "website"
                    ? change({
                        website: e.target.value,
                        companyBrief: {
                          ...form.companyBrief,
                          siteState:
                            form.companyBrief.siteState === "No website found"
                              ? "Not reviewed"
                              : form.companyBrief.siteState,
                          reviewedOn: "",
                        },
                      })
                    : change({ [k]: e.target.value })
                }
              />
            </label>
          ))}
          {(
            [
              ["problem", "Business problems"],
              ["opportunity", "Automation opportunities"],
            ] as const
          ).map(([k, title]) => (
            <label key={k}>
              {title}
              <textarea
                className={field}
                rows={4}
                maxLength={3000}
                value={form[k]}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div>
          <h3 className="text-lg font-semibold">Evidence</h3>
          <p>
            Use public HTTP or HTTPS links. Enter a date only after manually
            checking the finding. Editing the source or finding clears its
            verification.
          </p>
        </div>
        {form.evidence.map((item, i) => (
          <div key={i} className="grid gap-3 rounded-xl border p-4">
            <label>
              Source URL {i + 1}
              <input
                required
                className={field}
                type="url"
                maxLength={2000}
                value={item.url}
                onChange={(e) =>
                  update(i, { url: e.target.value, verifiedOn: null })
                }
              />
            </label>
            <label>
              Finding
              <textarea
                required
                maxLength={1500}
                className={field}
                value={item.finding}
                onChange={(e) =>
                  update(i, { finding: e.target.value, verifiedOn: null })
                }
              />
            </label>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <label>
                Verified on (IST)
                <input
                  className={field}
                  type="date"
                  max={today}
                  value={item.verifiedOn ?? ""}
                  onChange={(e) =>
                    update(i, { verifiedOn: e.target.value || null })
                  }
                />
              </label>
              <button
                type="button"
                className={btn}
                onClick={() =>
                  change({ evidence: form.evidence.filter((_, j) => j !== i) })
                }
              >
                Remove source
              </button>
            </div>
          </div>
        ))}
        <button
          className={btn}
          type="button"
          disabled={form.evidence.length >= 10}
          onClick={() =>
            change({
              evidence: [
                ...form.evidence,
                { url: "", finding: "", verifiedOn: null },
              ],
            })
          }
        >
          Add source
        </button>
        <label>
          Outreach draft
          {form.contacts[0]?.channel === "Do not contact" && (
            <span className="block text-red-600">
              Template and copy disabled for this primary contact.
            </span>
          )}
          <textarea
            ref={box}
            className={field}
            rows={7}
            maxLength={5000}
            value={form.draft}
            onChange={(e) => change({ draft: e.target.value })}
          />
        </label>
        <p>Review before sharing. This workspace never sends messages.</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btn}
            disabled={
              form.contacts[0]?.channel === "Do not contact" ||
              !!form.draft.trim() ||
              !form.opportunity.trim()
            }
            onClick={() =>
              change({
                draft: [
                  "Hi " + (form.decisionMaker.trim() || name) + ",",
                  "I’m reaching out from AI Automation Hub. Would it be useful to explore this automation idea" +
                    (company ? " for " + company : "") +
                    "?",
                  form.opportunity.trim(),
                  form.service.trim()
                    ? "We could help with " + form.service.trim() + "."
                    : "",
                  "Would you be open to a short discovery call?",
                ]
                  .filter(Boolean)
                  .join("\n\n"),
              })
            }
          >
            Use template in empty draft
          </button>
          <button
            className={btn}
            type="button"
            disabled={
              form.contacts[0]?.channel === "Do not contact" ||
              !form.draft.trim()
            }
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(form.draft);
                msg(local ? "Draft copied · Changes unsaved" : "Draft copied");
              } catch {
                box.current?.focus();
                box.current?.select();
                msg("Select Copy or press Ctrl+C.");
              }
            }}
          >
            Copy draft
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="rounded-lg bg-[#063f34] px-5 py-3 text-white disabled:opacity-50"
            disabled={!local || save.isPending}
          >
            {save.isPending ? "Saving…" : "Save research"}
          </button>
          <span role="status">{notice}</span>
        </div>
      </fieldset>
    </form>
  );
}
