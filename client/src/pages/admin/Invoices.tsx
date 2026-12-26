import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { money, todayIST } from "../../../../shared/proposal";
import { invoiceNumber, methods, statusOf } from "../../../../shared/invoice";

const field =
  "mt-1 block w-full min-w-0 rounded-lg border bg-background p-3 text-foreground";
const button =
  "rounded-lg bg-[#063f34] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50";
const panel = "space-y-4 rounded-2xl border p-5";
function printBill(node: HTMLElement, title: string) {
  const popup = window.open("", "_blank");
  if (!popup) return false;
  popup.opener = null;
  popup.document.title = title;
  const css = popup.document.createElement("style");
  css.textContent =
    "@page{size:A4;margin:18mm}body{font:11pt/1.55 Arial,sans-serif;color:#123b30}h1{font-size:26pt;border-bottom:3px solid #00664d}h2{font-size:16pt}article{overflow-wrap:anywhere}p{white-space:pre-wrap}dl{border-top:1px solid #aaa}dl div{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:6px 0;break-inside:avoid}dd{font-weight:bold}h3{break-after:avoid}";
  popup.document.head.append(css);
  popup.document.body.append(node.cloneNode(true));
  popup.focus();
  popup.print();
  return true;
}
export default function Invoices({
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const [project, choose] = useState(0);
  const [milestone, select] = useState(-1);
  const [due, setDue] = useState("");
  const [id, open] = useState(0);
  const [filter, filterBy] = useState("");
  const [search, find] = useState("");
  const [notice, say] = useState("");
  const paper = useRef<HTMLElement>(null);
  const api = trpc.contact;
  const utils = trpc.useUtils().contact;
  const q = api.invoices.useQuery(undefined, {
    retry: false,
    gcTime: 0,
    refetchInterval: 30000,
  });
  const projects = api.billingProjects.useQuery(undefined, {
    retry: false,
    gcTime: 0,
  });
  const source = api.invoiceSource.useQuery(project || 1, {
    enabled: !!project,
    retry: false,
    gcTime: 0,
  });
  const log = api.receipts.useQuery(id || 1, {
    enabled: !!id,
    refetchInterval: 30000,
    retry: false,
    gcTime: 0,
  });
  const today = todayIST();
  const rows = q.data ?? [];
  const src = source.data;
  const used = (i: number) =>
    rows.some((r) => r.proposalId === src?.proposalId && r.milestone === i);
  const part = src?.parts[milestone];
  const issue = api.issueInvoice.useMutation({
    retry: false,
    onSuccess: async (r) => {
      await utils.invoices.invalidate();
      choose(0);
      select(-1);
      setDue("");
      open(r.id);
      say(
        invoiceNumber(r.id) + " issued. Verify any advance before posting it.",
      );
    },
    onError: () => {
      say(
        "Could not issue. Check previous invoices, dates and client or project changes.",
      );
      void q.refetch();
      void source.refetch();
    },
  });
  const [formKey, reset] = useState(0);
  const receipt = api.recordReceipt.useMutation({
    retry: false,
    onSuccess: async (r) => {
      await Promise.all([
        utils.invoices.invalidate(),
        utils.receipts.invalidate(),
      ]);
      reset((v) => v + 1);
      say("Receipt #" + r.id + " recorded.");
    },
    onError: () => {
      say(
        "Save not confirmed. Check payment history, reference and balance before retrying.",
      );
      void q.refetch();
      void log.refetch();
    },
  });
  const busy = receipt.isPending || issue.isPending;
  const row = rows.find((r) => r.id === id);
  const snap = row?.snapshot;
  const visible = rows.filter(
    (r) =>
      (!filter || statusOf(r, today) === filter) &&
      [invoiceNumber(r.id), r.snapshot.organization, r.snapshot.project]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  const collected = rows.reduce((n, r) => n + r.paid, 0);
  const outstanding = rows.reduce((n, r) => n + r.total - r.paid, 0);
  const late = rows
    .filter((r) => statusOf(r, today) === "Overdue")
    .reduce((n, r) => n + r.total - r.paid, 0);
  return (
    <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Invoices</h1>
        <button onClick={logout}>Sign out</button>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed. Retry.</p>}
      <p role="status">{notice}</p>
      {q.isError ? (
        <button onClick={() => void q.refetch()}>
          Invoices unavailable · Retry
        </button>
      ) : !q.data ? (
        <p>Loading invoices…</p>
      ) : row && snap ? (
        <>
          <div className="flex justify-between">
            <button
              disabled={busy}
              onClick={() => {
                open(0);
                say("");
              }}
            >
              ← All invoices
            </button>
            <button
              className={button}
              onClick={() => {
                if (
                  paper.current &&
                  !printBill(paper.current, invoiceNumber(id))
                )
                  say("Allow pop-ups to print.");
              }}
            >
              Print / Save as PDF
            </button>
          </div>
          <article
            ref={paper}
            className={panel + " break-words whitespace-pre-wrap"}
          >
            <h1 className="text-2xl font-bold">{snap.brand}</h1>
            <p>{snap.sender}</p>
            <h2 className="text-xl font-bold">Invoice {invoiceNumber(id)}</h2>
            <p>
              Issued {row.issued} · Due {row.due} IST · {statusOf(row, today)}
            </p>
            <h3 className="font-semibold">Bill to</h3>
            <p>
              {snap.organization}
              <br />
              {snap.address}
              <br />
              {snap.email}
              {snap.taxId && " · Tax ID " + snap.taxId}
            </p>
            <h3 className="font-semibold">
              {snap.project} · AAH-P-{row.projectId}
            </h3>
            <p>
              {snap.quoteRef} · Milestone {row.milestone + 1} ·{" "}
              {snap.part.label} ({snap.part.share / 100}%)
            </p>
            <dl>
              {(
                [
                  ["Subtotal", snap.part.subtotal],
                  [
                    "Discount (" + snap.discountRate / 100 + "%)",
                    -snap.part.discount,
                  ],
                  ["Taxable value", snap.part.taxable],
                  ["GST (" + snap.gstRate / 100 + "%)", snap.part.gst],
                  ["Invoice total", row.total],
                  ["Payments received", row.paid],
                  ["Balance due", row.total - row.paid],
                ] as const
              ).map(([label, value]) => (
                <div
                  className="flex justify-between gap-3 border-b py-2"
                  key={label}
                >
                  <dt>{label}</dt>
                  <dd className="font-semibold">{money(value)}</dd>
                </div>
              ))}
            </dl>
            <h3>Terms</h3>
            <p>{snap.terms}</p>
          </article>
          {row.total > row.paid && (
            <form
              key={formKey}
              className={panel}
              onSubmit={(e) => {
                e.preventDefault();
                if (busy) return;
                const f = new FormData(e.currentTarget);
                const read = (k: string) => String(f.get(k) ?? "").trim();
                const amount = Math.round(Number(read("amount")) * 100);
                if (
                  !read("reference") ||
                  !/^\d+(\.\d{1,2})?$/.test(read("amount")) ||
                  amount <= 0 ||
                  amount > row.total - row.paid
                ) {
                  say(
                    "Check the reference and enter an amount within the balance.",
                  );
                  return;
                }
                if (
                  window.confirm(
                    "Post " +
                      money(amount) +
                      " against " +
                      invoiceNumber(id) +
                      "? Verify the receipt first. This cannot be edited here.",
                  )
                )
                  receipt.mutate({
                    invoiceId: id,
                    amount,
                    received: read("received"),
                    reference: read("reference"),
                    method: read("method") as (typeof methods)[number],
                  });
              }}
            >
              <h2 className="font-semibold">Record a verified payment</h2>
              <p className="text-sm">
                Enter a prior advance only once, with its original receipt date
                and unique reference. No funds are transferred.
              </p>
              <fieldset
                disabled={busy}
                className="grid gap-4 text-sm sm:grid-cols-2"
              >
                <label>
                  Amount received (INR)
                  <input
                    className={field}
                    name="amount"
                    inputMode="decimal"
                    required
                  />
                </label>
                <label>
                  Received date
                  <input
                    className={field}
                    type="date"
                    name="received"
                    max={today}
                    defaultValue={today}
                    required
                  />
                </label>
                <label>
                  Method
                  <select className={field} name="method">
                    {methods.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Unique payment reference
                  <input
                    className={field}
                    name="reference"
                    required
                    maxLength={120}
                  />
                </label>
                <button className={button}>Record payment</button>
              </fieldset>
            </form>
          )}
          <section className={panel}>
            <h2 className="font-semibold">Payment history</h2>
            {log.isError
              ? "History unavailable. Refresh before recording a payment."
              : !log.data
                ? "Loading…"
                : !log.data.length
                  ? "No payments recorded."
                  : log.data.map((r) => (
                      <div
                        className="flex flex-wrap justify-between gap-3 border-t py-3"
                        key={r.id}
                      >
                        <span className="break-all">
                          #{r.id} · {r.received} · {r.method} · {r.reference} ·{" "}
                          {r.recordedBy}
                        </span>
                        <strong>{money(r.amount)}</strong>
                      </div>
                    ))}
          </section>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ["Collected", collected],
                ["Outstanding", outstanding],
                ["Overdue balance", late],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-[#063f34] p-5 text-white">
                <small>{k}</small>
                <strong className="mt-2 block break-words text-xl">
                  {money(v)}
                </strong>
              </div>
            ))}
          </div>
          <section className={panel}>
            <h2 className="text-lg font-semibold">Issue a milestone invoice</h2>
            <fieldset
              disabled={busy}
              className="grid gap-4 text-sm sm:grid-cols-2"
            >
              <label>
                Project
                <select
                  className={field}
                  value={project}
                  onChange={(e) => {
                    choose(Number(e.target.value));
                    select(-1);
                    say("");
                  }}
                >
                  <option value={0}>Select project</option>
                  {projects.data
                    ?.filter((p) => p.phase !== "Cancelled")
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        AAH-P-{p.id} · {p.organization} · {p.title}
                      </option>
                    ))}
                </select>
              </label>
              {projects.isError && (
                <button onClick={() => void projects.refetch()}>
                  Reload projects
                </button>
              )}
              {project > 0 &&
                (source.isError ? (
                  <button onClick={() => void source.refetch()}>
                    Retry billing details
                  </button>
                ) : source.isLoading ? (
                  "Loading…"
                ) : !src ? (
                  "Requires an active client with an approved proposal and a project that is not cancelled."
                ) : (
                  <>
                    <label>
                      Contract milestone
                      <select
                        className={field}
                        value={milestone}
                        onChange={(e) => select(Number(e.target.value))}
                      >
                        <option value={-1}>Select milestone</option>
                        {src.parts.map((m, i) => (
                          <option
                            key={i}
                            value={i}
                            disabled={used(i) || m.total === 0}
                          >
                            {m.label} · {money(m.total)}{" "}
                            {used(i) ? "· Invoiced" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    {part && !used(milestone) && (
                      <>
                        <div className="sm:col-span-2">
                          <strong>
                            {src.bill.organization} · {src.bill.quoteRef}
                          </strong>
                          <p>
                            {src.bill.address} · {src.bill.email} ·{" "}
                            {src.bill.taxId}
                          </p>
                          <p>
                            Subtotal {money(part.subtotal)} · Discount{" "}
                            {money(part.discount)} · GST {money(part.gst)} ·
                            Total {money(part.total)}
                          </p>
                        </div>
                        <label>
                          Due date (IST)
                          <input
                            type="date"
                            className={field}
                            min={today}
                            value={due}
                            onChange={(e) => setDue(e.target.value)}
                          />
                        </label>
                        <button
                          className={button}
                          disabled={due < today || part.total <= 0}
                          onClick={() => {
                            if (
                              window.confirm(
                                "Issue " +
                                  money(part.total) +
                                  " for " +
                                  src.bill.organization +
                                  "? Confirm billing details and tax treatment. Issued invoices cannot be edited here.",
                              )
                            )
                              issue.mutate({
                                projectId: project,
                                proposalId: src.proposalId,
                                projectRevision: src.projectRevision,
                                clientRevision: src.clientRevision,
                                milestone,
                                due,
                              });
                          }}
                        >
                          Issue invoice
                        </button>
                      </>
                    )}
                  </>
                ))}
            </fieldset>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className={field}
              aria-label="Search invoices"
              placeholder="Invoice number, client or project"
              value={search}
              onChange={(e) => find(e.target.value)}
            />
            <select
              aria-label="Invoice status"
              className={field}
              value={filter}
              onChange={(e) => filterBy(e.target.value)}
            >
              <option value="">All statuses</option>
              {["Unpaid", "Partial", "Overdue", "Paid"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {!visible.length && <p>No matching invoices.</p>}
          {visible.map((r) => (
            <button
              key={r.id}
              className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-left hover:bg-muted"
              onClick={() => {
                open(r.id);
                say("");
              }}
            >
              <span className="break-words">
                <strong>
                  {invoiceNumber(r.id)} · {r.snapshot.organization}
                </strong>
                <br />
                {r.snapshot.project} · Due {r.due}
              </span>
              <span
                className={
                  statusOf(r, today) === "Overdue" ? "text-red-600" : ""
                }
              >
                {statusOf(r, today)} · {money(r.total - r.paid)} due
              </span>
            </button>
          ))}
        </>
      )}
    </main>
  );
}
