import LeadIntelligence from "./admin/LeadIntelligence";
import { ScanSearch } from "lucide-react";
import WebsiteInbox from "./admin/WebsiteInbox";
import { Inbox } from "lucide-react";
import Recovery from "./admin/Recovery";
import SecurityHistory from "./admin/SecurityHistory";
import Devices from "./admin/Devices";
import { allows, type Area } from "../../../shared/access";
import { TeamPanel, Summary, ClientList } from "./admin/TeamPanel";
import Notifications from "./admin/Notifications";
import { Bell } from "lucide-react";
import Finance from "./admin/Finance";
import { Wallet } from "lucide-react";
import Invoices from "./admin/Invoices";
import { Receipt } from "lucide-react";
import Projects from "./admin/Projects";
import { FolderKanban } from "lucide-react";
import { ClientDirectory } from "./admin/ClientAccount";
import LeadProfile, { priority } from "./admin/LeadProfile";
import FollowUps from "./admin/FollowUps";
import { CalendarClock } from "lucide-react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, ArrowLeft } from "lucide-react";
import FounderOverview from "./admin/FounderOverview";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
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
import "./crm.css";

export default function LeadsDashboard() {
  const [path, navigate] = useLocation();
  const profile = /^\/admin\/leads\/(new|[1-9][0-9]{0,9})\/?$/i.exec(path);
  const intelligence = /^\/admin\/intelligence\/?$/i.test(path);
  const enquiries = /^\/admin\/enquiries\/?$/i.test(path);
  const notifications = /notifications\/?$/i.test(path);
  const finance = /finance\/?$/i.test(path);
  const billing = /invoices\/?$/i.test(path);
  const projects = /^\/admin\/projects(?:\/|$)/i.test(path);
  const directory = /clients\/?$/i.test(path);
  const follow = /follow-ups\/?$/i.test(path);
  const overview = /dashboard\/?$/i.test(path);
  const [filter, setFilter] = useState<Stage | "all">("all");
  const access = trpc.auth.access.useQuery(undefined, {
    retry: false,
    refetchInterval: 30000,
    gcTime: 0,
  });
  const end = trpc.auth.logout.useMutation({
    onSuccess: () => window.location.reload(),
  });
  const role = access.data;
  const logout = () => end.mutate();
  const logoutFailed = end.isError;

  const login = trpc.auth.login.useMutation({
    onSuccess(result) {
      if (result.success) window.location.reload();
    },
  });
  if (access.isLoading) {
    return <p className="p-10">Checking access…</p>;
  }

  if (access.isError)
    return (
      <button onClick={() => access.refetch()}>
        Access unavailable · Retry
      </button>
    );
  if (!role) {
    return (
      <>
        {" "}
        <form
          className="hubLogin"
          onSubmit={(e) => {
            e.preventDefault();

            const data = new FormData(e.currentTarget);
            login.mutate({
              password: String(data.get("key")),
              code: String(data.get("code")),
            });

            e.currentTarget.reset();
          }}
        >
          <LockKeyhole size={28} />

          <h1>{overview ? "Founder overview" : "Lead dashboard"}</h1>

          <label>
            Founder password
            <input
              className="mt-2 w-full rounded border p-3"
              name="key"
              maxLength={128}
              autoComplete="current-password"
              type="password"
              required
            />
          </label>

          <label>
            Authenticator code (if enabled)
            <input
              className="mt-2 w-full rounded border p-3"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="6 digits"
            />
          </label>
          <Button disabled={login.isPending}>
            {login.isPending ? "Signing in..." : "Sign in"}
          </Button>

          {(login.isError || login.data?.success === false) && (
            <p role="alert">
              Sign-in failed. Check your password and authenticator code.
            </p>
          )}
        </form>
        <Recovery manage={false} />
      </>
    );
  }

  const area: Area = notifications
    ? "Notifications"
    : finance
      ? "Finance"
      : billing
        ? "Invoices"
        : projects
          ? "Projects"
          : directory
            ? "Clients"
            : overview
              ? "Overview"
              : "CRM";
  return (
    <div className="min-h-screen bg-background text-foreground xl:grid xl:grid-cols-[210px_minmax(0,1fr)]">
      <aside className="bg-[#063f34] px-4 py-6 text-white">
        <div className="xl:sticky xl:top-6">
          <div className="px-2 font-bold">AI Automation Hub</div>
          <p className="mb-5 px-2 text-xs text-emerald-200">Business OS</p>
          <p className="mb-3 px-2">{role}</p>
          {role === "Founder" && (
            <>
              <PasswordForm />
              <Recovery manage />
              <MfaPanel />
              <TeamPanel />
              <Devices />
              <SecurityHistory />
            </>
          )}
          <button className="mb-3 px-2 underline" onClick={logout}>
            Sign out
          </button>
          {logoutFailed && <p role="alert">Sign-out failed</p>}
          <nav
            aria-label="Admin"
            className="flex flex-wrap gap-2 text-sm xl:flex-col"
          >
            {allows(role, "Overview") && (
              <Link
                href="/admin/dashboard"
                aria-current={overview ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <LayoutDashboard size={17} /> Overview
              </Link>
            )}
            {allows(role, "CRM") && (
              <Link
                href="/admin/intelligence"
                aria-current={intelligence ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <ScanSearch size={17} /> Lead intelligence
              </Link>
            )}
            {allows(role, "CRM") && (
              <Link
                href="/admin/enquiries"
                aria-current={enquiries ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Inbox size={17} /> Website enquiries
              </Link>
            )}{" "}
            {allows(role, "CRM") && (
              <Link
                href="/admin/leads"
                onClick={() => setFilter("all")}
                aria-current={
                  !intelligence &&
                  !enquiries &&
                  !notifications &&
                  !finance &&
                  !billing &&
                  !projects &&
                  !directory &&
                  !overview &&
                  !follow
                    ? "page"
                    : undefined
                }
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Users size={17} /> Leads
              </Link>
            )}
            {allows(role, "Clients") && (
              <Link
                href="/admin/clients"
                aria-current={directory ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Users size={17} /> Clients
              </Link>
            )}
            {(allows(role, "Projects") || role === "Accountant") && (
              <Link
                href="/admin/projects"
                aria-current={projects ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <FolderKanban size={17} /> Projects
              </Link>
            )}
            {allows(role, "Notifications") && (
              <Link
                href="/admin/notifications"
                aria-current={notifications ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Bell size={17} /> Notifications
              </Link>
            )}
            {allows(role, "Finance") && (
              <Link
                href="/admin/finance"
                aria-current={finance ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Wallet size={17} /> Finance
              </Link>
            )}
            {allows(role, "Invoices") && (
              <Link
                href="/admin/invoices"
                aria-current={billing ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <Receipt size={17} /> Invoices
              </Link>
            )}
            {allows(role, "CRM") && (
              <Link
                href="/admin/follow-ups"
                aria-current={follow ? "page" : undefined}
                className="flex items-center gap-2 rounded-xl p-3 hover:bg-white/10 aria-[current=page]:bg-white/20"
              >
                <CalendarClock size={17} /> Follow-ups
              </Link>
            )}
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
        {role === "Employee" || (projects && role === "Accountant") ? (
          <Summary />
        ) : directory && role === "Project Manager" ? (
          <ClientList />
        ) : !allows(role, area) ? (
          <main className="p-8">
            <h1 className="text-2xl font-bold">{role} workspace</h1>
            <p>Choose an available module from the menu.</p>
          </main>
        ) : intelligence ? (
          <LeadIntelligence />
        ) : enquiries ? (
          <WebsiteInbox stages={stages} />
        ) : notifications ? (
          <Notifications logout={logout} logoutFailed={logoutFailed} />
        ) : finance ? (
          <Finance logout={logout} logoutFailed={logoutFailed} />
        ) : billing ? (
          <Invoices logout={logout} logoutFailed={logoutFailed} />
        ) : projects ? (
          <Projects
            key={path}
            path={path}
            logout={logout}
            logoutFailed={logoutFailed}
          />
        ) : directory ? (
          <ClientDirectory logout={logout} logoutFailed={logoutFailed} />
        ) : profile ? (
          <LeadProfile
            key={path}
            id={profile[1].toLowerCase() === "new" ? null : Number(profile[1])}
            logout={logout}
            logoutFailed={logoutFailed}
          />
        ) : follow ? (
          <FollowUps logout={logout} logoutFailed={logoutFailed} />
        ) : (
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
        )}
      </div>
    </div>
  );
}

type Stage = (typeof stages)[number];

type Source = "contact" | "consultation" | "legacy" | "manual";

const stages = [
  "new",
  "contacted",
  "qualified",
  "discovery",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "on_hold",
  "closed",
] as const;
const label = (s: string) =>
  s === "closed"
    ? "Closed (legacy)"
    : s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const sources: Record<Source, string> = {
  contact: "Contact form",
  consultation: "Consultation",
  legacy: "Earlier enquiry",
  manual: "Manual leads",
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
  const [edit, setEdit] = useState<{
    lead: Lead;
    next: Stage;
    amount: string;
    note: string;
    reason: string;
    due: string;
  } | null>(null);
  const active = list.data?.data.find((item) => item.id === edit?.lead.id);
  const stale =
    list.isError || !active || active.revision !== edit?.lead.revision;
  function show(lead: Lead, next: Stage) {
    setNotice("");
    setEdit({
      lead,
      next,
      amount: lead.dealInr ?? "",
      note: "",
      reason: lead.lossReason ?? "",
      due: lead.followUp ?? "",
    });
  }
  const history = trpc.contact.history.useQuery(edit?.lead.id ?? 1, {
    enabled: !!edit,
    retry: false,
  });
  const finalStage = !!edit && ["won", "lost", "closed"].includes(edit.next);
  const badAmount =
    !!edit?.amount && !/^\d{1,12}(?:\.\d{1,2})?$/.test(edit.amount);
  const unchanged =
    edit &&
    edit.next === edit.lead.status &&
    !edit.note.trim() &&
    edit.amount === (edit.lead.dealInr ?? "") &&
    edit.due === (edit.lead.followUp ?? "") &&
    edit.reason === (edit.lead.lossReason ?? "");
  // Update lead status
  const change = trpc.contact.setStatus.useMutation({
    retry: false,

    onMutate: () => {
      setNotice("Saving...");
    },

    onSuccess: async (row, input) => {
      setEdit(null);
      if (
        status !== "all" &&
        input.previous !== input.status &&
        list.data?.data.length === 1 &&
        page > 1
      ) {
        setPage(page - 1);
      }

      await Promise.all([
        utils.contact.getLeads.invalidate(),
        utils.contact.getStats.invalidate(),
        utils.contact.pipeline.invalidate(),
        utils.contact.history.invalidate(),
        utils.contact.followUps.invalidate(),
        utils.contact.profile.invalidate(),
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
        utils.contact.pipeline.invalidate(),
        utils.contact.history.invalidate(),
        utils.contact.followUps.invalidate(),
        utils.contact.profile.invalidate(),
      ]);
    },
  });

  const total = list.data?.total ?? 0;

  const pages = Math.max(1, Math.ceil(total / limit));

  // Refresh dashboard
  const refresh = () => {
    stats.refetch();
    if (overview) {
      void utils.contact.getLeads.invalidate();
      void utils.contact.pipeline.invalidate();
    } else void list.refetch();
  };

  // Search current page
  const rows = (list.data?.data ?? []).filter((lead) =>
    [
      lead.fullName,
      lead.industry,
      lead.acquisition,
      priority(lead.assessment),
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
            <Link
              href="/admin/leads/new"
              className="rounded-lg bg-emerald-900 px-4 py-2 text-white"
            >
              + Add lead
            </Link>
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
                    {label(s)}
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
                      <Link
                        className="font-semibold underline"
                        href={"/admin/leads/" + lead.id}
                      >
                        {lead.fullName}
                      </Link>
                      <p>
                        {priority(lead.assessment)} ·{" "}
                        {lead.industry || "Industry unknown"}
                      </p>

                      <p>
                        #{lead.id} · {lead.company || "Individual"}
                        <br />
                        {lead.dealInr !== null && "₹" + lead.dealInr}{" "}
                        {lead.followUp && " · Follow-up " + lead.followUp}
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
                    {lead.acquisition || sources[lead.source]}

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
                      <option key={s} value={s} disabled={s === "closed"}>
                        {label(s)}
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
                    <option key={s} value={s} disabled={s === "closed"}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>
              <p role="status" className="my-3 text-sm">
                {label(edit.lead.status)} → {label(edit.next)} ·{" "}
                {finalStage
                  ? "Outside open pipeline. Follow-up cleared on save."
                  : "Included in open pipeline."}
              </p>
              <fieldset
                disabled={change.isPending}
                className="grid gap-3 text-sm"
              >
                <label>
                  Estimated value (INR)
                  <input
                    className="block w-full rounded border p-2"
                    inputMode="decimal"
                    placeholder="Unknown"
                    value={edit.amount}
                    onChange={(e) =>
                      setEdit({ ...edit, amount: e.target.value })
                    }
                  />
                </label>
                {badAmount && (
                  <p role="alert">
                    Use up to 12 digits and two decimal places without commas.
                  </p>
                )}
                {!finalStage && (
                  <label>
                    Follow-up date (IST)
                    <input
                      className="block w-full rounded border p-2"
                      type="date"
                      value={edit.due}
                      onChange={(e) =>
                        setEdit({ ...edit, due: e.target.value })
                      }
                    />
                  </label>
                )}
                {edit.next === "lost" && (
                  <label>
                    Loss reason (required)
                    <input
                      required
                      maxLength={500}
                      className="block w-full rounded border p-2"
                      value={edit.reason}
                      onChange={(e) =>
                        setEdit({ ...edit, reason: e.target.value })
                      }
                    />
                  </label>
                )}
                <label>
                  Remarks
                  <textarea
                    maxLength={1000}
                    className="block w-full rounded border p-2"
                    value={edit.note}
                    onChange={(e) => setEdit({ ...edit, note: e.target.value })}
                  />
                </label>
              </fieldset>
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold">
                  Change history · latest 50
                </summary>
                {history.isError
                  ? "History unavailable"
                  : !history.data
                    ? "Loading…"
                    : !history.data.length
                      ? "No changes since the upgrade."
                      : history.data.map((h) => (
                          <div className="border-b py-3 break-words" key={h.id}>
                            <b>
                              {label(h.previous)} → {label(h.status)}
                            </b>
                            <p>
                              {new Date(h.changedAt).toLocaleString("en-IN")}
                            </p>
                            <p>
                              {h.dealInr === null
                                ? "Value unknown"
                                : "₹" + h.dealInr}{" "}
                              · {h.followUp ?? "No follow-up"}
                            </p>
                            {h.reason && <p>Lost: {h.reason}</p>}
                            <p>{h.note}</p>
                          </div>
                        ))}
              </details>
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
                change.isPending ||
                stale ||
                !!unchanged ||
                badAmount ||
                (edit.next === "lost" && !edit.reason.trim())
              }
              onClick={() =>
                change.mutate({
                  id: edit.lead.id,
                  previous: edit.lead.status,
                  status: edit.next,
                  revision: edit.lead.revision,
                  dealInr: edit.amount || null,
                  followUp: finalStage ? null : edit.due || null,
                  lossReason: edit.next === "lost" ? edit.reason.trim() : null,
                  changeNote: edit.note.trim() || null,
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

function PasswordForm() {
  const [notice, setNotice] = useState("");
  const change = trpc.auth.changePassword.useMutation();
  return (
    <details className="mb-4 rounded-xl border border-white/25 p-3 text-sm">
      <summary className="cursor-pointer">Change password</summary>
      <form
        className="mt-3 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget,
            data = new FormData(form);
          const current = String(data.get("current")),
            password = String(data.get("password"));
          if (
            password.trim().length < 15 ||
            password === current ||
            password !== data.get("confirm")
          ) {
            setNotice(
              "Choose a different password with 15–128 characters and confirm it exactly.",
            );
            return;
          }
          form.reset();
          setNotice("");
          try {
            const result = await change.mutateAsync({ current, password });
            if (result.success) {
              window.alert("Password changed. Sign in again.");
              window.location.reload();
            } else
              setNotice("Password unchanged. Check your current password.");
          } catch {
            setNotice("Could not confirm the change. Refresh before retrying.");
          } finally {
            change.reset();
          }
        }}
      >
        {(["current", "password", "confirm"] as const).map((field, i) => (
          <label key={field} className="block">
            {["Current password", "New password", "Confirm password"][i]}
            <input
              type="password"
              className="mt-1 w-full rounded bg-white p-2 text-black"
              name={field}
              required
              maxLength={128}
              autoComplete={i ? "new-password" : "current-password"}
            />
          </label>
        ))}
        <p>Use 15–128 characters. Saving signs you out.</p>
        <button
          className="rounded-lg bg-white p-2 font-semibold text-emerald-950"
          disabled={change.isPending}
        >
          Save password
        </button>
        <p role="status">{notice}</p>
      </form>
    </details>
  );
}

function MfaPanel() {
  const status = trpc.auth.mfaStatus.useQuery();
  const begin = trpc.auth.beginMfa.useMutation({ gcTime: 0 });
  const confirm = trpc.auth.confirmMfa.useMutation({ gcTime: 0 });
  const [qr, setQr] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!qr) return;
    const timer = setTimeout(() => {
      setQr("");
      setMessage("Setup expired. Start again.");
    }, 300000);
    return () => clearTimeout(timer);
  }, [qr]);
  return (
    <div className="mb-4 text-sm">
      {status.data === true ? (
        <p className="rounded-lg bg-white/10 p-3">✓ Authenticator enabled</p>
      ) : status.data === false ? (
        <button
          className="rounded-lg border border-white/30 p-3"
          onClick={(e) =>
            e.currentTarget.parentElement?.querySelector("dialog")?.showModal()
          }
        >
          Set up authenticator
        </button>
      ) : (
        <button onClick={() => status.refetch()}>
          {status.isError ? "Retry MFA status" : "Checking MFA…"}
        </button>
      )}
      <dialog
        className="m-auto w-[min(92vw,26rem)] rounded-2xl bg-white p-6 text-slate-900 backdrop:bg-black/60"
        onClose={(e) => {
          setQr("");
          setMessage("");
          e.currentTarget.querySelector("form")?.reset();
        }}
      >
        <h2 className="text-xl font-bold">Two-step sign-in</h2>
        <form
          key={qr ? "verify" : "start"}
          className="mt-4 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              dialog = form.closest("dialog");
            const value = String(new FormData(form).get("value"));
            form.reset();
            setMessage("");
            try {
              if (!qr) {
                const image = await begin.mutateAsync(value);
                if (dialog?.open && image) setQr(image);
                else
                  setMessage(
                    "Setup unavailable. Check your password and refresh.",
                  );
              } else {
                const result = await confirm.mutateAsync(value);
                if (result.success) {
                  window.alert(
                    "Authenticator enabled. Wait for a fresh code and sign in again.",
                  );
                  window.location.reload();
                } else
                  setMessage(
                    "Check the code and device time. Restart if expired.",
                  );
              }
            } catch {
              setMessage(
                "Could not confirm. Refresh and check the setup status.",
              );
            } finally {
              begin.reset();
              confirm.reset();
            }
          }}
        >
          {qr ? (
            <>
              <p>
                In Google Authenticator, tap + and scan this QR within five
                minutes. Keep it private.
              </p>
              <img
                className="mx-auto w-full max-w-80"
                alt="Private authenticator setup QR"
                src={qr}
              />
              <label>
                6-digit code
                <input
                  className="block w-full rounded-lg border p-3"
                  name="value"
                  required
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                />
              </label>
            </>
          ) : (
            <>
              <p>
                Use a trusted device. Confirm you have a secure authenticator
                backup before enabling. This version has no recovery codes or
                self-service reset.
              </p>
              <label>
                Current founder password
                <input
                  className="block w-full rounded-lg border p-3"
                  type="password"
                  name="value"
                  autoComplete="current-password"
                  required
                  maxLength={128}
                />
              </label>
            </>
          )}
          <p role="alert">{message}</p>
          <button
            disabled={begin.isPending || confirm.isPending}
            className="rounded-lg bg-emerald-900 px-4 py-3 text-white"
          >
            {qr ? "Verify and sign out" : "Generate QR"}
          </button>
          <button
            type="button"
            className="ml-4"
            disabled={begin.isPending || confirm.isPending}
            onClick={(e) => e.currentTarget.closest("dialog")?.close()}
          >
            Close
          </button>
        </form>
      </dialog>
    </div>
  );
}
