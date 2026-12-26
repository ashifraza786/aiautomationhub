type Group = {
  dimension: string;
  label: string;
  total: number;
  active: number;
  won: number;
  late: number;
};
function rate(n: number, total: number) {
  return total ? ((100 * n) / total).toFixed(1) + "%" : "—";
}
export default function LeadAnalytics({
  data,
  total,
  all,
  showAll,
}: {
  data: { won: number; groups: Group[] };
  total: number;
  all: boolean;
  showAll: () => void;
}) {
  const group = (d: string) => data.groups.filter((g) => g.dimension === d);
  function bars(d: string, labels: string[]) {
    const items = group(d);
    return labels.map((label) => {
      const count = items.find((x) => x.label === label)?.total ?? 0;
      return (
        <div key={label} className="space-y-1">
          <div className="flex justify-between gap-2">
            <span>{label}</span>
            <span className="tabular-nums">
              {count} · {rate(count, total)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-emerald-500/10">
            <div
              className="h-full rounded-full bg-emerald-600"
              style={{ width: total ? rate(count, total) : "0%" }}
            />
          </div>
        </div>
      );
    });
  }
  const panel = "min-w-0 space-y-4 rounded-2xl border p-5";
  return (
    <section className="space-y-4 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#063f34] p-5 text-white">
        <div>
          <h2 className="text-xl font-semibold">Lead performance</h2>
          <p>All {total} matching leads across pages · Current status</p>
        </div>
        {all ? (
          <div>
            <strong className="text-2xl">{rate(data.won, total)}</strong>
            <p>
              {data.won} won out of {total} matching leads
            </p>
          </div>
        ) : (
          <button
            type="button"
            className="rounded-lg bg-white px-4 py-2 text-emerald-950"
            onClick={showAll}
          >
            Show all stages for conversion
          </button>
        )}
      </header>
      {total === 0 ? (
        <p>No matching leads. Try clearing a filter.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={panel}>
            <h3 className="font-semibold">Qualification</h3>
            {bars("priority", ["Hot", "Warm", "Cold", "Unscored"])}
          </div>
          <div className={panel}>
            <h3 className="font-semibold">Research progress</h3>
            {bars("research", [
              "Not started",
              "In progress",
              "Verified evidence",
            ])}
            <p>
              Verified evidence requires a source, finding and verification
              date.
            </p>
          </div>
          {["source", "owner"].map((d) => {
            const owner = d === "owner";
            return (
              <div key={d} className={panel}>
                <h3 className="font-semibold">
                  {owner ? "Team workload" : "Source performance"}
                </h3>
                <div className="max-h-72 overflow-auto">
                  <table className="w-full text-right tabular-nums">
                    <thead className="sticky top-0 bg-background">
                      <tr>
                        <th className="text-left">
                          {owner ? "Owner" : "Source"}
                        </th>
                        <th>Leads</th>
                        {owner ? (
                          <>
                            <th>Active</th>
                            <th>Overdue</th>
                          </>
                        ) : all ? (
                          <>
                            <th>Won</th>
                            <th>Won %</th>
                          </>
                        ) : (
                          <th>Overdue</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {group(d)
                        .sort((a, b) =>
                          owner ? b.active - a.active : b.total - a.total,
                        )
                        .map((g) => (
                          <tr key={g.label} className="border-t">
                            <th
                              className="py-3 text-left font-normal break-all"
                              scope="row"
                            >
                              {g.label}
                            </th>
                            <td>{g.total}</td>
                            {owner ? (
                              <>
                                <td>{g.active}</td>
                                <td>{g.late}</td>
                              </>
                            ) : all ? (
                              <>
                                <td>{g.won}</td>
                                <td>{rate(g.won, g.total)}</td>
                              </>
                            ) : (
                              <td>{g.late}</td>
                            )}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
