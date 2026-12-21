import { trpc } from "@/lib/trpc";
import { ArrowUpRight } from "lucide-react";

type Stage = "new" | "contacted" | "closed";

function useEnquiries(status: Stage | "all") {
  return trpc.contact.getLeads.useQuery(
    { page: 1, limit: 50, source: "all", status },
    { retry: false, refetchInterval: 30000 },
  );
}

export default function FounderOverview({
  showLeads,
}: {
  showLeads: (status: Stage | "all") => void;
}) {
  const all = useEnquiries("all");
  const fresh = useEnquiries("new");
  const contacted = useEnquiries("contacted");
  const closed = useEnquiries("closed");
  const groups = [
    ["new", "New", fresh],
    ["contacted", "Contacted", contacted],
    ["closed", "Closed", closed],
  ] as const;
  const pending =
    fresh.isError || contacted.isError || !fresh.data || !contacted.data
      ? "—"
      : (fresh.data.total + contacted.data.total).toLocaleString("en-IN");
  const recent = [...(all.data?.data ?? [])]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="grid gap-5 py-5 lg:grid-cols-[2fr_3fr]">
      <section className="rounded-2xl bg-[#073f34] p-6 text-white">
        <h2 className="text-sm font-medium text-emerald-100">
          Pending enquiries
        </h2>
        <p className="my-2 text-4xl font-semibold">{pending}</p>
        <p className="mb-5 text-xs text-emerald-100">
          New and contacted enquiries
        </p>
        {groups.map(([key, label, query]) => (
          <button
            key={key}
            onClick={() => showLeads(key)}
            className="flex w-full items-center gap-3 border-t border-white/20 py-4 text-left hover:underline"
          >
            {label}
            <strong className="ml-auto">
              {query.isError
                ? "—"
                : (query.data?.total.toLocaleString("en-IN") ?? "—")}
            </strong>
            <ArrowUpRight size={16} />
          </button>
        ))}
        {groups.some(([, , q]) => q.isError) && (
          <p role="alert">Some counts are unavailable. Try Refresh.</p>
        )}
      </section>
      <section className="min-w-0 rounded-2xl border bg-background p-6 text-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Recent enquiries</h2>
          <button
            className="text-sm underline"
            onClick={() => showLeads("all")}
          >
            View all
          </button>
        </div>
        <p className="mb-4 text-xs opacity-70">
          Latest five from the first results page
        </p>
        {all.isError ? (
          <p role="alert">Enquiries unavailable. Try Refresh.</p>
        ) : !all.data ? (
          <p role="status">Loading enquiries…</p>
        ) : !recent.length ? (
          <p>No enquiries yet.</p>
        ) : (
          recent.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center justify-between gap-2 border-t py-3"
            >
              <div className="min-w-0 break-words">
                <strong>{lead.fullName}</strong>
                <p className="text-xs opacity-75">
                  #{lead.id} ·{" "}
                  {new Date(lead.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-900 capitalize">
                {lead.status}
              </span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
