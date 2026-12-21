import { Link, useLocation } from "wouter";
import { LayoutDashboard, ArrowLeft } from "lucide-react";
import FounderOverview from "./admin/FounderOverview";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import {
  Users,
  Calendar,
  TrendingUp,
  CalendarDays,
  Search,
  RefreshCw,
  LogOut,
  Mail,
  Phone,
  LockKeyhole,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import "./crm.css";

export default function LeadsDashboard() {
  const [path, navigate] = useLocation();
  const overview = /dashboard\/?$/i.test(path);
  const [filter, setFilter] = useState<Stage | "all">("all");
  const { user, loading, logout, logoutFailed } = useAuth();

  const utils = trpc.useUtils();

  const login = trpc.auth.login.useMutation({
    onSuccess: async (result) => {
      if (result.success) {
        utils.contact.getLeads.reset();
        utils.contact.getStats.reset();
        await utils.auth.me.invalidate();
      }
    },
  });

  if (loading) {
    return <p className="p-10">Checking access…</p>;
  }

  if (user?.role !== "admin") {
    return (
      <form
        className="hubLogin"
        onSubmit={(e) => {
          e.preventDefault();

          login.mutate(String(new FormData(e.currentTarget).get("key")));

          e.currentTarget.reset();
        }}
      >
        <LockKeyhole size={28} />

        <h1>{overview ? "Founder overview" : "Lead dashboard"}</h1>

        <label>
          Admin access key
          <input
            className="mt-2 w-full rounded border p-3"
            name="key"
            autoComplete="current-password"
            type="password"
            required
          />
        </label>

        <Button disabled={login.isPending}>
          {login.isPending ? "Signing in..." : "Sign in"}
        </Button>

        {(login.isError || login.data?.success === false) && (
          <p role="alert">Sign-in failed. Check your access key.</p>
        )}
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground xl:grid xl:grid-cols-[210px_minmax(0,1fr)]">
      <aside className="bg-[#063f34] px-4 py-6 text-white">
        <div className="xl:sticky xl:top-6">
          <div className="px-2 font-bold">AI Automation Hub</div>
          <p className="mb-5 px-2 text-xs text-emerald-200">Business OS</p>
          <nav
            aria-label="Admin"
            className="flex flex-wrap gap-2 text-sm xl:flex-col"
          >
            <Link
              href="/admin/dashboard"
              aria-current={overview ? "page" : undefined}
              className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
            >
              <LayoutDashboard size={17} /> Overview
            </Link>
            <Link
              href="/admin/leads"
              onClick={() => setFilter("all")}
              aria-current={!overview ? "page" : undefined}
              className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
            >
              <Users size={17} /> Leads
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10"
            >
              <ArrowLeft size={17} /> Website
            </Link>
          </nav>
        </div>
      </aside>
      <div className="min-w-0 overflow-x-auto">
        <LeadData
          key={overview ? "overview" : filter}
          overview={overview}
          initialStatus={filter}
          logout={logout}
          logoutFailed={logoutFailed}
          showLeads={(stage) => {
            setFilter(stage);
            navigate("/admin/leads");
          }}
        />
      </div>
    </div>
  );
}

type Stage = "new" | "contacted" | "closed";

type Source = "contact" | "consultation" | "legacy";

const stages: Stage[] = ["new", "contacted", "closed"];

const sources: Record<Source, string> = {
  contact: "Contact form",
  consultation: "Consultation",
  legacy: "Earlier enquiry",
};

function LeadData({
  overview,
  initialStatus,
  showLeads,
  logout,
  logoutFailed,
}: {
  overview: boolean;
  initialStatus: Stage | "all";
  showLeads: (stage: Stage | "all") => void;
  logout: () => void;
  logoutFailed: boolean;
}) {
  const [term, setTerm] = useState("");

  const [page, setPage] = useState(1);

  const [status, setStatus] = useState<Stage | "all">(
    overview ? "all" : initialStatus,
  );

  const [source, setSource] = useState<Source | "all">("all");

  const [notice, setNotice] = useState("");

  const limit = 50;

  const utils = trpc.useUtils();

  // Dashboard statistics
  const stats = trpc.contact.getStats.useQuery(undefined, {
    retry: false,
    refetchInterval: 30000,
  });

  // Lead data
  const list = trpc.contact.getLeads.useQuery(
    {
      page,
      limit,
      status,
      source,
    },
    {
      enabled: !overview,
      retry: false,
      refetchInterval: 30000,
    },
  );

  type Lead = NonNullable<typeof list.data>["data"][number];
  const [edit, setEdit] = useState<{ lead: Lead; next: Stage } | null>(null);
  const active = list.data?.data.find((item) => item.id === edit?.lead.id);
  const stale = list.isError || !active || active.status !== edit?.lead.status;
  function show(lead: Lead, next: Stage) {
    setNotice("");
    setEdit({ lead, next });
  }
  // Update lead status
  const change = trpc.contact.setStatus.useMutation({
    retry: false,

    onMutate: () => {
      setNotice("Saving...");
    },

    onSuccess: async (row, input) => {
      setEdit(null);
      if (status !== "all" && list.data?.data.length === 1 && page > 1) {
        setPage(page - 1);
      }

      await Promise.all([
        utils.contact.getLeads.invalidate(),
        utils.contact.getStats.invalidate(),
      ]);

      setNotice(
        "Lead #" +
          row.id +
          " updated: " +
          input.previous +
          " → " +
          row.status +
          ".",
      );
    },

    onError: async () => {
      setEdit(null);
      setNotice("Could not confirm the change. Please refresh.");

      await Promise.all([
        utils.contact.getLeads.invalidate(),
        utils.contact.getStats.invalidate(),
      ]);
    },
  });

  const total = list.data?.total ?? 0;

  const pages = Math.max(1, Math.ceil(total / limit));

  // Refresh dashboard
  const refresh = () => {
    stats.refetch();
    if (overview) void utils.contact.getLeads.invalidate();
    else void list.refetch();
  };

  // Search current page
  const rows = (list.data?.data ?? []).filter((lead) =>
    [
      lead.fullName,
      lead.company,
      lead.phone,
      lead.email,
      lead.requirements,
      "#" + lead.id,
    ]
      .join(" ")
      .toLowerCase()
      .includes(term.trim().toLowerCase()),
  );

  const busy = list.isFetching || stats.isFetching;

  return (
    <>
      {" "}
      <main className="hubCRM">
        {/* Dashboard Header */}

        <div className="hcTop">
          <div>
            <small>Private workspace</small>

            <h1>{overview ? "Founder overview" : "Lead dashboard"}</h1>
          </div>

          <div className="hcActions">
            <button disabled={busy} onClick={refresh}>
              <RefreshCw size={15} />

              {busy ? "Updating..." : "Refresh"}
            </button>

            <button onClick={logout}>
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>

        {logoutFailed && <p role="alert">Sign-out failed. Please retry.</p>}

        {/* Statistics Cards */}

        <section className="hcMetrics" aria-label="All enquiries">
          {(
            [
              ["All enquiries", stats.data?.total, Users],
              ["Today", stats.data?.today, Calendar],
              ["This week", stats.data?.thisWeek, TrendingUp],
              ["This month", stats.data?.thisMonth, CalendarDays],
            ] as const
          ).map(([label, value, Icon]) => (
            <div key={label}>
              <Icon size={20} />

              {label}

              <strong>{value?.toLocaleString() ?? "—"}</strong>
            </div>
          ))}
        </section>

        <p className="hcHint">
          {stats.isError
            ? "Statistics unavailable. Try refresh."
            : "Calendar totals use server time."}
        </p>

        {overview ? (
          <FounderOverview showLeads={showLeads} />
        ) : (
          <section className="hcBoard">
            <div className="hcTools">
              <h2>
                Enquiries{" "}
                {list.data && <span>{term.trim() ? rows.length : total}</span>}
              </h2>

              {/* Search */}

              <label>
                <Search size={16} />

                <input
                  type="search"
                  aria-label="Search this page"
                  placeholder="Search this page"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
              </label>

              {/* Status Filter */}

              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as typeof status);

                  setPage(1);
                }}
              >
                <option value="all">All statuses</option>

                {stages.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>

              {/* Source Filter */}

              <select
                aria-label="Filter by source"
                value={source}
                onChange={(e) => {
                  setSource(e.target.value as typeof source);

                  setPage(1);
                }}
              >
                <option value="all">All sources</option>

                {Object.entries(sources).map(([s, label]) => (
                  <option key={s} value={s}>
                    {label}
                  </option>
                ))}
              </select>

              {/* Reset Filters */}

              {(term || status !== "all" || source !== "all") && (
                <button
                  onClick={() => {
                    setTerm("");
                    setSource("all");
                    setStatus("all");
                    setPage(1);
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            <div role="status">{notice}</div>

            {/* Table Heading */}

            <div className="hcGrid hcHead">
              <span>Client</span>
              <span>Contact</span>
              <span>Source / Received</span>
              <span>Status</span>
              <span>Details</span>
            </div>

            {/* Lead Listing */}

            {list.isError ? (
              <p role="alert">
                Unable to load enquiries. Refresh or sign in again.
              </p>
            ) : list.isLoading ? (
              <p>Loading enquiries...</p>
            ) : !rows.length ? (
              <p>No matches on this page.</p>
            ) : (
              rows.map((lead) => (
                <article key={lead.id} className="hcGrid">
                  {/* Client Information */}

                  <div className="hcClient">
                    <i>
                      {lead.fullName
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()}
                    </i>

                    <div>
                      <b>{lead.fullName}</b>

                      <p>
                        #{lead.id} · {lead.company || "Individual"}
                      </p>
                    </div>
                  </div>

                  {/* Contact Information */}

                  <div>
                    <a
                      href={
                        "mailto:" +
                        encodeURIComponent(lead.email).replace("%40", "@") +
                        "?subject=Re%3A%20Your%20enquiry"
                      }
                    >
                      <Mail size={14} />
                      {lead.email}
                    </a>

                    <a href={"tel:" + lead.phone.replace(/[^+0-9]/g, "")}>
                      <Phone size={14} />
                      {lead.phone}
                    </a>
                  </div>

                  {/* Lead Source */}

                  <div>
                    {sources[lead.source]}

                    <p>
                      {new Date(lead.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  {/* Lead Status */}

                  <select
                    aria-label={"Status for lead " + lead.id}
                    data-stage={lead.status}
                    value={lead.status}
                    disabled={change.isPending}
                    onChange={(e) => show(lead, e.target.value as Stage)}
                  >
                    {stages.map((s) => (
                      <option key={s} value={s}>
                        {s[0].toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>

                  {/* Requirements */}

                  <button
                    type="button"
                    className="text-sm font-semibold underline underline-offset-4"
                    disabled={change.isPending}
                    onClick={() => show(lead, lead.status)}
                  >
                    View details
                  </button>
                </article>
              ))
            )}

            {/* Pagination */}

            <div className="hcBottom">
              Page {page} of {pages} · {total} filtered enquiries
              {(pages > 1 || page > 1) && (
                <>
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Previous
                  </button>

                  <button
                    disabled={page >= pages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </main>
      {edit && (
        <dialog
          aria-labelledby="lead-title"
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          onCancel={(e) => {
            e.preventDefault();
            if (!change.isPending) setEdit(null);
          }}
          className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-lg overflow-y-auto rounded-2xl bg-background p-6 text-foreground shadow-xl backdrop:bg-black/50"
        >
          <p className="text-xs font-semibold uppercase tracking-wider">
            Enquiry #{edit.lead.id} · {sources[edit.lead.source]}
          </p>
          <h2 id="lead-title" className="mt-2 break-words text-2xl font-bold">
            {edit.lead.fullName}
          </h2>
          <p className="break-words text-sm">
            {edit.lead.company || "Individual"} ·{" "}
            {new Date(edit.lead.createdAt).toLocaleString("en-IN")}
          </p>
          <div className="my-4 grid gap-1 break-all text-sm underline">
            <a
              href={
                "mailto:" +
                encodeURIComponent(edit.lead.email).replace("%40", "@")
              }
            >
              {edit.lead.email}
            </a>
            <a href={"tel:" + edit.lead.phone.replace(/[^+0-9]/g, "")}>
              {edit.lead.phone}
            </a>
          </div>
          <h3 className="font-semibold">Requirements</h3>
          <p className="my-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-3 text-sm">
            {edit.lead.requirements || "No requirements provided."}
          </p>
          {stale && !change.isPending ? (
            <p role="alert">
              This record changed or is unavailable. Close and refresh before
              editing.
            </p>
          ) : (
            <>
              <label className="mt-5 block text-sm font-semibold">
                Change status
                <select
                  className="mt-2 block w-full rounded-lg border bg-background p-3"
                  disabled={change.isPending}
                  value={edit.next}
                  onChange={(e) =>
                    setEdit({ ...edit, next: e.target.value as Stage })
                  }
                >
                  {stages.map((s) => (
                    <option key={s} value={s}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <p role="status" className="my-3 text-sm">
                {edit.next === edit.lead.status
                  ? "Current status: " + edit.next
                  : edit.lead.status +
                    " → " +
                    edit.next +
                    " · " +
                    (edit.next === "closed"
                      ? "Pending decreases by 1. The enquiry stays on file."
                      : edit.lead.status === "closed"
                        ? "Reopens this enquiry. Pending increases by 1."
                        : "Pending stays the same.")}
              </p>
            </>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              className="rounded-lg border px-4 py-3"
              disabled={change.isPending}
              onClick={() => setEdit(null)}
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-[#063f34] px-4 py-3 text-white disabled:opacity-50"
              disabled={
                change.isPending || stale || edit.next === edit.lead.status
              }
              onClick={() =>
                change.mutate({
                  id: edit.lead.id,
                  previous: edit.lead.status,
                  status: edit.next,
                })
              }
            >
              {change.isPending ? "Saving…" : "Confirm change"}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
