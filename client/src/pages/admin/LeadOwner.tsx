import { useState } from "react";
import { trpc } from "@/lib/trpc";
type Person = { id: number; name: string; role: string; total: number };
type Row = {
  id: number;
  ownerId: number | null;
  ownerName: string | null;
  ownerVersion: number | null;
};
const stamp = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
export default function LeadOwner({
  row,
  people,
}: {
  row: Row;
  people: Person[];
}) {
  const [open, toggle] = useState(false);
  const [msg, say] = useState("");
  const q = trpc.contact.ownershipHistory.useQuery(row.id, {
    enabled: open,
    retry: false,
    gcTime: 0,
  });
  const save = trpc.contact.assignEnquiry.useMutation();
  const utils = trpc.useUtils();
  const current = people.find((p) => p.id === row.ownerId);
  return (
    <section className="space-y-3 rounded-xl border p-4 text-sm">
      <button
        aria-expanded={open}
        className="flex w-full flex-wrap justify-between gap-2 text-left"
        onClick={() => toggle(!open)}
      >
        <strong>
          {row.ownerId
            ? (current?.name ?? row.ownerName) + " #" + row.ownerId
            : "Unassigned"}
        </strong>
        <span className="underline">
          {open ? "Close" : "Manage owner & history"}
        </span>
      </button>
      {open && (
        <>
          {row.ownerId && !current && (
            <p>
              Owner unavailable in the current directory. Check team access
              before transferring.
            </p>
          )}
          <form
            className="space-y-3"
            key={row.ownerVersion ?? 0}
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const ownerId = Number(data.get("owner")) || null;
              if (ownerId === row.ownerId) {
                say("Choose a different owner.");
                return;
              }
              if (
                !window.confirm(
                  "Save this ownership change for lead #" + row.id + "?",
                )
              )
                return;
              try {
                await save.mutateAsync({
                  leadId: row.id,
                  ownerId,
                  version: row.ownerVersion ?? 0,
                  note: String(data.get("note") ?? ""),
                });
                say("Ownership updated.");
              } catch {
                say(
                  "Could not confirm the change. Review the latest owner and try again.",
                );
              }
              await Promise.all([
                utils.contact.leadIntelligence.invalidate(),
                utils.contact.timeline.invalidate({ leadId: row.id }),
                utils.contact.websiteInbox.invalidate(),
                utils.contact.enquiryOwners.invalidate(),
                utils.contact.ownershipHistory.invalidate(row.id),
              ]);
            }}
          >
            <select
              required
              aria-label="New lead owner"
              name="owner"
              className="w-full rounded-lg border bg-background p-2"
              defaultValue=""
            >
              <option value="" disabled>
                Choose owner
              </option>
              {row.ownerId && <option value="0">Remove assignment</option>}
              {people.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === row.ownerId}>
                  {p.name} #{p.id} · {p.role} · {p.total} website inbox
                </option>
              ))}
            </select>
            <p>
              Ownership records responsibility only. Employee accounts cannot
              open CRM leads.
            </p>
            <input
              name="note"
              aria-label="Handover note"
              maxLength={300}
              className="w-full rounded-lg border bg-background p-2"
              placeholder="Optional handover note"
            />
            <button
              disabled={save.isPending || (!row.ownerId && !people.length)}
              className="rounded-lg bg-emerald-900 px-3 py-2 text-white disabled:opacity-50"
            >
              Save owner
            </button>
          </form>
          <p role="status">{msg}</p>
          <h3 className="font-semibold">Assignment history · IST</h3>
          {q.isError ? (
            <button onClick={() => q.refetch()}>Retry history</button>
          ) : !q.data ? (
            "Loading…"
          ) : !q.data.length ? (
            "No assignments yet."
          ) : (
            q.data.map((entry, i, all) => {
              const prev = all[i + 1];
              return (
                <div key={entry.id} className="border-t pt-2">
                  <p>
                    {prev?.ownerId
                      ? prev.ownerName + " #" + prev.ownerId
                      : "Unassigned"}{" "}
                    →{" "}
                    {entry.ownerId
                      ? entry.ownerName + " #" + entry.ownerId
                      : "Unassigned"}
                  </p>
                  <p>
                    {stamp.format(new Date(entry.changedAt))} ·{" "}
                    {entry.changedBy}
                  </p>
                  {entry.note && <p>{entry.note}</p>}
                </div>
              );
            })
          )}
        </>
      )}
    </section>
  );
}
