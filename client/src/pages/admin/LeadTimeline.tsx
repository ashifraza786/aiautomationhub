import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { priority } from "./LeadQualification";
const kinds = ["All", "CRM", "Research", "Qualification", "Ownership"] as const;
const factors = [
  "Problem severity",
  "Solution fit",
  "Budget readiness",
  "Decision-maker access",
  "Urgency",
];
const btn = "rounded-lg border px-3 py-2 disabled:opacity-40";
export default function LeadTimeline({ leadId }: { leadId: number }) {
  const [kind, choose] = useState<(typeof kinds)[number]>("All"),
    [page, go] = useState(1);
  const q = trpc.contact.timeline.useQuery(
    { leadId, kind, page },
    { retry: false, gcTime: 0 },
  );
  return (
    <section className="space-y-4 rounded-2xl border p-5 text-sm">
      <h2 className="text-lg font-semibold">Lead activity</h2>
      <div className="flex flex-wrap gap-2">
        {kinds.map((k) => (
          <button
            type="button"
            key={k}
            className={
              btn + " aria-pressed:bg-emerald-900 aria-pressed:text-white"
            }
            aria-pressed={k === kind}
            onClick={() => {
              choose(k);
              go(1);
            }}
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          className={btn}
          disabled={q.isFetching}
          onClick={() => {
            if (page === 1) void q.refetch();
            else go(1);
          }}
        >
          Refresh latest
        </button>
      </div>
      {q.isError ? (
        <p role="alert">Activity unavailable. Try refreshing.</p>
      ) : !q.data ? (
        <p>Loading…</p>
      ) : !q.data.items.length ? (
        <p>No activity for this selection.</p>
      ) : (
        <ol className="border-l pl-4">
          {q.data.items.map((e) => (
            <li key={e.kind + e.id} className="border-b py-3 break-words">
              <strong>{e.kind}</strong> ·{" "}
              {new Date(e.at).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST
              {e.kind === "Qualification" ? (
                <>
                  <p>
                    {priority(e.prior)} → {priority(e.current)}
                  </p>
                  {factors.map((f, i) => {
                    const a = e.prior?.[i] ?? null,
                      b = e.current?.[i] ?? null;
                    return a === b ? null : (
                      <p key={f}>
                        {f} · {a ?? "Unknown"} → {b ?? "Unknown"}
                      </p>
                    );
                  })}
                </>
              ) : (
                <p>
                  {e.kind === "Research" ? "Fields changed · " : ""}
                  {e.summary}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={btn}
          disabled={page === 1}
          onClick={() => go(page - 1)}
        >
          Newer
        </button>
        Page {page}
        <button
          type="button"
          className={btn}
          disabled={!q.data?.more}
          onClick={() => go(page + 1)}
        >
          Older
        </button>
      </div>
    </section>
  );
}
