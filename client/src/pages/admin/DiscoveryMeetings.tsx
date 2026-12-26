import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  type Brief,
  statuses,
  modes,
  feasibility,
  missingForProposal,
} from "../../../../shared/discovery";

const initial: Brief = {
  title: "Discovery call",
  status: "Scheduled",
  mode: "Video call",
  duration: 30,
  location: "",
  participants: "",
  goal: "",
  workflow: "",
  requirements: "",
  budget: "",
  timeline: "",
  feasibility: "Not assessed",
  risks: "",
  notes: "",
  outcome: "",
  nextAction: "",
  owner: "",
  due: "",
};
type Draft = {
  target: { id: number; revision: number } | null;
  date: string;
  time: string;
  details: Brief;
};
const input =
  "mt-1 block w-full min-w-0 rounded-lg border bg-background p-3 text-foreground";
const primary =
  "rounded-lg bg-[#063f34] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50";
function ist(value: Date | string) {
  const d = new Date(value);
  return {
    date: d.toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" }),
    time: d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Kolkata",
    }),
  };
}
export default function DiscoveryMeetings({ leadId }: { leadId: number }) {
  const utils = trpc.useUtils();
  const query = trpc.contact.meetings.useQuery(leadId, {
    retry: false,
    gcTime: 0,
  });
  const [edit, setEdit] = useState<Draft | null>(null);
  const [message, say] = useState("");
  const save = trpc.contact.saveMeeting.useMutation({
    retry: false,
    onSuccess: async (row) => {
      setEdit(null);
      say("Saved · " + row.details.status);
      await utils.contact.meetings.invalidate(leadId);
    },
    onError: (e) =>
      say(
        e.data?.code === "CONFLICT"
          ? "The slot is occupied or the record changed. Check the list before retrying."
          : e.data?.code === "BAD_REQUEST"
            ? "Check the date, outcome and next action. Future meetings cannot be completed or marked no-show."
            : "Unable to save. Your edits are still here.",
      ),
  });
  const b = edit?.details;
  const gaps = b ? missingForProposal(b) : [];
  function patch(fields: Partial<Brief>) {
    if (edit) {
      setEdit({ ...edit, details: { ...edit.details, ...fields } });
      say("");
    }
  }
  const rows = query.data ?? [];
  return (
    <section className="rounded-2xl border p-5" aria-label="Discovery meetings">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Sales discovery</h2>
          <p className="text-sm opacity-75">
            Meetings in IST · Internal records only
          </p>
        </div>
        <button
          type="button"
          disabled={!!edit || save.isPending || !query.data}
          className={primary}
          onClick={() => {
            say("");
            setEdit({
              target: null,
              date: ist(new Date()).date,
              time: "",
              details: initial,
            });
          }}
        >
          New meeting
        </button>
      </header>
      {query.isError ? (
        <button type="button" onClick={() => void query.refetch()}>
          Could not load meetings · Retry
        </button>
      ) : query.isLoading ? (
        <p>Loading meetings…</p>
      ) : !rows.length ? (
        <p className="my-4">No meetings recorded yet.</p>
      ) : null}
      {!edit &&
        rows.map((row) => {
          const t = ist(row.startsAt);
          const d = row.details;
          return (
            <article
              key={row.id}
              className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-4"
            >
              <div className="min-w-0 break-words">
                <p className="text-sm">
                  {t.date} · {t.time} IST · {d.duration} min · {d.mode}
                </p>
                <h3 className="font-semibold">{d.title}</h3>
                <p className="text-sm">
                  {d.status}
                  {!missingForProposal(d).length
                    ? " · Ready for proposal review"
                    : ""}
                </p>
                {d.nextAction && (
                  <p className="text-sm">
                    Next:{" "}
                    {[d.nextAction, d.owner, d.due].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="rounded-lg border px-4 py-2"
                onClick={() => {
                  say("");
                  setEdit({
                    ...t,
                    target: { id: row.id, revision: row.revision },
                    details: d,
                  });
                }}
              >
                View / edit
              </button>
            </article>
          );
        })}
      {edit && b && (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!save.isPending) save.mutate({ ...edit, leadId });
          }}
        >
          <fieldset
            disabled={save.isPending}
            className="grid min-w-0 gap-4 text-sm sm:grid-cols-2"
          >
            <label>
              Meeting title
              <input
                required
                maxLength={160}
                className={input}
                value={b.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </label>
            <label>
              Meeting status
              <select
                className={input}
                value={b.status}
                onChange={(e) =>
                  patch({ status: e.target.value as Brief["status"] })
                }
              >
                {statuses.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Date (IST)
              <input
                required
                type="date"
                className={input}
                value={edit.date}
                onChange={(e) => setEdit({ ...edit, date: e.target.value })}
              />
            </label>
            <label>
              Start time (IST)
              <input
                required
                type="time"
                className={input}
                value={edit.time}
                onChange={(e) => setEdit({ ...edit, time: e.target.value })}
              />
            </label>
            <label>
              Duration in minutes
              <input
                required
                type="number"
                min={5}
                max={480}
                className={input}
                value={b.duration || ""}
                onChange={(e) => patch({ duration: Number(e.target.value) })}
              />
            </label>
            <label>
              Format
              <select
                className={input}
                value={b.mode}
                onChange={(e) =>
                  patch({ mode: e.target.value as Brief["mode"] })
                }
              >
                {modes.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Location or meeting link
              <input
                className={input}
                maxLength={500}
                value={b.location}
                onChange={(e) => patch({ location: e.target.value })}
              />
            </label>
            <label>
              Participants
              <input
                className={input}
                maxLength={600}
                value={b.participants}
                onChange={(e) => patch({ participants: e.target.value })}
              />
            </label>
            <h3 className="mt-3 text-lg font-semibold sm:col-span-2">
              Discovery questions
            </h3>
            {(
              [
                ["goal", "What outcome defines success?", 2000],
                ["workflow", "How does the process work today?", 2000],
                [
                  "requirements",
                  "Which features and integrations are required?",
                  4000,
                ],
                ["budget", "What budget or range was discussed?", 500],
                ["timeline", "What is the target delivery window?", 500],
                ["risks", "Which technical constraints remain?", 2000],
                ["notes", "Meeting notes", 5000],
                ["outcome", "Meeting outcome", 2000],
              ] as const
            ).map(([k, label, max]) => (
              <label key={k}>
                {label}
                <textarea
                  className={input}
                  rows={3}
                  required={k === "outcome" && b.status === "Completed"}
                  maxLength={max}
                  value={b[k]}
                  onChange={(e) => patch({ [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              Technical feasibility
              <select
                className={input}
                value={b.feasibility}
                onChange={(e) =>
                  patch({ feasibility: e.target.value as Brief["feasibility"] })
                }
              >
                {feasibility.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Next action
              <input
                required={!!b.due}
                className={input}
                maxLength={1000}
                value={b.nextAction}
                onChange={(e) => patch({ nextAction: e.target.value })}
              />
            </label>
            <label>
              Action owner
              <input
                className={input}
                maxLength={150}
                value={b.owner}
                onChange={(e) => patch({ owner: e.target.value })}
              />
            </label>
            <label>
              Action due date
              <input
                type="date"
                min={edit.date}
                className={input}
                value={b.due}
                onChange={(e) => patch({ due: e.target.value })}
              />
            </label>
            <div className="rounded-xl bg-emerald-50 p-4 text-emerald-950 sm:col-span-2">
              <strong>
                {gaps.length
                  ? "Before proposal review"
                  : "Ready for proposal review"}
              </strong>
              {gaps.length > 0 && <p>{gaps.join(" · ")}</p>}
              <p className="mt-2">
                This saves meeting notes only. Schedule reminders separately in
                Leads. No invite or proposal is sent.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 sm:col-span-2">
              <button className={primary}>Save meeting</button>
              <button
                type="button"
                onClick={() => {
                  setEdit(null);
                  say("");
                }}
              >
                Discard edits
              </button>
            </div>
          </fieldset>
        </form>
      )}
      <p role="status" className="mt-3 text-sm">
        {message}
      </p>
    </section>
  );
}
