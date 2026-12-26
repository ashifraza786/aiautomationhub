import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  roles,
  modules,
  actions,
  allows,
  type Role,
  type TeamRole,
} from "../../../../shared/access";

export function TeamPanel() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role>("Employee");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const q = trpc.auth.team.useQuery(undefined, {
    enabled: open,
    gcTime: 0,
    retry: false,
  });
  const save = trpc.auth.assign.useMutation();
  const rows =
    q.data?.rows.filter((r) =>
      [r.name, r.email, r.id]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    ) ?? [];
  return (
    <div className="mb-3">
      <button
        className="rounded-xl border border-white/30 p-3"
        onClick={(e) => {
          setOpen(true);
          e.currentTarget.nextElementSibling instanceof HTMLDialogElement &&
            e.currentTarget.nextElementSibling.showModal();
        }}
      >
        Roles & permissions
      </button>
      <dialog
        onClose={() => setOpen(false)}
        className="m-auto max-h-[88vh] w-[min(94vw,52rem)] space-y-5 overflow-auto rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-black/60"
      >
        <header className="flex justify-between gap-3">
          <h2 className="text-xl font-bold">Roles & permissions</h2>
          <button onClick={(e) => e.currentTarget.closest("dialog")?.close()}>
            Close
          </button>
        </header>
        <label>
          Preview permissions{" "}
          <select
            className="rounded-lg border p-2"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {["Founder", ...roles].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left">Module</th>
                {actions.map((a) => (
                  <th className="p-2" key={a}>
                    {a}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m} className="border-t">
                  <th className="py-2 text-left">{m}</th>
                  {actions.map((a) => (
                    <td key={a} className="text-center">
                      {allows(role, m, a) ? "Yes" : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm">
          CRM covers leads, follow-ups, research, meetings and proposals.
          Approvals and client conversions stay with the founder. Delete removes
          a team grant only. Permissions cover all records in each allowed
          module.
        </p>
        <h3 className="text-lg font-bold">Existing accounts</h3>
        {q.isError ? (
          <button onClick={() => q.refetch()}>
            Directory unavailable · Retry
          </button>
        ) : !q.data ? (
          <p>Loading accounts…</p>
        ) : (
          <>
            {!q.data.enabled && (
              <p>
                Team sign-in is off. Verify separate account authentication
                before enabling team access.
              </p>
            )}
            <input
              className="w-full rounded-xl border p-3"
              placeholder="Search name, email or ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <p role="status">{message}</p>
            {!rows.length && <p>No matching user accounts.</p>}
            {rows.map((r) => (
              <form
                key={r.id + ":" + r.role}
                className="flex flex-wrap items-center gap-3 border-t py-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const value = String(
                    new FormData(e.currentTarget).get("role"),
                  );
                  if (
                    !window.confirm(
                      "Account #" +
                        r.id +
                        " · " +
                        (value || "Revoke access") +
                        "?",
                    )
                  )
                    return;
                  try {
                    await save.mutateAsync({
                      id: r.id,
                      subject: r.subject,
                      role: (value || null) as TeamRole | null,
                    });
                    await q.refetch();
                    setMessage("Saved access for account #" + r.id);
                  } catch {
                    setMessage("Unable to confirm. Refresh the directory.");
                  }
                }}
              >
                <div className="min-w-0 flex-1 break-words">
                  #{r.id} · {r.name || "Unnamed"}
                  <p className="text-sm">{r.email}</p>
                  <small>{r.role || "No access"}</small>
                </div>
                <select
                  aria-label={"Role for " + r.id}
                  name="role"
                  defaultValue={r.role ?? ""}
                  className="rounded-lg border p-2"
                >
                  <option value="">No access</option>
                  {roles.map((item) => (
                    <option disabled={!q.data?.enabled} key={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <button
                  disabled={save.isPending}
                  className="rounded-lg bg-emerald-900 px-3 py-2 text-white"
                >
                  Save
                </button>
              </form>
            ))}
          </>
        )}
      </dialog>
    </div>
  );
}
export function Summary() {
  const q = trpc.auth.summary.useQuery(undefined, { gcTime: 0, retry: false });
  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Project summary</h1>
      {q.isError
        ? "Summary unavailable"
        : !q.data
          ? "Loading…"
          : !q.data.length
            ? "No projects yet."
            : q.data.map((p) => (
                <article key={p.id} className="rounded-xl border p-4">
                  <strong>{p.title}</strong>
                  <p>
                    {p.phase} · Due {p.due}
                  </p>
                </article>
              ))}
    </main>
  );
}
export function ClientList() {
  const q = trpc.contact.clients.useQuery(undefined, {
    gcTime: 0,
    retry: false,
  });
  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-bold">Clients</h1>
      {q.isError
        ? "Directory unavailable"
        : !q.data
          ? "Loading…"
          : !q.data.length
            ? "No clients yet."
            : q.data.map((c) => (
                <p key={c.id}>
                  {c.organization} · {c.state}
                </p>
              ))}
    </main>
  );
}
