import LeadAnalytics from "./LeadAnalytics";
import LeadOwner from "./LeadOwner";
import LeadCsvPanel from "./LeadCsvPanel";
import { teamSizes, siteStates } from "../../../../shared/companyBrief";
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

const priorities = ["All", "Hot", "Warm", "Cold", "Unscored"] as const;
const research = [
  "All",
  "Not started",
  "In progress",
  "Verified evidence",
] as const;
const empty = { industry: "", location: "", category: "", channel: "" };
const sources = ["contact", "consultation", "manual", "legacy"] as const;
const field = "rounded-lg border bg-background p-3 text-sm";
export default function LeadIntelligence() {
  const [draft, edit] = useState(empty),
    [filters, apply] = useState(empty);
  const [source, setSource] = useState<(typeof sources)[number]>();
  const [priority, setPriority] = useState<(typeof priorities)[number]>("All");
  const [stage, setStage] = useState<(typeof research)[number]>("All");
  const [size, setSize] = useState<(typeof teamSizes)[number]>();
  const [site, setSite] = useState<(typeof siteStates)[number]>();
  const [scope, setScope] = useState<"Active" | "All">("Active");
  const [term, setTerm] = useState(""),
    [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const directory = trpc.contact.enquiryOwners.useQuery(undefined, {
    retry: false,
  });
  const [owner, setOwner] = useState<"assigned" | "unassigned" | number>();
  const applied = {
    owner,
    ...filters,
    source,
    size,
    site,
    priority,
    research: stage,
    scope,
    page,
    search,
  };
  const q = trpc.contact.leadIntelligence.useQuery(applied, {
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: true,
  });
  const stats = q.data?.stats;
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Lead intelligence</h1>
        <button
          className={field}
          disabled={q.isFetching}
          onClick={() => q.refetch()}
        >
          {q.isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </header>
      <p>
        Overdue follow-ups appear first, then higher scores. Open a lead to
        update its research or assessment.
      </p>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply(draft);
          setSearch(term.trim());
          setPage(1);
        }}
      >
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["industry", "Industry", "Healthcare", 120],
              ["location", "Location", "Pune", 160],
              ["category", "Exact category", "Enterprise", 48],
              ["channel", "Exact acquisition channel", "LinkedIn", 60],
            ] as const
          ).map(([key, label, hint, max]) => (
            <label className="text-sm font-medium" key={key}>
              {label}
              <input
                className={field + " mt-1 block w-full"}
                placeholder={hint}
                maxLength={max}
                value={draft[key]}
                onChange={(e) => edit({ ...draft, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <p className="w-full text-sm">
          Apply text filters together. Dropdowns update immediately.{" "}
          {Object.keys(empty).some(
            (k) =>
              draft[k as keyof typeof empty] !==
              filters[k as keyof typeof empty],
          ) || term.trim() !== search
            ? "Text changes pending."
            : ""}
        </p>
        <select
          aria-label="Filter by owner"
          value={owner ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            setOwner(
              v === "assigned" || v === "unassigned"
                ? v
                : v
                  ? Number(v)
                  : undefined,
            );
            setPage(1);
          }}
        >
          <option value="">All owners</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
          {directory.data?.people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} #{p.id}
            </option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Lead source"
          value={source ?? ""}
          onChange={(e) => {
            setSource(sources.find((s) => s === e.target.value));
            setPage(1);
          }}
        >
          <option value="">All sources</option>
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          className={field + " min-w-0 flex-1"}
          type="search"
          aria-label="Search lead intelligence"
          placeholder="Name, company, industry, location, tool or service"
          maxLength={100}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button className="rounded-lg bg-emerald-900 px-4 text-white">
          Apply filters
        </button>
        <select
          className={field}
          aria-label="Employee count"
          value={size ?? ""}
          onChange={(e) => {
            setSize(teamSizes.find((x) => x === e.target.value));
            setPage(1);
          }}
        >
          <option value="">All sizes</option>
          {teamSizes.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Website review"
          value={site ?? ""}
          onChange={(e) => {
            setSite(siteStates.find((x) => x === e.target.value));
            setPage(1);
          }}
        >
          <option value="">All website reviews</option>
          {siteStates.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Lead scope"
          value={scope}
          onChange={(e) => {
            setScope(e.target.value as typeof scope);
            setPage(1);
          }}
        >
          <option value="Active">Active leads</option>
          <option value="All">All stages</option>
        </select>
        <select
          className={field}
          aria-label="Lead priority"
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value as typeof priority);
            setPage(1);
          }}
        >
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p === "All" ? "All priorities" : p}
            </option>
          ))}
        </select>
        <select
          className={field}
          aria-label="Research status"
          value={stage}
          onChange={(e) => {
            setStage(e.target.value as typeof stage);
            setPage(1);
          }}
        >
          {research.map((r) => (
            <option key={r} value={r}>
              {r === "All" ? "All research" : r}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setPage(1);
            setPriority("All");
            setScope("Active");
            setSize(undefined);
            setSite(undefined);
            setStage("All");
            setTerm("");
            setSearch("");
            apply(empty);
            edit(empty);
            setSource(undefined);
            setOwner(undefined);
          }}
        >
          Clear
        </button>
      </form>
      {directory.isError ? (
        <button onClick={() => directory.refetch()}>
          Retry owner directory
        </button>
      ) : directory.data && !directory.data.enabled ? (
        <p>Enable team access to assign new owners.</p>
      ) : null}
      <LeadCsvPanel filters={applied} />
      {search && <p>Results for “{search}”</p>}
      {q.isError ? (
        <p role="alert">Could not load leads. Refresh to retry.</p>
      ) : !stats || !q.data ? (
        <p>Loading leads…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["Matching leads", stats.total],
              ["Hot leads", stats.hot],
              ["Research not started", stats.missing],
              ["Overdue", stats.late],
            ].map(([title, n]) => (
              <div key={title} className="rounded-2xl border p-4 text-sm">
                <p>{title}</p>
                <strong className="mt-2 block text-3xl">{n}</strong>
              </div>
            ))}
          </div>
          <LeadAnalytics
            data={q.data.analytics}
            total={stats.total}
            all={scope === "All"}
            showAll={() => {
              setScope("All");
              setPage(1);
            }}
          />
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">
              How to read this dashboard
            </summary>
            <p className="mt-2">
              Hot starts at 75 and Warm at 45. Incomplete assessments stay
              unscored. Verified evidence means a team member recorded a source,
              finding and verification date. Counts include separate repeat
              enquiries. Follow-up dates use India time.
            </p>
          </details>
          {!q.data.rows.length && (
            <p>No leads on this page. Try clearing the filters.</p>
          )}
          {q.data.rows.map((r) => (
            <article key={r.id} className="space-y-3 rounded-2xl border p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  className="break-words text-lg font-bold underline"
                  href={"/admin/leads/" + r.id}
                >
                  {r.company || r.name} · #{r.id}
                </Link>
                <span
                  className={
                    "rounded-full px-3 py-1 text-sm " +
                    (r.band === "Hot"
                      ? "bg-orange-100 text-orange-950"
                      : "bg-emerald-50 text-emerald-950")
                  }
                >
                  {r.band}
                  {r.score != null ? " · " + r.score + "/100" : ""}
                </span>
              </div>
              <p className="text-sm">
                {[
                  r.company ? r.name : null,
                  r.industry,
                  r.location,
                  r.model !== "Unknown" && r.model,
                  r.size !== "Unknown" && r.size + " employees",
                  r.source,
                  r.channel,
                  r.status.replaceAll("_", " "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p>
                {r.categories && (
                  <span className="block break-words font-medium">
                    Categories · {r.categories}
                  </span>
                )}
                {r.research} {r.service && " · " + r.service}
              </p>
              <p className="text-sm">
                Website · {r.site}
                {r.checked && " · " + r.checked}
              </p>
              {r.opportunity && (
                <p className="line-clamp-3 break-words">{r.opportunity}</p>
              )}
              <p className={r.overdue ? "font-medium text-red-700" : "text-sm"}>
                {r.overdue ? "Overdue" : "Follow-up"} ·{" "}
                {r.followUp || "Not scheduled"}
              </p>
              <LeadOwner row={r} people={directory.data?.people ?? []} />
            </article>
          ))}
          <footer className="flex justify-between">
            <button
              disabled={page === 1}
              className="disabled:opacity-40"
              onClick={() => setPage(page - 1)}
            >
              ← Previous
            </button>
            <span>Page {page}</span>
            <button
              disabled={page * 20 >= stats.total}
              className="disabled:opacity-40"
              onClick={() => setPage(page + 1)}
            >
              Next →
            </button>
          </footer>
        </>
      )}
    </main>
  );
}
