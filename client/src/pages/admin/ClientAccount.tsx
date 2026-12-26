import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  account,
  acceptance,
  tasks,
  states,
  type Account,
  type Acceptance,
} from "../../../../shared/clientAccount";
import { money, todayIST } from "../../../../shared/proposal";

const field =
  "mt-1 block w-full min-w-0 rounded-lg border bg-background p-3 text-foreground";
const button =
  "rounded-lg bg-[#063f34] px-4 py-3 text-sm text-white disabled:opacity-50";
export function ClientDirectory({
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const q = trpc.contact.clients.useQuery(undefined, {
    gcTime: 0,
    retry: false,
  });
  const [search, set] = useState("");
  const [filter, choose] = useState("");
  const rows = (q.data ?? []).filter(
    (r) =>
      (!filter || filter === r.state) &&
      ("AAH-C-" + r.id + " " + r.organization)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <main className="mx-auto max-w-5xl space-y-5 p-6">
      <header className="flex justify-between">
        <h1 className="text-3xl font-bold">Clients</h1>
        <button onClick={logout}>Sign out</button>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed. Retry.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className={field}
          aria-label="Search clients"
          placeholder="Company or client ID"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        <select
          className={field}
          aria-label="Lifecycle"
          value={filter}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">All clients</option>
          {states.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      {q.isError ? (
        <button onClick={() => void q.refetch()}>
          Unable to load clients · Retry
        </button>
      ) : !q.data ? (
        "Loading…"
      ) : !rows.length ? (
        <p>No matching clients. Open a qualified lead to start conversion.</p>
      ) : (
        rows.map((r) => (
          <Link
            className="flex flex-wrap justify-between gap-3 rounded-xl border p-4 hover:bg-muted"
            href={"/admin/leads/" + r.leadId + "#client"}
            key={r.id}
          >
            <strong className="break-all">{r.organization}</strong>
            <span>
              AAH-C-{r.id} · {r.state} →
            </span>
          </Link>
        ))
      )}
    </main>
  );
}
type Lead = {
  id: number;
  revision: number;
  status: string;
  company: string | null;
  fullName: string;
  phone: string;
  email: string;
};
type Edit = {
  details: Account;
  proof: Acceptance;
  proposalId: number;
  leadRevision: number;
  revision: number;
};
export default function ClientAccount({ lead }: { lead: Lead }) {
  const q = trpc.contact.client.useQuery(lead.id, { retry: false, gcTime: 0 });
  const quotes = trpc.contact.proposals.useQuery(lead.id, {
    retry: false,
    gcTime: 0,
  });
  const utils = trpc.useUtils();
  const [draft, set] = useState<Edit | null>(null);
  const [notice, msg] = useState("");
  const row = q.data;
  const latest = quotes.data?.versions[0];
  const [confirm, check] = useState(false);
  const refresh = async () => {
    const a = utils.contact;
    await Promise.all([
      a.clients.invalidate(),
      a.client.invalidate(lead.id),
      a.profile.invalidate(lead.id),
      a.history.invalidate(lead.id),
      a.getLeads.invalidate(),
      a.pipeline.invalidate(),
      a.followUps.invalidate(),
      a.proposals.invalidate(lead.id),
    ]);
  };
  const success = async ({ id }: { id: number }) => {
    set(null);
    msg("Saved · AAH-C-" + id);
    await refresh();
  };
  const error = () => {
    msg(
      "Save failed. Check founder access, acceptance date, version and lead status. Refresh before retrying.",
    );
    void q.refetch();
    void quotes.refetch();
  };
  const convert = trpc.contact.convertClient.useMutation({
    retry: false,
    onSuccess: success,
    onError: error,
  });
  const update = trpc.contact.updateClient.useMutation({
    retry: false,
    onSuccess: success,
    onError: error,
  });
  const busy = convert.isPending || update.isPending;
  const eligible = [
    "qualified",
    "discovery",
    "proposal_sent",
    "negotiation",
    "won",
  ].includes(lead.status);
  const permitted =
    eligible &&
    quotes.data?.canApprove &&
    latest?.approvedAt &&
    latest.snapshot.quote.validUntil >= todayIST();
  function begin() {
    msg("");
    check(false);
    set({
      revision: row?.revision ?? 0,
      proposalId: latest?.id ?? 0,
      leadRevision: lead.revision,
      details: row?.details ?? {
        organization: lead.company || lead.fullName,
        address: "",
        billingEmail: lead.email,
        taxId: "",
        contacts: [
          {
            name: lead.fullName,
            phone: lead.phone,
            email: lead.email,
            role: "Primary",
          },
        ],
        state: "Onboarding",
        checks: tasks.map(() => false),
      },
      proof: row?.acceptance ?? {
        signer: "",
        date: "",
        reference: "",
        contract: "",
        payment: "Received",
        paymentReference: "",
      },
    });
  }
  const d = draft?.details;
  function patch(p: Partial<Account>) {
    if (draft) set({ ...draft, details: { ...draft.details, ...p } });
  }
  function proof(p: Partial<Acceptance>) {
    if (draft) set({ ...draft, proof: { ...draft.proof, ...p } });
  }
  const stale =
    draft &&
    (row
      ? draft.revision !== row.revision
      : draft.revision !== 0 ||
        draft.leadRevision !== lead.revision ||
        draft.proposalId !== latest?.id);
  const approvedDate = latest?.approvedAt
    ? new Date(latest.approvedAt).toLocaleDateString("sv-SE", {
        timeZone: "Asia/Kolkata",
      })
    : "";
  return (
    <section
      id="client"
      ref={(el) => {
        if (el && !draft && location.hash === "#client" && q.data) {
          el.scrollIntoView();
          window.history.replaceState(
            window.history.state,
            "",
            location.pathname + location.search,
          );
        }
      }}
      className="scroll-mt-6 space-y-4 rounded-2xl border p-5"
    >
      <h2 className="text-xl font-semibold">
        {row
          ? "AAH-C-" + row.id + " · " + row.details.state
          : "Client conversion"}
      </h2>
      {q.isError ? (
        <button onClick={() => void q.refetch()}>
          Client unavailable · Retry
        </button>
      ) : q.isLoading ? (
        "Checking account…"
      ) : row ? (
        <div className="space-y-2 break-words text-sm">
          <b>{row.details.organization}</b>
          <p>
            {row.details.billingEmail} · {row.details.address}
          </p>
          <p>
            {row.details.contacts.length} contacts ·{" "}
            {row.details.checks.filter(Boolean).length}/{tasks.length}{" "}
            onboarding tasks complete
          </p>
          <details>
            <summary>
              Acceptance · AAH-{lead.id}-V{row.version}
            </summary>
            <p>
              {row.acceptance.signer} · {row.acceptance.date} ·{" "}
              {row.acceptance.reference}
            </p>
            <p>Contract: {row.acceptance.contract}</p>
            <p>
              {row.acceptance.payment} · {row.acceptance.paymentReference}
            </p>
          </details>
          {!draft && row.details.state === "Active" && (
            <Link
              className="mr-4 inline-block font-semibold underline"
              href={"/admin/projects/new/" + row.id}
            >
              Create project
            </Link>
          )}
          {!draft && (
            <button className={button} onClick={begin}>
              Manage client
            </button>
          )}
        </div>
      ) : quotes.isError ? (
        "Could not load proposals."
      ) : !eligible ? (
        "Qualify this lead before conversion."
      ) : !latest?.approvedAt ? (
        "Approve the latest proposal first."
      ) : latest.snapshot.quote.validUntil < todayIST() ? (
        "Proposal expired. Revise and approve a new version."
      ) : !quotes.data?.canApprove ? (
        "Conversion requires the authenticated founder."
      ) : (
        !draft && (
          <button className={button} onClick={begin}>
            Review conversion
          </button>
        )
      )}
      {draft && d && (
        <form
          className="grid gap-4 text-sm"
          onChange={() => msg("")}
          onSubmit={(e) => {
            e.preventDefault();
            if (stale || busy || q.isError) return;
            const valid = account.safeParse(d);
            if (!valid.success) return msg(valid.error.issues[0].message);
            if (row)
              update.mutate({
                id: row.id,
                revision: draft.revision,
                details: valid.data,
              });
            else if (permitted && confirm && latest) {
              const accepted = acceptance.safeParse(draft.proof);
              if (!accepted.success)
                return msg(accepted.error.issues[0].message);
              if (
                window.confirm(
                  "Convert " +
                    d.organization +
                    " under AAH-" +
                    lead.id +
                    "-V" +
                    latest.version +
                    "? This marks the lead Won and clears its follow-up.",
                )
              )
                convert.mutate({
                  leadId: lead.id,
                  proposalId: draft.proposalId,
                  leadRevision: draft.leadRevision,
                  acceptance: accepted.data,
                  details: valid.data,
                });
            }
          }}
        >
          <fieldset disabled={busy || !!stale} className="grid min-w-0 gap-4">
            {!row && latest && (
              <>
                <div className="rounded-xl bg-emerald-50 p-4 text-emerald-950">
                  AAH-{lead.id}-V{latest.version} ·{" "}
                  {money(latest.snapshot.amounts.total)}
                  <p>{latest.snapshot.quote.client}</p>
                  <p>Valid through {latest.snapshot.quote.validUntil} IST</p>
                </div>
                {(
                  [
                    ["signer", "Accepted by"],
                    ["date", "Acceptance date (IST)"],
                    ["reference", "Acceptance evidence reference"],
                    ["contract", "Signed contract reference"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      className={field}
                      required
                      type={key === "date" ? "date" : "text"}
                      min={key === "date" ? approvedDate : undefined}
                      max={key === "date" ? todayIST() : undefined}
                      maxLength={key === "signer" ? 150 : 500}
                      value={draft.proof[key]}
                      onChange={(e) => proof({ [key]: e.target.value })}
                    />
                  </label>
                ))}
                <label>
                  Upfront payment
                  <select
                    className={field}
                    value={draft.proof.payment}
                    onChange={(e) =>
                      proof({
                        payment: e.target.value as Acceptance["payment"],
                        paymentReference: "",
                      })
                    }
                  >
                    <option>Received</option>
                    <option>Not required upfront</option>
                  </select>
                </label>
                <label>
                  Receipt or contract clause reference
                  <input
                    required
                    maxLength={500}
                    className={field}
                    value={draft.proof.paymentReference}
                    onChange={(e) =>
                      proof({ paymentReference: e.target.value })
                    }
                  />
                </label>
              </>
            )}
            <h3 className="font-bold">Billing profile</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["organization", "Legal name"],
                  ["billingEmail", "Billing email"],
                  ["address", "Billing address"],
                  ["taxId", "Tax ID (optional)"],
                ] as const
              ).map(([k, label]) => (
                <label key={k}>
                  {label}
                  <input
                    required={k !== "taxId"}
                    className={field}
                    type={k === "billingEmail" ? "email" : "text"}
                    value={d[k]}
                    onChange={(e) => patch({ [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <h3 className="font-bold">Contacts</h3>
            {d.contacts.map((c, i) => (
              <div
                key={i}
                className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2"
              >
                {(["name", "email", "phone", "role"] as const).map((k) => (
                  <label key={k}>
                    Contact {i + 1} · {k}
                    <input
                      required={k !== "phone"}
                      type={k === "email" ? "email" : "text"}
                      className={field}
                      value={c[k]}
                      onChange={(e) =>
                        patch({
                          contacts: d.contacts.map((a, j) =>
                            i === j ? { ...a, [k]: e.target.value } : a,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      patch({ contacts: d.contacts.filter((_, j) => j !== i) })
                    }
                  >
                    Remove contact
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              disabled={d.contacts.length >= 10}
              onClick={() =>
                patch({
                  contacts: [
                    ...d.contacts,
                    { name: "", email: "", phone: "", role: "" },
                  ],
                })
              }
            >
              + Add contact
            </button>
            {row ? (
              <>
                <h3 className="font-bold">Onboarding</h3>
                {tasks.map((task, i) => (
                  <label key={task}>
                    <input
                      type="checkbox"
                      checked={d.checks[i]}
                      onChange={(e) =>
                        patch({
                          checks: d.checks.map((x, j) =>
                            j === i ? e.target.checked : x,
                          ),
                        })
                      }
                    />{" "}
                    {task}
                  </label>
                ))}
                <label>
                  Lifecycle
                  <select
                    className={field}
                    value={d.state}
                    onChange={(e) =>
                      patch({ state: e.target.value as Account["state"] })
                    }
                  >
                    {states.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <label>
                <input
                  type="checkbox"
                  required
                  checked={confirm}
                  onChange={(e) => check(e.target.checked)}
                />{" "}
                I verified the accepted version, signed contract and payment
                terms.
              </label>
            )}
          </fieldset>
          {stale && (
            <p role="alert">The record changed. Discard edits and reopen.</p>
          )}
          <div className="flex gap-3">
            <button
              disabled={
                busy ||
                !!stale ||
                q.isError ||
                (!row && (!permitted || !confirm))
              }
              className={button}
            >
              {row ? "Save client" : "Approve & convert"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                set(null);
                msg("");
              }}
            >
              Discard edits
            </button>
          </div>
        </form>
      )}
      <p role="status">{notice}</p>
    </section>
  );
}
