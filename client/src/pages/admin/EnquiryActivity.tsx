import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
const kinds = ["New", "Assignment", "Duplicate", "Spam", "Status"] as const;
const modes = ["All", "Unread", "Read", "My assignments"] as const;
const time = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
export default function EnquiryActivity({ leadId }: { leadId?: number }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<(typeof modes)[number]>("All");
  const [kind, setKind] = useState<(typeof kinds)[number]>();
  const [pages, go] = useState<number[]>([]);
  const utils = trpc.useUtils();
  const q = trpc.contact.enquiryActivity.useQuery(
    { leadId, kind, mode, before: pages[pages.length - 1] },
    {
      enabled: !leadId || open,
      retry: false,
      gcTime: 0,
      refetchInterval: !pages.length && (!leadId || open) ? 30000 : false,
    },
  );
  const change = trpc.contact.readEnquiryEvent.useMutation({
    onSuccess: async () => {
      await utils.contact.enquiryActivity.invalidate();
    },
  });
  return (
    <section className="space-y-3 rounded-xl border p-4 text-sm">
      <button
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          go([]);
        }}
        className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
      >
        <strong>
          {leadId ? "Activity timeline" : "Enquiry notifications"}
        </strong>
        <span>
          {q.isError ? (
            "Unavailable"
          ) : q.data ? (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-950">
              {q.data.unread} unread
            </span>
          ) : null}{" "}
          {open ? "Hide" : "View"}
        </span>
      </button>
      {open && (
        <>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Read status"
              className="rounded-lg border bg-background p-2"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as typeof mode);
                go([]);
              }}
            >
              {modes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <select
              aria-label="Activity type"
              className="rounded-lg border bg-background p-2"
              value={kind ?? ""}
              onChange={(e) => {
                setKind(kinds.find((k) => k === e.target.value));
                go([]);
              }}
            >
              <option value="">All types</option>
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <button
              onClick={() => (pages.length ? go([]) : void q.refetch())}
              className="underline"
            >
              Refresh latest
            </button>
          </div>
          <p>Times in IST · Unread count includes all filters.</p>
          {change.isError && (
            <p role="alert">Could not save read status. Please retry.</p>
          )}
          {q.isError ? (
            <p role="alert">Activity unavailable. Refresh to retry.</p>
          ) : !q.data ? (
            <p>Loading activity…</p>
          ) : !q.data.rows.length ? (
            <p>No matching activity.</p>
          ) : (
            q.data.rows.map((r) => (
              <article
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 border-t py-3"
              >
                <div className="min-w-0 space-y-1 break-words">
                  <p className="text-xs">
                    {r.kind} · {time.format(new Date(r.at))}
                  </p>
                  <p className={r.readAt ? "" : "font-bold"}>
                    {!r.readAt && "● "}
                    {r.title}
                  </p>
                  {r.queue === "inbox" ? (
                    <Link
                      className="underline"
                      href={"/admin/leads/" + r.leadId}
                    >
                      Open lead #{r.leadId}
                    </Link>
                  ) : (
                    <Link className="underline" href="/admin/enquiries">
                      #{r.leadId} ·{" "}
                      {r.queue === "spam" ? "Spam" : "Spam review"}
                    </Link>
                  )}
                </div>
                <button
                  className="rounded-lg border px-3 py-2"
                  disabled={change.isPending}
                  onClick={() => change.mutate({ id: r.id, read: !r.readAt })}
                >
                  {r.readAt ? "Mark unread" : "Mark read"}
                </button>
              </article>
            ))
          )}
          <div className="flex justify-between">
            <button
              disabled={!pages.length}
              className="disabled:opacity-40"
              onClick={() => go(pages.slice(0, -1))}
            >
              ← Newer
            </button>
            <button
              disabled={!q.data?.more}
              className="disabled:opacity-40"
              onClick={() => {
                if (q.data?.more)
                  go([...pages, q.data.rows[q.data.rows.length - 1].id]);
              }}
            >
              Older →
            </button>
          </div>
        </>
      )}
    </section>
  );
}
