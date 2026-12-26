import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
const categories = [
  "All",
  "Login",
  "MFA",
  "Password",
  "Role",
  "Recovery",
  "Session",
] as const;
const outcomes = ["All", "Failed", "Success"] as const;
const stamp = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});
export default function SecurityHistory() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [category, choose] = useState<(typeof categories)[number]>("All");
  const [outcome, filter] = useState<(typeof outcomes)[number]>("All");
  const [pages, setPages] = useState<number[]>([]);
  const alerts = trpc.auth.securityAlerts.useQuery(undefined, {
    retry: false,
    gcTime: 0,
    refetchInterval: 30000,
  });
  const q = trpc.auth.securityEvents.useQuery(
    { category, outcome, before: pages[pages.length - 1] },
    {
      enabled: open,
      retry: false,
      gcTime: 0,
      refetchInterval: open && !pages.length ? 30000 : false,
    },
  );
  const rows = q.data?.rows ?? [];
  return (
    <div className="mb-4 text-sm">
      <button
        className="rounded-lg border border-white/30 p-3 text-left"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        Security history
        {alerts.isError ? (
          <span className="block text-amber-200">Alerts unavailable</span>
        ) : (
          alerts.data?.warning && (
            <span
              className="mt-2 block rounded bg-amber-100 p-2 text-amber-950"
              role="alert"
            >
              {alerts.data.failures} failed logins · 15 min
            </span>
          )
        )}
      </button>
      <dialog
        className="m-auto max-h-[88vh] w-[min(94vw,46rem)] overflow-auto rounded-2xl bg-white p-5 text-slate-900 backdrop:bg-black/60"
        ref={dialog}
        onClose={() => {
          setOpen(false);
          setPages([]);
        }}
      >
        <header className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Security history</h2>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <p className="my-3">
          Founder account and team access changes · India time
        </p>
        {alerts.isError ? (
          <p>Alert check unavailable.</p>
        ) : (
          alerts.data && (
            <p
              className={
                alerts.data.warning
                  ? "rounded-xl bg-amber-100 p-4 text-amber-950"
                  : "rounded-xl bg-slate-100 p-4"
              }
            >
              Failed founder logins in the last 15 minutes ·{" "}
              {alerts.data.failures}
              {alerts.data.warning && (
                <strong className="mt-2 block">
                  Review recent sign-ins. If you see an unfamiliar device, sign
                  out all devices and change your password.
                </strong>
              )}
            </p>
          )
        )}
        <div className="my-4 flex flex-wrap items-center gap-3">
          <select
            className="rounded-lg border p-2"
            aria-label="Event type"
            value={category}
            onChange={(e) => {
              choose(e.target.value as typeof category);
              setPages([]);
            }}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All events" : c}
              </option>
            ))}
          </select>
          <select
            className="rounded-lg border p-2"
            aria-label="Result"
            value={outcome}
            onChange={(e) => {
              filter(e.target.value as typeof outcome);
              setPages([]);
            }}
          >
            {outcomes.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All results" : c}
              </option>
            ))}
          </select>
          <button
            className="underline"
            disabled={q.isFetching}
            onClick={() => {
              void alerts.refetch();
              if (pages.length) setPages([]);
              else void q.refetch();
            }}
          >
            Refresh latest
          </button>
        </div>
        {q.isError ? (
          <p role="alert">History unavailable. Refresh to retry.</p>
        ) : q.isLoading ? (
          <p>Loading events…</p>
        ) : !rows.length ? (
          <p>No matching events.</p>
        ) : (
          <ol>
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex items-start justify-between gap-3 border-t py-4"
              >
                <div>
                  <strong>{r.event}</strong>
                  {r.detail && <p>{r.detail}</p>}
                  <p className="text-xs text-slate-600">
                    {stamp.format(new Date(r.occurredAt))} IST · #{r.id}
                  </p>
                </div>
                <span
                  className={
                    r.outcome === "Failed"
                      ? "rounded-full bg-red-100 px-3 py-1 text-red-900"
                      : "rounded-full bg-emerald-100 px-3 py-1 text-emerald-950"
                  }
                >
                  {r.outcome}
                </span>
              </li>
            ))}
          </ol>
        )}
        <footer className="mt-3 flex justify-between">
          <button
            disabled={!pages.length}
            className="disabled:opacity-40"
            onClick={() => {
              setPages(pages.slice(0, -1));
              dialog.current?.scrollTo(0, 0);
            }}
          >
            ← Newer
          </button>
          <span>Page {pages.length + 1}</span>
          <button
            disabled={!q.data?.more}
            className="disabled:opacity-40"
            onClick={() => {
              setPages([...pages, rows[rows.length - 1].id]);
              dialog.current?.scrollTo(0, 0);
            }}
          >
            Older →
          </button>
        </footer>
      </dialog>
    </div>
  );
}
