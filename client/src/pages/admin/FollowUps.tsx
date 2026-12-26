import { useState } from "react";
import { trpc } from "@/lib/trpc";

const tabs = { overdue: "Overdue", today: "Today", upcoming: "Upcoming" };
const actions = {
  log: "Log contact",
  reschedule: "Reschedule",
  complete: "Complete",
};
const channels = ["Phone", "Email", "WhatsApp", "Meeting", "Internal"] as const;
const field = "mt-1 w-full rounded-lg border bg-background p-3";
export default function FollowUps({
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const [bucket, setBucket] = useState<keyof typeof tabs>("today");
  const [page, setPage] = useState(1);
  const [notice, message] = useState("");
  const utils = trpc.useUtils();
  const query = trpc.contact.followUps.useQuery(
    { bucket, page },
    { retry: false, refetchInterval: 30000 },
  );
  const data = query.data;
  type Row = NonNullable<typeof data>["rows"][number];
  const [lead, select] = useState<Row | null>(null);
  const [action, choose] = useState<keyof typeof actions>("log");
  const [channel, setChannel] = useState<(typeof channels)[number]>("Phone");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const history = trpc.contact.history.useQuery(lead?.id ?? 1, {
    enabled: !!lead,
    retry: false,
  });
  const stale =
    !!lead &&
    (query.isError ||
      !data?.rows.some(
        (r) => r.id === lead.id && r.revision === lead.revision,
      ));
  const save = trpc.contact.recordFollowUp.useMutation({
    retry: false,
    onSuccess: (result, input) => {
      select(null);
      message(
        "#" +
          result.id +
          " · " +
          {
            log: "Contact logged",
            reschedule: "Rescheduled",
            complete: "Completed",
          }[input.action] +
          (result.followUp
            ? " · Next due " + result.followUp
            : " · Reminder cleared"),
      );
      if (input.action !== "log" && page > 1 && data?.rows.length === 1)
        setPage(1);
    },
    onError: () => {
      select(null);
      message(
        "Could not confirm the save. Refresh and check history before retrying.",
      );
    },
    onSettled: async () => {
      await Promise.all([
        utils.contact.followUps.invalidate(),
        utils.contact.history.invalidate(),
        utils.contact.getLeads.invalidate(),
        utils.contact.pipeline.invalidate(),
      ]);
    },
  });
  const total = data?.summary[bucket] ?? 0;
  const pages = Math.max(1, Math.ceil(total / (data?.limit ?? 20)));
  const invalid = action === "reschedule" && (!date || date === lead?.followUp);
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Follow-ups</h1>
          <p className="text-sm opacity-75">
            India time · {data?.summary.date} · Updates every 30 seconds
          </p>
        </div>
        <div className="flex gap-4">
          <button
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </button>
          <button onClick={logout}>Sign out</button>
        </div>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed. Please retry.</p>}
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(tabs) as (keyof typeof tabs)[]).map((k) => (
          <button
            key={k}
            aria-pressed={bucket === k}
            className="rounded-xl border p-2 text-left text-sm aria-pressed:bg-[#063f34] aria-pressed:text-white sm:p-5"
            onClick={() => {
              setPage(1);
              setBucket(k);
              message("");
            }}
          >
            {tabs[k]}
            <strong className="block text-2xl">
              {query.isError ? "—" : (data?.summary[k] ?? "—")}
            </strong>
          </button>
        ))}
      </div>
      <p role="status">{notice}</p>
      {query.isError ? (
        <p role="alert">Unable to load reminders. Try Refresh.</p>
      ) : !data ? (
        <p>Loading…</p>
      ) : !data.rows.length ? (
        <p>
          No reminders on this page. Schedule a date in Leads → View details.
        </p>
      ) : (
        data.rows.map((row) => (
          <article
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5"
          >
            <div className="min-w-0 flex-1 break-words">
              <small>
                #{row.id} · {row.status.replace(/_/g, " ")} · {row.followUp}
              </small>
              <h2 className="font-semibold">{row.fullName}</h2>
              <p>{row.company}</p>
              <p className="line-clamp-2 text-sm opacity-75">
                {row.changeNote}
              </p>
            </div>
            <button
              className="rounded-lg bg-[#063f34] px-4 py-3 text-white"
              disabled={save.isPending}
              onClick={() => {
                select(row);
                setNote("");
                setDate("");
                choose("log");
                setChannel("Phone");
                message("");
              }}
            >
              Manage
            </button>
          </article>
        ))
      )}
      {(page > 1 || pages > 1) && (
        <div className="flex justify-between">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          Page {page} of {pages}
          <button disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
      {lead && (
        <dialog
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          aria-labelledby="reminder-title"
          onCancel={(e) => {
            e.preventDefault();
            if (!save.isPending) select(null);
          }}
          className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-lg overflow-auto rounded-2xl bg-background p-6 text-foreground backdrop:bg-black/50"
        >
          <h2 id="reminder-title" className="break-words text-xl font-semibold">
            {lead.fullName}
          </h2>
          <p>
            #{lead.id} · Due {lead.followUp} IST
          </p>
          <p className="my-3 break-all text-sm underline">
            <a href={"tel:" + lead.phone.replace(/[^+0-9]/g, "")}>
              {lead.phone}
            </a>{" "}
            ·{" "}
            <a
              href={
                "mailto:" + encodeURIComponent(lead.email).replace("%40", "@")
              }
            >
              {lead.email}
            </a>
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                !stale &&
                !invalid &&
                !save.isPending &&
                lead.followUp &&
                note.trim()
              )
                save.mutate({
                  id: lead.id,
                  revision: lead.revision,
                  previous: lead.followUp,
                  action,
                  channel,
                  note: note.trim(),
                  next: date || null,
                });
            }}
          >
            <fieldset
              disabled={save.isPending || stale}
              className="grid gap-4 text-sm"
            >
              <label>
                Action
                <select
                  className={field}
                  value={action}
                  onChange={(e) => {
                    choose(e.target.value as keyof typeof actions);
                    setDate("");
                  }}
                >
                  {Object.entries(actions).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Channel
                <select
                  className={field}
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as typeof channel)}
                >
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              {action !== "log" && (
                <label>
                  {action === "complete"
                    ? "Next reminder (optional)"
                    : "New date"}
                  <input
                    type="date"
                    className={field}
                    min={data?.summary.date}
                    required={action === "reschedule"}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
              )}
              <label>
                Outcome or reason
                <textarea
                  className={field}
                  required
                  maxLength={800}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <p>
                {action === "log"
                  ? "Keeps the current reminder."
                  : invalid
                    ? "Choose a different date."
                    : date
                      ? "Reminder set for " + date
                      : "Clears this reminder."}{" "}
                Sales stage stays unchanged.
              </p>
            </fieldset>
            {stale && !save.isPending && (
              <p role="alert">Record changed. Close and refresh.</p>
            )}
            <details className="my-4 text-sm">
              <summary>History · latest 50 changes</summary>
              {history.isError
                ? "History unavailable"
                : !history.data
                  ? "Loading…"
                  : !history.data.length
                    ? "No entries yet."
                    : history.data.map((h) => (
                        <p key={h.id} className="break-words border-b py-2">
                          {new Date(h.changedAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}{" "}
                          IST · {h.previous} → {h.status} ·{" "}
                          {h.note || "Updated"}
                        </p>
                      ))}
            </details>
            <div className="flex justify-end gap-4">
              <button
                type="button"
                disabled={save.isPending}
                onClick={() => select(null)}
              >
                Cancel
              </button>
              <button
                className="rounded-lg bg-[#063f34] px-4 py-3 text-white disabled:opacity-50"
                disabled={stale || invalid || !note.trim() || save.isPending}
              >
                {save.isPending ? "Saving…" : "Confirm"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}
