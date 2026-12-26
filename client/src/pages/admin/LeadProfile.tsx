import ClientAccount from "./ClientAccount";
import ProposalBuilder from "./Proposalbuilder";
import DiscoveryMeetings from "./DiscoveryMeetings";
import LeadResearch from "./LeadResearch";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

const weights = [25, 25, 20, 15, 15];
const criteria = [
  "Problem severity",
  "Solution fit",
  "Purchasing capacity",
  "Decision-maker access",
  "Urgency",
];
const channels = [
  "Manual",
  "Referral",
  "LinkedIn",
  "WhatsApp",
  "Instagram",
  "Facebook",
  "Google Maps",
  "Justdial",
  "Email",
  "Market research",
] as const;
export function priority(values: (number | null)[] | null) {
  if (!values || values.length !== 5 || values.some((x) => x === null))
    return "Unscored";
  const score =
    weights.reduce((sum, w, i) => sum + w * (values[i] ?? 0), 0) / 100;
  return (
    (score >= 75 ? "Hot" : score >= 45 ? "Warm" : "Cold") +
    " · " +
    score +
    "/100"
  );
}
const input =
  "mt-1 block w-full rounded-lg border bg-background p-3 font-normal";
export default function LeadProfile({
  id,
  logout,
  logoutFailed,
}: {
  id: number | null;
  logout: () => void;
  logoutFailed: boolean;
}) {
  const query = trpc.contact.profile.useQuery(id ?? 1, {
    enabled: id !== null,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
  const history = trpc.contact.history.useQuery(id ?? 1, {
    enabled: id !== null,
    retry: false,
  });
  const utils = trpc.useUtils();
  const [, go] = useLocation();
  const [result, setResult] = useState("");
  const [duplicate, setDuplicate] = useState<number | null>(null);
  const [ratings, rate] = useState<(number | null)[] | null>(null);
  const row = id === null ? undefined : query.data;
  const assessment = ratings ??
    row?.assessment ?? [null, null, null, null, null];
  const save = trpc.contact.saveProfile.useMutation({
    retry: false,
    onSuccess: async (data) => {
      if ("duplicate" in data) {
        setDuplicate(data.duplicate);
        return;
      }
      const api = utils.contact;
      await Promise.all([
        api.getLeads.invalidate(),
        api.getStats.invalidate(),
        api.pipeline.invalidate(),
        api.profile.invalidate(),
        api.history.invalidate(),
        api.followUps.invalidate(),
      ]);
      if (!id) go("/admin/leads/" + data.saved);
      else setResult("Profile saved.");
    },
    onError: (e) =>
      setResult(
        e.data?.code === "CONFLICT"
          ? "This record changed or a duplicate was saved. Reload before editing."
          : "Save failed. Check the email, phone (7–15 digits) and source URL, then retry.",
      ),
  });
  if (id !== null && (query.isError || !row))
    return (
      <p className="p-8">
        {query.isError
          ? "Profile unavailable. Check your access."
          : "Loading profile…"}
      </p>
    );
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-5 sm:p-9">
      <header className="flex justify-between">
        <Link href="/admin/leads" className="underline">
          ← All leads
        </Link>
        <button onClick={logout}>Sign out</button>
      </header>
      {logoutFailed && <p role="alert">Sign-out failed. Retry.</p>}
      <div>
        <h1 className="break-words text-3xl font-bold">
          {row ? row.fullName : "Add lead"}
        </h1>
        <p className="mt-2 text-sm">
          {row
            ? "#" +
              row.id +
              " · " +
              row.status.replace(/_/g, " ") +
              " · Received " +
              new Date(row.createdAt).toLocaleDateString("en-IN")
            : "New manual enquiry · No client notification"}
        </p>
        {row && (
          <p className="mt-2 text-sm">
            {row.dealInr === null ? "Value unknown" : "₹" + row.dealInr} ·{" "}
            {row.followUp ? "Follow-up " + row.followUp : "No reminder"} ·{" "}
            {row.acquisition || row.source}
          </p>
        )}
      </div>
      <form
        key={row?.revision ?? "new"}
        onChange={() => {
          setResult("");
          setDuplicate(null);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const read = (key: string) => String(f.get(key) ?? "").trim();
          setResult("");
          setDuplicate(null);
          save.mutate({
            target: row ? { id: row.id, revision: row.revision } : null,
            fullName: read("fullName"),
            email: read("email"),
            phone: read("phone"),
            company: read("company"),
            industry: read("industry"),
            requirements: read("requirements"),
            sourceUrl: read("sourceUrl"),
            assessment,
            acquisition: (read("acquisition") ||
              "Manual") as (typeof channels)[number],
          });
        }}
      >
        <fieldset
          disabled={save.isPending}
          className="grid gap-5 text-sm lg:grid-cols-[3fr_2fr]"
        >
          <section className="grid min-w-0 gap-4 rounded-2xl border p-5">
            <h2 className="text-lg font-semibold">Contact & business</h2>
            {(
              [
                ["fullName", "Contact name", 255],
                ["email", "Email", 320],
                ["phone", "Phone", 20],
                ["company", "Company", 255],
                ["industry", "Industry", 120],
                ["sourceUrl", "Source URL", 2000],
              ] as const
            ).map(([name, title, max]) => (
              <label key={name}>
                {title}
                <input
                  className={input}
                  name={name}
                  maxLength={max}
                  type={
                    name === "email"
                      ? "email"
                      : name === "phone"
                        ? "tel"
                        : name === "sourceUrl"
                          ? "url"
                          : "text"
                  }
                  required={["fullName", "phone", "email"].includes(name)}
                  defaultValue={row?.[name] ?? ""}
                />
              </label>
            ))}
            {(!row || row.source === "manual") && (
              <label>
                Lead source
                <select
                  className={input}
                  name="acquisition"
                  defaultValue={row?.acquisition ?? "Manual"}
                >
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Business requirements
              <textarea
                className={input}
                rows={5}
                name="requirements"
                required
                maxLength={20000}
                defaultValue={row?.requirements}
              />
            </label>
          </section>
          <section className="min-w-0 rounded-2xl border p-5">
            <h2 className="text-lg font-semibold">Lead priority</h2>
            <p
              aria-live="polite"
              className="my-4 rounded-xl bg-[#063f34] p-5 text-xl font-bold text-white"
            >
              {priority(assessment)}
            </p>
            <p>
              Enter 0–100 per factor. Leave unknowns blank. Hot starts at 75,
              warm at 45.
            </p>
            {criteria.map((title, i) => (
              <label key={title} className="mt-4 block">
                {title} ({weights[i]}%)
                <input
                  className={input}
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  placeholder="Unknown"
                  value={assessment[i] ?? ""}
                  onChange={(e) => {
                    const a = [...assessment];
                    a[i] =
                      e.target.value === "" ? null : Number(e.target.value);
                    rate(a);
                  }}
                />
              </label>
            ))}
          </section>
        </fieldset>
        <div className="my-5 flex flex-wrap items-center gap-4">
          <button
            disabled={save.isPending}
            className="rounded-xl bg-[#063f34] px-6 py-3 text-white"
          >
            {save.isPending ? "Saving…" : row ? "Save profile" : "Create lead"}
          </button>
          <span role="status">{result}</span>
          {duplicate && (
            <Link className="underline" href={"/admin/leads/" + duplicate}>
              Possible duplicate · Open lead #{duplicate}
            </Link>
          )}
        </div>
      </form>
      {row && <ClientAccount key={"account-" + row.id} lead={row} />}
      {row && (
        <ProposalBuilder
          key={"proposal-" + row.id}
          leadId={row.id}
          client={[row.company, row.fullName, row.email]
            .filter(Boolean)
            .join(" · ")}
        />
      )}
      {row && <DiscoveryMeetings key={"meetings-" + row.id} leadId={row.id} />}
      {row && (
        <LeadResearch
          key={row.id}
          leadId={row.id}
          company={row.company || ""}
          name={row.fullName}
        />
      )}
      {row && (
        <section>
          <h2 className="text-lg font-semibold">Recent activity</h2>
          {history.isError
            ? "History unavailable"
            : !history.data
              ? "Loading…"
              : !history.data.length
                ? "No changes yet."
                : history.data.map((h) => (
                    <p key={h.id} className="break-words border-b py-3 text-sm">
                      {new Date(h.changedAt).toLocaleString("en-IN")} ·{" "}
                      {h.previous} → {h.status} · {h.note || "Updated"}
                    </p>
                  ))}
        </section>
      )}
    </main>
  );
}
