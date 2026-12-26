import { trpc } from "@/lib/trpc";

const labels = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  discovery: "Discovery",
  proposal_sent: "Proposal sent",
  negotiation: "Negotiation",
  on_hold: "On hold",
  won: "Won",
  lost: "Lost",
  closed: "Closed (legacy)",
};
type Stage = keyof typeof labels;
export default function FounderOverview({
  showLeads,
}: {
  showLeads: (stage: Stage | "all") => void;
}) {
  const pipeline = trpc.contact.pipeline.useQuery(undefined, {
    retry: false,
    refetchInterval: 30000,
  });
  const recent = trpc.contact.getLeads.useQuery(
    { page: 1, limit: 5, status: "all", source: "all" },
    { retry: false, refetchInterval: 30000 },
  );
  if (pipeline.isError)
    return <p role="alert">Pipeline unavailable. Try Refresh.</p>;
  if (!pipeline.data) return <p role="status">Loading pipeline…</p>;
  const rows = pipeline.data;
  const count = (key: Stage) => rows.find((r) => r.status === key)?.total ?? 0;
  const open = rows.filter(
    (r) => !["won", "lost", "closed"].includes(r.status),
  );
  const pending = open.reduce((n, r) => n + r.total, 0);
  const known = open.reduce((n, r) => n + r.known, 0);
  const due = open.reduce((n, r) => n + r.due, 0);
  const value = open.reduce((n, r) => n + Number(r.value), 0);
  const decided = count("won") + count("lost");
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <section className="space-y-5 py-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Pending", pending, "Includes on hold"],
          [
            "Open value",
            known
              ? value.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                })
              : "—",
            pending - known + " missing estimates",
          ],
          ["Follow-ups due", due, "Today and overdue · IST"],
          [
            "Win rate",
            decided ? ((100 * count("won")) / decided).toFixed(1) + "%" : "—",
            "Won ÷ (won + lost)",
          ],
        ].map(([title, num, caption]) => (
          <div key={title} className="rounded-2xl border p-4">
            <p>{title}</p>
            <strong className="block break-words py-2 text-2xl">{num}</strong>
            <small>{caption}</small>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl bg-[#063f34] p-6 text-white">
          <h2 className="mb-3 text-lg font-semibold">Sales pipeline</h2>
          {(Object.keys(labels) as Stage[]).map((k) => (
            <button
              key={k}
              className="grid w-full grid-cols-[8rem_1fr_3rem] items-center py-2 text-left text-sm hover:underline"
              onClick={() => showLeads(k)}
            >
              {labels[k]}
              <span className="h-2 rounded bg-white/15">
                <span
                  className="block h-full rounded bg-emerald-300"
                  style={{ width: (100 * count(k)) / max + "%" }}
                />
              </span>
              <b className="text-right">{count(k)}</b>
            </button>
          ))}
        </div>
        <div className="rounded-2xl border p-6">
          <button
            className="float-right underline"
            onClick={() => showLeads("all")}
          >
            View all
          </button>
          <h2 className="mb-4 font-semibold">Recent enquiries</h2>
          {recent.isError
            ? "Enquiries unavailable"
            : !recent.data
              ? "Loading…"
              : !recent.data.data.length
                ? "No enquiries yet."
                : recent.data.data.map((r) => (
                    <div className="break-words border-t py-4" key={r.id}>
                      <b>{r.fullName}</b>
                      <p className="text-sm">
                        #{r.id} · {labels[r.status]} ·{" "}
                        {new Date(r.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  ))}
        </div>
      </div>
    </section>
  );
}
