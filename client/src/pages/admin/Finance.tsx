import { useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { money, todayIST } from "../../../../shared/proposal";
import { categories, dueOn } from "../../../../shared/finance";

const panel = "rounded-2xl border p-5 space-y-3";
const grid = "grid gap-3 sm:grid-cols-2 xl:grid-cols-3";
const btn =
  "rounded-xl bg-emerald-900 px-4 py-2 text-white disabled:opacity-50";
const sum = (rows: { amount: number }[]) =>
  rows.reduce((n, r) => n + r.amount, 0);
function download(month: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            (/^[\s]*[=+@-]/.test(v) ? "'" : "") +
            v.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "finance-" + month + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export default function Finance({
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const today = todayIST();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [filter, setFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const api = trpc.contact;
  const q = api.finance.useQuery(month);
  const utils = trpc.useUtils();
  const vendor = api.saveVendor.useMutation(),
    add = api.addCost.useMutation(),
    repeat = api.monthlyCost.useMutation(),
    pay = api.payCost.useMutation(),
    stop = api.stopCost.useMutation();
  function submit(
    action: (value: (key: string) => string) => Promise<unknown>,
  ) {
    return async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget,
        values = new FormData(form);
      setBusy(true);
      setNotice("Saving…");
      try {
        await action((k) => String(values.get(k) ?? ""));
        form.reset();
        setNotice("Saved");
        await utils.contact.finance.invalidate();
      } catch {
        setNotice(
          "Could not confirm save. Refresh and check dates, amounts and duplicate references before retrying.",
        );
      } finally {
        setBusy(false);
      }
    };
  }
  if (!q.data)
    return (
      <main className="p-6">
        {q.isError ? (
          <button onClick={() => q.refetch()}>
            Finance unavailable · Retry
          </button>
        ) : (
          "Loading finance…"
        )}
      </main>
    );
  const { bills, sales, cash, suppliers } = q.data;
  const name = (id: number) =>
    suppliers.find((v) => v.id === id)?.name ?? "Unknown vendor";
  const incurred = bills.filter((b) => b.incurred.startsWith(month));
  const paid = bills.filter((b) => b.paid?.startsWith(month));
  const open = bills.filter((b) => !b.paid);
  const net = incurred.reduce((n, b) => n + b.amount - b.credit, 0);
  const metrics: [string, number][] = [
    ["Revenue excl. GST", sum(sales)],
    ["Net costs", net],
    ["Operating estimate", sum(sales) - net],
    ["Receipts", sum(cash)],
    ["Payments", sum(paid)],
    ["Net cash movement", sum(cash) - sum(paid)],
  ];
  function exportReport() {
    const inr = (p: number) => (p / 100).toFixed(2);
    download(month, [
      [
        "Event",
        "Date",
        "Record",
        "Vendor",
        "Reference",
        "Category",
        "Description",
        "INR",
        "GST credit INR",
      ],
      ...sales.map((r) => [
        "Revenue",
        r.date,
        String(r.id),
        "",
        "",
        "",
        "",
        inr(r.amount),
        "",
      ]),
      ...cash.map((r) => [
        "Receipt",
        r.date,
        String(r.id),
        "",
        "",
        "",
        "",
        inr(r.amount),
        "",
      ]),
      ...[...incurred, ...paid].map((b, i) => [
        i < incurred.length ? "Cost" : "Payment",
        i < incurred.length ? b.incurred : b.paid!,
        String(b.id),
        name(b.vendor),
        b.reference,
        b.category,
        b.description,
        inr(i < incurred.length ? b.amount - b.credit : b.amount),
        i < incurred.length ? inr(b.credit) : "",
      ]),
    ]);
  }
  return (
    <main className="min-w-0 flex-1 space-y-5 p-4 md:p-8 [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:bg-background [&_input]:p-2 [&_select]:rounded-lg [&_select]:border [&_select]:bg-background [&_select]:p-2 [&_h2]:text-lg [&_h2]:font-bold">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Finance</h1>
        <input
          aria-label="Report month"
          type="month"
          min="2000-01"
          max={today.slice(0, 7)}
          value={month}
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid)
              setMonth(e.target.value);
          }}
        />
        <button className={btn} onClick={exportReport}>
          Monthly CSV
        </button>
        <button onClick={logout}>Sign out</button>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed</p>}
      {q.isError && (
        <p role="alert">Refresh failed. Figures may be out of date.</p>
      )}
      {notice && (
        <p
          role="status"
          className="sticky top-2 z-10 rounded-xl bg-emerald-950 p-3 text-white"
        >
          {notice}
        </p>
      )}
      <div className={grid}>
        {metrics.map(([label, value]) => (
          <div key={label} className={panel}>
            {label}
            <strong className="block text-2xl">{money(value)}</strong>
          </div>
        ))}
      </div>
      <p>
        Invoice revenue less costs after eligible GST credit. Cash uses actual
        receipt and payment dates. All figures in INR.
      </p>
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <details className={panel} open={!suppliers.length}>
          <summary className="cursor-pointer font-bold">
            Vendors ({suppliers.length})
          </summary>
          {[undefined, ...suppliers].map((v) => (
            <form
              className={grid}
              key={v?.id ?? 0}
              onSubmit={submit((f) =>
                vendor.mutateAsync({
                  id: v?.id,
                  name: f("name"),
                  contact: f("contact"),
                }),
              )}
            >
              <input
                required
                name="name"
                aria-label="Vendor name"
                placeholder="Vendor name"
                maxLength={100}
                defaultValue={v?.name}
              />
              <input
                name="contact"
                aria-label="Contact"
                placeholder="Email or phone"
                maxLength={150}
                defaultValue={v?.contact}
              />
              <button className={btn}>
                {v ? "Update vendor" : "Add vendor"}
              </button>
            </form>
          ))}
        </details>
        <section className={panel}>
          <h2>Record expense</h2>
          <form
            className={grid}
            onSubmit={submit((f) =>
              add.mutateAsync({
                vendor: Number(f("vendor")),
                category: f("category") as (typeof categories)[number],
                reference: f("reference"),
                description: f("description"),
                incurred: f("date"),
                amount: Math.round(Number(f("amount")) * 100),
                credit: Math.round(Number(f("credit")) * 100),
                recurring: f("monthly") ? 1 : 0,
              }),
            )}
          >
            <select name="vendor" required aria-label="Vendor" defaultValue="">
              <option disabled value="">
                Select vendor
              </option>
              {suppliers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <select name="category" aria-label="Category">
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              name="reference"
              placeholder="Bill reference"
              required
              maxLength={80}
            />
            <input
              name="description"
              placeholder="Description"
              required
              maxLength={160}
            />
            <input
              name="amount"
              type="number"
              step=".01"
              min=".01"
              required
              placeholder="Gross amount ₹"
            />
            <input
              name="credit"
              type="number"
              step=".01"
              min="0"
              placeholder="Eligible GST credit ₹"
            />
            <label>
              Incurred{" "}
              <input
                name="date"
                type="date"
                required
                min="2000-01-01"
                max={today}
                defaultValue={today}
              />
            </label>
            <label>
              <input type="checkbox" name="monthly" /> Repeat monthly
            </label>
            <button disabled={!suppliers.length} className={btn}>
              Add unpaid bill
            </button>
          </form>
        </section>
        <section className={panel}>
          <h2>Monthly bills · {month}</h2>
          <p>
            Confirm each due bill using its new reference. Stopping ends all
            future reminders.
          </p>
          {bills
            .filter((b) => b.recurring)
            .map((b) => {
              const date = dueOn(month, b.incurred);
              return (
                <article className="space-y-2 border-t pt-3" key={b.id}>
                  {name(b.vendor)} · {b.description} · {money(b.amount)} ·{" "}
                  {date}
                  {date > b.incurred &&
                  date <= today &&
                  !incurred.some((x) => x.origin === b.id) ? (
                    <form
                      className="flex flex-wrap gap-2"
                      onSubmit={submit((f) =>
                        repeat.mutateAsync({
                          id: b.id,
                          month,
                          reference: f("ref"),
                        }),
                      )}
                    >
                      <input
                        required
                        maxLength={80}
                        name="ref"
                        placeholder="New bill reference"
                      />
                      <button className={btn}>Post unpaid bill</button>
                    </form>
                  ) : (
                    <p>Posted or outside the due period</p>
                  )}
                  <form onSubmit={submit(() => stop.mutateAsync(b.id))}>
                    <button className="underline">Stop repeating</button>
                  </form>
                </article>
              );
            })}
        </section>
        <section className={panel}>
          <h2>All outstanding bills · {money(sum(open))}</h2>
          {open.map((b) => (
            <form
              className={grid}
              key={b.id}
              onSubmit={submit((f) =>
                pay.mutateAsync({ id: b.id, paid: f("paid") }),
              )}
            >
              <span>
                {name(b.vendor)} · {b.reference} · {b.description} ·{" "}
                {b.incurred}
              </span>
              <input
                required
                aria-label="Payment date"
                name="paid"
                type="date"
                min={b.incurred}
                max={today}
              />
              <button className={btn}>Mark paid · {money(b.amount)}</button>
            </form>
          ))}
        </section>
        <section className={panel}>
          <h2>Expense register · {month}</h2>
          <select
            aria-label="Filter register"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {categories
            .filter((c) => !filter || filter === c)
            .map((c) => {
              const rows = incurred.filter((b) => b.category === c);
              return rows.length ? (
                <div key={c} className="border-t py-3">
                  <strong>
                    {c} · gross {money(sum(rows))}
                  </strong>
                  {rows.map((b) => (
                    <p key={b.id}>
                      {b.incurred} · {name(b.vendor)} · {b.reference} ·{" "}
                      {b.description} · {money(b.amount)} · Credit{" "}
                      {money(b.credit)} · {b.paid ? "Paid " + b.paid : "Unpaid"}
                    </p>
                  ))}
                </div>
              ) : null;
            })}
          {!incurred.some((b) => !filter || b.category === filter) && (
            <p>No matching expenses.</p>
          )}
        </section>
      </fieldset>
    </main>
  );
}
