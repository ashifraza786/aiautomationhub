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
  ChevronDown,
  LockKeyhole,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import "./crm.css";

export default function LeadsDashboard() {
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

        <h1>Lead dashboard</h1>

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

  return <LeadData logout={logout} logoutFailed={logoutFailed} />;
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
  logout,
  logoutFailed,
}: {
  logout: () => void;
  logoutFailed: boolean;
}) {
  const [term, setTerm] = useState("");

  const [page, setPage] = useState(1);

  const [status, setStatus] = useState<Stage | "all">("all");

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
      retry: false,
      refetchInterval: 30000,
    },
  );

  // Update lead status
  const change = trpc.contact.setStatus.useMutation({
    retry: false,

    onMutate: () => {
      setNotice("Saving...");
    },

    onSuccess: async (row) => {
      if (status !== "all" && list.data?.data.length === 1 && page > 1) {
        setPage(page - 1);
      }

      await utils.contact.getLeads.invalidate();

      setNotice("Lead #" + row.id + " marked " + row.status + ".");
    },

    onError: async () => {
      setNotice("Could not confirm the change. Please refresh.");

      await utils.contact.getLeads.invalidate();
    },
  });

  const total = list.data?.total ?? 0;

  const pages = Math.max(1, Math.ceil(total / limit));

  // Refresh dashboard
  const refresh = () => {
    stats.refetch();
    list.refetch();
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
    <main className="hubCRM">
      {/* Dashboard Header */}

      <div className="hcTop">
        <div>
          <small>Private workspace</small>

          <h1>Lead dashboard</h1>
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

      {/* CRM Lead Management */}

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
          <span>Brief</span>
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
                onChange={(e) =>
                  change.mutate({
                    id: lead.id,
                    previous: lead.status,
                    status: e.target.value as Stage,
                  })
                }
              >
                {stages.map((s) => (
                  <option key={s} value={s}>
                    {s[0].toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>

              {/* Requirements */}

              <details>
                <summary aria-label={"Requirements for " + lead.fullName}>
                  View
                  <ChevronDown size={14} />
                </summary>

                <div>
                  <b>Requirements</b>

                  <p>{lead.requirements}</p>
                </div>
              </details>
            </article>
          ))
        )}

        {/* Pagination */}

        <div className="hcBottom">
          Page {page} of {pages} · {total} filtered enquiries
          {(pages > 1 || page > 1) && (
            <>
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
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
    </main>
  );
}
