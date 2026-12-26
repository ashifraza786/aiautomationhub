import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export const reviewLabels = {
  pending: "Needs review",
  linked: "Linked repeat",
  separate: "Kept separate",
  unique: "No earlier match",
};
export type Review = keyof typeof reviewLabels;
type Enquiry = {
  id: number;
  revision: number;
  version: number | null;
  review: string;
  parentId: number | null;
  repeatCount: number;
};
export default function EnquiryReview({ row }: { row: Enquiry }) {
  const [open, toggle] = useState(false);
  const [pages, setPages] = useState<number[]>([]);
  const [notice, say] = useState("");
  const q = trpc.contact.enquiryMatches.useQuery(
    { id: row.id, before: pages[pages.length - 1] },
    { enabled: open, retry: false, gcTime: 0 },
  );
  const update = trpc.contact.reviewEnquiry.useMutation();
  const utils = trpc.useUtils();
  async function decide(
    action: Exclude<Review, "unique">,
    target?: number,
    targetRevision?: number,
  ) {
    if (
      action === "linked" &&
      !window.confirm(
        "Link this enquiry to lead #" +
          target +
          "? Both records will remain in the CRM.",
      )
    )
      return;
    say("");
    try {
      await update.mutateAsync({
        id: row.id,
        revision: row.revision,
        version: row.version ?? 0,
        action,
        target,
        targetRevision,
      });
      say("Review saved.");
      setPages([]);
    } catch {
      say("Could not confirm the change. Check the refreshed records.");
    }
    await Promise.all([
      utils.contact.websiteInbox.invalidate(),
      utils.contact.enquiryMatches.invalidate(),
    ]);
  }
  if (!row.repeatCount && row.review === "unique") return null;
  return (
    <section className="space-y-3 rounded-xl border p-4">
      <button
        className="font-semibold underline"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {reviewLabels[row.review as Review]}
        {row.parentId ? " · #" + row.parentId : ""}
        {row.repeatCount ? " · Confirmed repeats " + row.repeatCount : ""}{" "}
        {open ? "−" : "+"}
      </button>
      {open && (
        <>
          <p className="text-sm">
            Compare details before linking. A shared address or number can
            belong to different customers. Each record keeps its own status and
            notes.
          </p>
          <fieldset disabled={update.isPending} className="space-y-3">
            {row.review === "pending" ? (
              <button
                className="rounded-lg border p-2"
                onClick={() => decide("separate")}
              >
                Keep separate
              </button>
            ) : (
              row.review !== "unique" && (
                <button
                  className="rounded-lg border p-2"
                  onClick={() => decide("pending")}
                >
                  Undo decision
                </button>
              )
            )}
            {q.isError ? (
              <button onClick={() => q.refetch()}>
                Unable to load · Retry
              </button>
            ) : !q.data ? (
              "Loading history…"
            ) : (
              q.data.rows.map((r) => (
                <article className="space-y-1 border-t py-3" key={r.id}>
                  <p className="text-sm">
                    {r.related} · {r.submitted} · {r.source}
                  </p>
                  <Link
                    className="font-semibold underline"
                    href={"/admin/leads/" + r.id}
                  >
                    #{r.id} · {r.name}
                  </Link>
                  <p>
                    {r.email} · {r.phone}
                  </p>
                  <p className="text-sm">
                    {r.by_email && r.by_phone
                      ? "Email and phone match"
                      : r.by_email
                        ? "Email matches"
                        : r.by_phone
                          ? "Phone matches"
                          : "Contact details changed"}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{r.preview}</p>
                  {row.review === "pending" && r.id < row.id && (
                    <button
                      className="rounded-lg bg-emerald-900 px-3 py-2 text-white"
                      onClick={() => decide("linked", r.id, r.revision)}
                    >
                      Link as repeat of #{r.id}
                    </button>
                  )}
                </article>
              ))
            )}
            <div className="flex justify-between">
              {pages.length > 0 && (
                <button onClick={() => setPages(pages.slice(0, -1))}>
                  Newer records
                </button>
              )}
              {q.data?.more && (
                <button
                  onClick={() =>
                    setPages([...pages, q.data.rows[q.data.rows.length - 1].id])
                  }
                >
                  Older records
                </button>
              )}
            </div>
          </fieldset>
          <p role="status">{notice}</p>
        </>
      )}
    </section>
  );
}
