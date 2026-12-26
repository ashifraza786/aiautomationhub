import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  planSchema,
  phases,
  priorities,
  taskStates,
  progress,
  type Plan,
} from "../../../../shared/project";
import { todayIST } from "../../../../shared/proposal";

const btn =
  "rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-50";
const primary = btn + " bg-[#063f34] text-white";
const field =
  "mt-1 block w-full min-w-0 rounded-lg border bg-background p-2 text-foreground";
function options(values: readonly string[]) {
  return values.map((v) => <option key={v}>{v}</option>);
}
type Target = { id: number; revision: number } | null;
type Milestone = Plan["milestones"][number];
function Meter({ plan }: { plan: Plan }) {
  const { done, total, blocked, percent } = progress(plan);
  return (
    <div className="space-y-2 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <span>
          {done}/{total} tasks done · {blocked} blocked
        </span>
        <b>{percent}%</b>
      </div>
      <div className="h-2 rounded-full bg-emerald-100">
        <div
          className="h-full rounded-full bg-emerald-600"
          style={{ width: percent + "%" }}
        />
      </div>
    </div>
  );
}
export default function Projects({
  path,
  logout,
  logoutFailed,
}: {
  path: string;
  logout: () => void;
  logoutFailed: boolean;
}) {
  const match = /\/projects\/(new\/)?(\d+)/i.exec(path);
  const id = match ? Number(match[2]) : 0;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [client, choose] = useState("");
  const q = trpc.contact.projects.useQuery(undefined, {
    retry: false,
    gcTime: 0,
  });
  const clients = trpc.contact.clients.useQuery(undefined, {
    enabled: !id,
    retry: false,
  });
  const rows = q.data ?? [];
  const current = rows.find((r) => r.id === id);
  const visible = rows.filter(
    (r) =>
      (!filter || r.plan.phase === filter) &&
      ("AAH-P-" + r.id + " " + r.organization + " " + r.plan.title)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">
          <Link href="/admin/projects">Projects</Link>
        </h1>
        <button onClick={logout}>Sign out</button>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed. Retry.</p>}
      {match?.[1] ? (
        <Editor clientId={id} target={null} />
      ) : q.isError ? (
        <button onClick={() => void q.refetch()}>
          Unable to load projects · Retry
        </button>
      ) : !q.data ? (
        <p>Loading projects…</p>
      ) : id ? (
        current ? (
          <Editor
            clientId={current.clientId}
            target={{ id, revision: current.revision }}
            initial={current.plan}
          />
        ) : (
          <p>Project unavailable.</p>
        )
      ) : (
        <>
          <section className="rounded-2xl bg-[#063f34] p-5 text-white">
            <h2 className="mb-3 text-lg font-semibold">
              Start from an accepted proposal
            </h2>
            <form
              className="flex flex-wrap gap-3"
              onSubmit={(e) => e.preventDefault()}
            >
              <select
                aria-label="Active client"
                value={client}
                onChange={(e) => choose(e.target.value)}
                className="min-w-0 flex-1 rounded-lg bg-white p-3 text-black"
              >
                <option value="">Select active client</option>
                {clients.data
                  ?.filter((c) => c.state === "Active")
                  .map((c) => (
                    <option value={c.id} key={c.id}>
                      AAH-C-{c.id} · {c.organization}
                    </option>
                  ))}
              </select>
              {client ? (
                <Link className={btn} href={"/admin/projects/new/" + client}>
                  Create project
                </Link>
              ) : (
                <Link className={btn} href="/admin/clients">
                  Manage clients
                </Link>
              )}
            </form>
            {clients.isError && (
              <button onClick={() => void clients.refetch()}>
                Reload clients
              </button>
            )}
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              aria-label="Search projects"
              placeholder="Project, client or project ID"
              className={field}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter projects"
              className={field}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All stages</option>
              {options(phases)}
            </select>
          </div>
          {!visible.length && <p>No matching projects.</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((r) => {
              const p = r.plan;
              const late =
                p.due < todayIST() &&
                !["Delivered", "Cancelled"].includes(p.phase);
              return (
                <Link
                  key={r.id}
                  href={"/admin/projects/" + r.id}
                  className="min-w-0 space-y-3 break-words rounded-2xl border p-5 hover:border-emerald-600"
                >
                  <small>
                    AAH-P-{r.id} · {r.organization}
                  </small>
                  <h2 className="text-xl font-semibold">{p.title}</h2>
                  <p className="text-sm">
                    {p.phase} · {p.priority} ·{" "}
                    <span className={late ? "text-red-600" : ""}>
                      {late ? "Overdue" : "Due"} {p.due}
                    </span>
                  </p>
                  <Meter plan={p} />
                </Link>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
function Editor({
  clientId,
  target,
  initial,
}: {
  clientId: number;
  target: Target;
  initial?: Plan;
}) {
  const [, go] = useLocation();
  const utils = trpc.useUtils();
  const source = trpc.contact.projectSource.useQuery(clientId, {
    retry: false,
  });
  const log = trpc.contact.projectLog.useQuery(target?.id ?? 1, {
    enabled: !!target,
    retry: false,
    gcTime: 0,
  });
  const [local, set] = useState<{ plan: Plan; base: Target } | null>(null);
  const [notice, say] = useState("");
  const save = trpc.contact.saveProject.useMutation({
    retry: false,
    onSuccess: async (row) => {
      await Promise.all([
        utils.contact.projects.invalidate(),
        utils.contact.projectLog.invalidate(row.id),
      ]);
      set(null);
      say("Saved revision " + row.revision);
      if (!target) go("/admin/projects/" + row.id);
    },
    onError: (e) =>
      say(
        e.data?.code === "CONFLICT"
          ? "Check for a duplicate title, inactive client or newer revision. Copy unsaved changes before reloading."
          : "Save failed. Check dates and field lengths.",
      ),
  });
  const src = source.data;
  if (source.isLoading) return <p>Loading client…</p>;
  if (source.isError || !src) return <p>Client or proposal unavailable.</p>;
  if (!target && src.state !== "Active")
    return <p>Activate this client before starting a project.</p>;
  const quote = src.quote.quote;
  const plan: Plan =
    local?.plan ??
    (initial
      ? { ...initial, note: "" }
      : {
          title: quote.title,
          scope: quote.scope,
          phase: "Planning",
          priority: "Normal",
          start: todayIST(),
          due: "",
          milestones: [],
          handover: "",
          note: "",
        });
  const stale = !!local && local.base?.revision !== target?.revision;
  const patch = (change: Partial<Plan>) => {
    set({ plan: { ...plan, ...change }, base: local ? local.base : target });
    say("Unsaved changes");
  };
  const milestone = (index: number, change: Partial<Milestone>) =>
    patch({
      milestones: plan.milestones.map((m, i) =>
        i === index ? { ...m, ...change } : m,
      ),
    });
  const valid = planSchema.safeParse(plan);
  return (
    <>
      <Link className="underline" href="/admin/projects">
        ← All projects
      </Link>
      <section className="space-y-3 rounded-2xl bg-[#063f34] p-5 text-white">
        <p>
          {target
            ? "AAH-P-" + target.id + " · Revision " + target.revision
            : "New project"}{" "}
          · {src.organization}
        </p>
        <h2 className="break-words text-2xl font-bold">{plan.title}</h2>
        <details>
          <summary>
            Accepted proposal AAH-{src.leadId}-V{src.version}
          </summary>
          <p className="whitespace-pre-wrap break-words py-3">{quote.scope}</p>
        </details>
        <Meter plan={plan} />
      </section>
      <form
        className="space-y-5 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid.success || save.isPending || stale) return;
          if (
            plan.phase === "Delivered" &&
            !window.confirm("Confirm handover and mark this project Delivered?")
          )
            return;
          save.mutate({
            clientId,
            target: local ? local.base : target,
            plan: valid.data,
          });
        }}
      >
        <fieldset disabled={save.isPending} className="grid min-w-0 gap-5">
          <section className="grid gap-4 rounded-2xl border p-5 sm:grid-cols-2">
            <label className="sm:col-span-2">
              Project name
              <input
                required
                className={field}
                maxLength={160}
                value={plan.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </label>
            <label className="sm:col-span-2">
              Delivery scope
              <textarea
                required
                rows={4}
                maxLength={5000}
                className={field}
                value={plan.scope}
                onChange={(e) => patch({ scope: e.target.value })}
              />
            </label>
            <label>
              Project status
              <select
                className={field}
                value={plan.phase}
                onChange={(e) =>
                  patch({ phase: e.target.value as Plan["phase"] })
                }
              >
                {options(phases)}
              </select>
            </label>
            <label>
              Project priority
              <select
                className={field}
                value={plan.priority}
                onChange={(e) =>
                  patch({ priority: e.target.value as Plan["priority"] })
                }
              >
                {options(priorities)}
              </select>
            </label>
            <label>
              Start date
              <input
                className={field}
                required
                type="date"
                value={plan.start}
                onChange={(e) => patch({ start: e.target.value })}
              />
            </label>
            <label>
              Project deadline
              <input
                className={field}
                required
                type="date"
                min={plan.start}
                value={plan.due}
                onChange={(e) => patch({ due: e.target.value })}
              />
            </label>
          </section>
          <h2 className="text-xl font-semibold">Milestones & tasks</h2>
          {plan.milestones.map((m, i) => {
            const task = (
              index: number,
              change: Partial<Milestone["tasks"][number]>,
            ) =>
              milestone(i, {
                tasks: m.tasks.map((t, j) =>
                  index === j ? { ...t, ...change } : t,
                ),
              });
            return (
              <section
                key={i}
                className="min-w-0 space-y-4 rounded-2xl border p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    Milestone {i + 1}
                    <input
                      className={field}
                      required
                      maxLength={160}
                      value={m.title}
                      onChange={(e) => milestone(i, { title: e.target.value })}
                    />
                  </label>
                  <label>
                    Milestone deadline
                    <input
                      required
                      type="date"
                      className={field}
                      min={plan.start}
                      max={plan.due}
                      value={m.due}
                      onChange={(e) => milestone(i, { due: e.target.value })}
                    />
                  </label>
                </div>
                <p>
                  {m.tasks.filter((t) => t.status === "Done").length} of{" "}
                  {m.tasks.length} complete
                </p>
                {m.tasks.map((t, j) => (
                  <div
                    key={j}
                    className="grid gap-3 rounded-xl bg-muted p-4 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    <label>
                      Task name
                      <input
                        className={field}
                        required
                        maxLength={160}
                        value={t.title}
                        onChange={(e) => task(j, { title: e.target.value })}
                      />
                    </label>
                    <label>
                      Owner
                      <input
                        className={field}
                        maxLength={100}
                        value={t.owner}
                        onChange={(e) => task(j, { owner: e.target.value })}
                      />
                    </label>
                    <label>
                      Task deadline
                      <input
                        className={field}
                        required
                        type="date"
                        min={plan.start}
                        max={m.due}
                        value={t.due}
                        onChange={(e) => task(j, { due: e.target.value })}
                      />
                    </label>
                    <label>
                      Task priority
                      <select
                        className={field}
                        value={t.priority}
                        onChange={(e) =>
                          task(j, {
                            priority: e.target.value as Plan["priority"],
                          })
                        }
                      >
                        {options(priorities)}
                      </select>
                    </label>
                    <label>
                      Task status
                      <select
                        className={field}
                        value={t.status}
                        onChange={(e) =>
                          task(j, { status: e.target.value as typeof t.status })
                        }
                      >
                        {options(taskStates)}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Remove this task?"))
                          milestone(i, {
                            tasks: m.tasks.filter((_, k) => k !== j),
                          });
                      }}
                    >
                      Remove task
                    </button>
                  </div>
                ))}
                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    className={btn}
                    type="button"
                    disabled={
                      m.tasks.length >= 50 || progress(plan).total >= 200
                    }
                    onClick={() =>
                      milestone(i, {
                        tasks: [
                          ...m.tasks,
                          {
                            title: "",
                            due: m.due,
                            priority: "Normal",
                            status: "To do",
                            owner: "",
                          },
                        ],
                      })
                    }
                  >
                    Add task
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Remove this milestone and its tasks?"))
                        patch({
                          milestones: plan.milestones.filter((_, k) => k !== i),
                        });
                    }}
                  >
                    Remove milestone
                  </button>
                </div>
              </section>
            );
          })}
          <button
            type="button"
            className={btn}
            disabled={plan.milestones.length >= 30}
            onClick={() =>
              patch({
                milestones: [
                  ...plan.milestones,
                  { title: "", due: plan.due, tasks: [] },
                ],
              })
            }
          >
            Add milestone
          </button>
          <label>
            Handover reference
            <input
              maxLength={1000}
              className={field}
              placeholder="Delivery confirmation or handover document reference"
              value={plan.handover}
              onChange={(e) => patch({ handover: e.target.value })}
            />
          </label>
          <label>
            Activity note
            <textarea
              maxLength={500}
              className={field}
              value={plan.note}
              onChange={(e) => patch({ note: e.target.value })}
            />
          </label>
          {stale ? (
            <p role="alert">
              A newer version exists. Copy your changes before reloading.
            </p>
          ) : (
            !valid.success && <p>{valid.error.issues[0].message}</p>
          )}
          <div className="flex items-center gap-4">
            <button
              className={primary}
              disabled={stale || !valid.success || (!local && !!target)}
            >
              {save.isPending
                ? "Saving…"
                : target
                  ? "Save project"
                  : "Create project"}
            </button>
            <span role="status">{notice}</span>
          </div>
        </fieldset>
      </form>
      {target && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            Activity · latest 30 revisions
          </h2>
          {log.isError
            ? "History unavailable"
            : log.data?.map((r) => (
                <details key={r.id} className="rounded-xl border p-4 text-sm">
                  <summary className="cursor-pointer">
                    V{r.revision} · {r.snapshot.phase} ·{" "}
                    {progress(r.snapshot).percent}% · {r.editor} ·{" "}
                    {new Date(r.savedAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}{" "}
                    IST
                  </summary>
                  <div className="mt-3 space-y-2 whitespace-pre-wrap break-words">
                    <strong>{r.snapshot.title}</strong>
                    <p>{r.snapshot.note}</p>
                    <p>{r.snapshot.scope}</p>
                    <p>
                      {r.snapshot.priority} · {r.snapshot.start} →{" "}
                      {r.snapshot.due}
                    </p>
                    {r.snapshot.milestones.map((m, i) => (
                      <div key={i}>
                        <b>
                          {m.title} · {m.due}
                        </b>
                        {m.tasks.map((t, j) => (
                          <p key={j}>
                            {t.title} · {t.owner || "Unassigned"} · {t.priority}{" "}
                            · {t.status} · {t.due}
                          </p>
                        ))}
                      </div>
                    ))}
                    <p>{r.snapshot.handover}</p>
                  </div>
                </details>
              ))}
        </section>
      )}
    </>
  );
}
