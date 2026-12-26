import { useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  proposal,
  money,
  totals,
  todayIST,
  type Proposal,
} from "../../../../shared/proposal";

const field = "mt-1 block w-full min-w-0 rounded-lg border bg-background p-2";
const btn = "rounded-lg border px-4 py-2 text-sm disabled:opacity-50";
const main =
  "rounded-lg bg-[#063f34] px-4 py-2 text-sm text-white disabled:opacity-50";
function decimal(s: string) {
  return /^\d{1,10}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : -1;
}
function start(client: string, p?: Proposal) {
  return {
    title: p?.title ?? "Project proposal",
    brand: p?.brand ?? "AI Automation Hub",
    sender: p?.sender ?? "",
    client: p?.client ?? client,
    scope: p?.scope ?? "",
    terms: p?.terms ?? "",
    validUntil: p?.validUntil ?? "",
    discount: String((p?.discount ?? 0) / 100),
    gst: String((p?.gst ?? 0) / 100),
    items: p?.items.map((i) => ({
      label: i.label,
      qty: String(i.qty),
      price: String(i.paise / 100),
    })) ?? [{ label: "", qty: "1", price: "" }],
    milestones: p?.milestones.map((m) => ({
      label: m.label,
      share: String(m.share / 100),
    })) ?? [{ label: "On delivery", share: "100" }],
  };
}
const printStyle = `@page{size:A4;margin:17mm}body{font:11pt/1.5 Arial,sans-serif;color:#15332b}article{overflow-wrap:anywhere}h1{font-size:24pt}h2{color:#075746;border-bottom:2px solid #075746}h3{break-after:avoid}p{white-space:pre-wrap}table{table-layout:fixed;width:100%;border-collapse:collapse}td,th{overflow-wrap:anywhere;padding:8px;text-align:left;border-bottom:1px solid #ddd}tr{break-inside:avoid}strong{font-size:14pt}small{letter-spacing:1px}`;
function printQuote(w: Window, node: HTMLElement, title: string) {
  if (!w) return false;
  w.opener = null;
  w.document.title = title;
  const style = w.document.createElement("style");
  style.textContent = printStyle;
  w.document.head.append(style);
  w.document.body.append(node.cloneNode(true));
  w.focus();
  w.print();
  return true;
}
export default function ProposalBuilder({
  leadId,
  client,
}: {
  leadId: number;
  client: string;
}) {
  const q = trpc.contact.proposals.useQuery(leadId, {
    retry: false,
    gcTime: 0,
  });
  const [picked, pick] = useState<number | null>(null);
  const [draft, set] = useState<ReturnType<typeof start> | null>(null);
  const [base, version] = useState(0);
  const [notice, msg] = useState("");
  const article = useRef<HTMLElement>(null);
  const rows = q.data?.versions ?? [];
  const row = rows.find((v) => v.id === picked) ?? rows[0];
  const p = row?.snapshot.quote;
  const amounts = row?.snapshot.amounts;
  const ref = row ? "AAH-" + leadId + "-V" + row.version : "";
  const current = row?.id === rows[0]?.id;
  const expired = !!p && p.validUntil < todayIST();
  const save = trpc.contact.saveProposal.useMutation({
    retry: false,
    onSuccess: async (r) => {
      await q.refetch();
      pick(r.id);
      set(null);
      msg("New draft version saved.");
    },
    onError: (e) => {
      msg(
        e.data?.code === "CONFLICT"
          ? "A newer version exists. Copy your changes, then reopen the latest version."
          : "Could not save. Check the details and expiry.",
      );
      void q.refetch();
    },
  });
  const approve = trpc.contact.approveProposal.useMutation({
    retry: false,
    onSuccess: async () => {
      await q.refetch();
      msg("Founder approval recorded.");
    },
    onError: () => {
      msg(
        "Approval unavailable. Check founder access, expiry and latest version.",
      );
      void q.refetch();
    },
  });
  const busy = save.isPending || approve.isPending;
  const d = draft ?? start(client);
  const candidate = {
    ...d,
    discount: decimal(d.discount),
    gst: decimal(d.gst),
    items: d.items.map((i) => ({
      label: i.label,
      qty: Number(i.qty),
      paise: decimal(i.price),
    })),
    milestones: d.milestones.map((m) => ({
      label: m.label,
      share: decimal(m.share),
    })),
  };
  const parsed = proposal.safeParse(candidate);
  const preview = proposal.safeParse({
    ...candidate,
    brand: "Preview",
    title: "Preview",
    sender: "Preview",
    client: "Preview",
    scope: "Preview",
    terms: "Preview",
    validUntil: todayIST(),
  });
  const calc = preview.success ? totals(preview.data) : null;
  const patch = (values: Partial<typeof d>) => {
    set({ ...d, ...values });
    msg("");
  };
  const share = d.milestones.reduce(
    (n, m) => n + Math.max(0, decimal(m.share)),
    0,
  );
  return (
    <section className="min-w-0 rounded-2xl border p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Proposal & quotation</h2>
        {!draft && q.data && !q.isError && (
          <button
            type="button"
            className={main}
            disabled={busy || !current}
            onClick={() => {
              version(rows[0]?.version ?? 0);
              set(start(client, p));
              msg("");
            }}
          >
            {row ? "Revise latest" : "Create proposal"}
          </button>
        )}
      </header>
      {q.isError ? (
        <button type="button" onClick={() => void q.refetch()}>
          Unable to load versions · Retry
        </button>
      ) : q.isLoading ? (
        <p>Loading versions…</p>
      ) : null}
      {draft ? (
        <form
          className="mt-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (parsed.success && !busy && !q.isError)
              save.mutate({ leadId, base, quote: parsed.data });
          }}
        >
          <fieldset disabled={busy} className="grid min-w-0 gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["title", "Proposal title", 160],
                  ["brand", "Business name", 150],
                  ["sender", "Business contact & tax details", 500],
                  ["client", "Prepared for", 500],
                ] as const
              ).map(([k, label, n]) => (
                <label key={k}>
                  {label}
                  <input
                    className={field}
                    required
                    maxLength={n}
                    value={d[k]}
                    onChange={(e) => patch({ [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <label>
              Scope and deliverables
              <textarea
                className={field}
                rows={4}
                required
                maxLength={5000}
                value={d.scope}
                onChange={(e) => patch({ scope: e.target.value })}
              />
            </label>
            <h3 className="font-semibold">Services · INR</h3>
            {d.items.map((item, i) => (
              <div
                key={i}
                className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end"
              >
                {(
                  [
                    ["label", "Deliverable"],
                    ["qty", "Quantity"],
                    ["price", "Unit price"],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      required
                      className={field}
                      maxLength={k === "label" ? 300 : 14}
                      inputMode={k === "label" ? "text" : "decimal"}
                      value={item[k]}
                      onChange={(e) =>
                        patch({
                          items: d.items.map((v, j) =>
                            i === j ? { ...v, [k]: e.target.value } : v,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                <button
                  type="button"
                  className={btn}
                  disabled={d.items.length === 1}
                  onClick={() =>
                    patch({ items: d.items.filter((_, j) => i !== j) })
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className={btn}
              disabled={d.items.length >= 30}
              onClick={() =>
                patch({
                  items: [...d.items, { label: "", qty: "1", price: "" }],
                })
              }
            >
              Add service
            </button>
            <div className="grid grid-cols-2 gap-4">
              {(["discount", "gst"] as const).map((k) => (
                <label key={k}>
                  {k === "gst" ? "GST %" : "Discount %"}
                  <input
                    required
                    className={field}
                    inputMode="decimal"
                    value={d[k]}
                    onChange={(e) => patch({ [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <h3 className="font-semibold">
              Payment milestones · {share / 100}% of 100%
            </h3>
            {d.milestones.map((m, i) => (
              <div
                key={i}
                className="grid gap-2 sm:grid-cols-[2fr_1fr_auto] sm:items-end"
              >
                <label>
                  Payment trigger
                  <input
                    className={field}
                    required
                    maxLength={250}
                    value={m.label}
                    onChange={(e) =>
                      patch({
                        milestones: d.milestones.map((v, j) =>
                          i === j ? { ...v, label: e.target.value } : v,
                        ),
                      })
                    }
                  />
                </label>
                <label>
                  Share %
                  <input
                    className={field}
                    required
                    inputMode="decimal"
                    value={m.share}
                    onChange={(e) =>
                      patch({
                        milestones: d.milestones.map((v, j) =>
                          i === j ? { ...v, share: e.target.value } : v,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className={btn}
                  disabled={d.milestones.length === 1}
                  onClick={() =>
                    patch({
                      milestones: d.milestones.filter((_, j) => j !== i),
                    })
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              className={btn}
              type="button"
              disabled={d.milestones.length >= 12}
              onClick={() =>
                patch({
                  milestones: [...d.milestones, { label: "", share: "" }],
                })
              }
            >
              Add milestone
            </button>
            <label>
              Terms and conditions
              <textarea
                className={field}
                required
                rows={4}
                maxLength={5000}
                value={d.terms}
                onChange={(e) => patch({ terms: e.target.value })}
              />
            </label>
            <label>
              Valid through (IST)
              <input
                className={field}
                required
                type="date"
                min={todayIST()}
                value={d.validUntil}
                onChange={(e) => patch({ validUntil: e.target.value })}
              />
            </label>
            <div
              aria-live="polite"
              className="rounded-xl bg-emerald-50 p-4 text-emerald-950"
            >
              {calc ? (
                <>
                  <p>
                    Subtotal {money(calc.subtotal)} · Discount{" "}
                    {money(calc.discount)} · GST {money(calc.gst)}
                  </p>
                  <strong>Total {money(calc.total)}</strong>
                  <p>{calc.payments.map(money).join(" + ")}</p>
                </>
              ) : share !== 10000 ? (
                "Milestones must total 100%."
              ) : (
                "Complete all fields. Use positive whole quantities, positive rates and 0–100% with up to two decimals."
              )}
            </div>
            <div className="flex gap-3">
              <button
                disabled={
                  !parsed.success || q.isError || d.validUntil < todayIST()
                }
                className={main}
              >
                Save version
              </button>
              <button type="button" className={btn} onClick={() => set(null)}>
                Discard edits
              </button>
            </div>
          </fieldset>
        </form>
      ) : row && p && amounts && !q.isError ? (
        <>
          <label className="my-4 block text-sm">
            Version history
            <select
              className={field}
              disabled={busy}
              value={row.id}
              onChange={(e) => {
                pick(Number(e.target.value));
                msg("");
              }}
            >
              {rows.map((v) => (
                <option key={v.id} value={v.id}>
                  V{v.version} · {v.approvedAt ? "Approved" : "Draft"} ·{" "}
                  {money(v.snapshot.amounts.total)}
                </option>
              ))}
            </select>
          </label>
          <article
            ref={article}
            className="space-y-4 whitespace-pre-wrap break-words rounded-xl border p-5"
          >
            <h2 className="text-xl font-bold text-emerald-700">{p.brand}</h2>
            <p>{p.sender}</p>
            <small>
              {ref} ·{" "}
              {new Date(row.createdAt).toLocaleDateString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              · Valid through {p.validUntil} IST
            </small>
            <h1 className="text-2xl font-bold">{p.title}</h1>
            <p>Prepared for {p.client}</p>
            <h3 className="font-bold">Scope & deliverables</h3>
            <p>{p.scope}</p>
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {p.items.map((i, k) => (
                    <tr key={k}>
                      <td>{i.label}</td>
                      <td>{i.qty}</td>
                      <td>{money(i.paise)}</td>
                      <td>{money(i.qty * i.paise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Subtotal {money(amounts.subtotal)}
              <br />
              Discount ({p.discount / 100}%) −{money(amounts.discount)}
              <br />
              Taxable amount {money(amounts.taxable)}
              <br />
              GST ({p.gst / 100}%) {money(amounts.gst)}
            </p>
            <strong>Total {money(amounts.total)}</strong>
            <h3 className="font-bold">Payment milestones</h3>
            {p.milestones.map((m, i) => (
              <p key={i}>
                {m.label} · {m.share / 100}% · {money(amounts.payments[i])}
              </p>
            ))}
            <h3 className="font-bold">Terms & conditions</h3>
            <p>{p.terms}</p>
            <small>
              {row.approvedAt
                ? "Approved on " +
                  new Date(row.approvedAt).toLocaleDateString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })
                : "DRAFT · Internal review only"}
            </small>
          </article>
          <div className="mt-4 flex flex-wrap gap-2">
            {!current ? (
              "Historical version · View only"
            ) : expired ? (
              "Expired · Revise to issue a new quote"
            ) : row.approvedAt ? (
              <button
                type="button"
                className={main}
                onClick={async () => {
                  if (!article.current) return;
                  const copy = article.current.cloneNode(true) as HTMLElement;
                  const popup = window.open("", "_blank");
                  if (!popup) {
                    msg("Allow pop-ups to open the print dialog.");
                    return;
                  }
                  popup.opener = null;
                  const latest = await q.refetch();
                  const active = latest.data?.versions[0];
                  if (
                    latest.isError ||
                    active?.id !== row.id ||
                    !active.approvedAt ||
                    active.snapshot.quote.validUntil < todayIST()
                  ) {
                    popup.close();
                    msg(
                      "This version is no longer available for export. Check the latest version.",
                    );
                    return;
                  }
                  if (!popup.closed) printQuote(popup, copy, ref);
                }}
              >
                Print / Save as PDF
              </button>
            ) : q.data?.canApprove ? (
              <button
                type="button"
                className={main}
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "Approve " + ref + " for " + money(amounts.total) + "?",
                    )
                  )
                    approve.mutate({ leadId, id: row.id });
                }}
              >
                Approve version
              </button>
            ) : (
              "Awaiting founder approval"
            )}
          </div>
        </>
      ) : null}
      <p role="status" className="mt-2 text-sm">
        {notice}
      </p>
    </section>
  );
}
