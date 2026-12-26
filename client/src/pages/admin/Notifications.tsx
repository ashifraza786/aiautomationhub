import EnquiryActivity from "./EnquiryActivity";
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

function Reminder({ draft }: { draft: string }) {
  const [message, setMessage] = useState("");
  return (
    <details className="mt-3">
      <summary className="cursor-pointer font-semibold">
        Review payment reminder
      </summary>
      <p className="my-2 text-sm">
        Check the latest balance and recipient before sending manually.
      </p>
      <textarea
        aria-label="Payment reminder"
        readOnly
        className="w-full rounded-xl border bg-background p-3"
        rows={5}
        value={draft}
        onFocus={(e) => e.target.select()}
      />
      <button
        className="rounded-lg bg-emerald-900 px-4 py-2 text-white"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(draft);
            setMessage("Copied. Nothing sent.");
          } catch {
            setMessage("Select the text above and copy manually.");
          }
        }}
      >
        Copy reminder
      </button>{" "}
      <span role="status">{message}</span>
    </details>
  );
}
const colors = {
  Blocked: "bg-red-100 text-red-950",
  Overdue: "bg-orange-100 text-orange-950",
  Today: "bg-amber-100 text-amber-950",
  Upcoming: "bg-blue-100 text-blue-950",
  Unpaid: "bg-purple-100 text-purple-950",
};
export default function Notifications({
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const [state, setState] = useState("All"),
    [kind, setKind] = useState("All"),
    [search, setSearch] = useState("");
  const q = trpc.contact.notifications.useQuery(undefined, {
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });
  const rows = q.data?.rows ?? [];
  const filtered = rows.filter(
    (r) =>
      (state === "All" || state === r.state) &&
      (kind === "All" || kind === r.kind) &&
      r.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <main className="min-w-0 flex-1 space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="mr-auto text-3xl font-bold">Notifications</h1>
        <button
          disabled={q.isFetching}
          className="rounded-xl border px-4 py-2"
          onClick={() => q.refetch()}
        >
          {q.isFetching ? "Refreshing…" : "Refresh"}
        </button>
        <button onClick={logout}>Sign out</button>
      </header>
      <EnquiryActivity />
      {logoutFailed && <p role="alert">Sign-out failed. Try again.</p>}
      {q.isError ? (
        <p role="alert">Unable to confirm current records. Refresh to retry.</p>
      ) : !q.data ? (
        <p>Loading records…</p>
      ) : (
        <>
          <p>
            Due through {q.data.end} · India time. Also includes all blocked
            tasks and unpaid expenses. Update the source record to clear an
            alert.
          </p>
          <div className="flex flex-wrap gap-2">
            {["All", ...Object.keys(colors)].map((s) => (
              <button
                key={s}
                aria-pressed={state === s}
                onClick={() => setState(s)}
                className="rounded-xl border px-4 py-3 aria-pressed:bg-emerald-900 aria-pressed:text-white"
              >
                {s} ·{" "}
                {s === "All"
                  ? rows.length
                  : rows.filter((r) => r.state === s).length}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              className="min-w-0 flex-1 rounded-xl border bg-background p-3"
              aria-label="Search notifications"
              placeholder="Search name, task or reference"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Source"
              className="rounded-xl border bg-background p-3"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              {[
                "All",
                "Follow-up",
                "Project",
                "Task",
                "Invoice",
                "Expense",
              ].map((k) => (
                <option key={k} value={k}>
                  {k === "All" ? "All sources" : k}
                </option>
              ))}
            </select>
          </div>
          {!filtered.length && (
            <p>
              {rows.length
                ? "No matches. Try a different filter."
                : "No open alerts in this window."}
            </p>
          )}
          {filtered.map((r, i) => (
            <article
              key={r.title + r.date + i}
              className="rounded-2xl border p-5"
            >
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span
                  className={
                    "rounded-full px-3 py-1 font-medium " + colors[r.state]
                  }
                >
                  {r.state}
                </span>
                {r.kind} · {r.kind === "Expense" ? "Incurred" : "Due"} {r.date}
                <Link href={r.link} className="ml-auto font-semibold underline">
                  {r.kind === "Invoice"
                    ? "Open invoices"
                    : r.kind === "Expense"
                      ? "Open finance"
                      : "Open record"}{" "}
                  →
                </Link>
              </div>
              <h2 className="mt-3 break-words text-lg font-semibold">
                {r.title}
              </h2>
              {r.draft && <Reminder draft={r.draft} />}
            </article>
          ))}
        </>
      )}
    </main>
  );
}
