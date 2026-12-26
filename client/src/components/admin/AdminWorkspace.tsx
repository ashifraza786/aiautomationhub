import { lazy, Suspense, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { ArrowLeft, LayoutDashboard, Users } from "lucide-react";
import FounderOverview, { type Opportunity } from "./FounderOverview";
const Leads = lazy(() => import("../../pages/LeadsDashboard"));
const Missing = lazy(() => import("../../pages/NotFound"));
function Preview() {
  const [stage, select] = useState("");

  const today = new Date().toLocaleDateString("sv-SE");

  const rows: (Opportunity & {
    company: string;
  })[] = [
    {
      company: "Orbit Labs",
      stage: "New",
      valuePaise: 8500000,
      nextDue: today,
    },
    {
      company: "Nova Health",
      stage: "Discovery",
      valuePaise: null,
      nextDue: null,
    },
    {
      company: "Vertex Studio",
      stage: "Proposal",
      valuePaise: 12000000,
      nextDue: today,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <p className="rounded-xl bg-amber-100 p-3 text-sm text-amber-950">
        Development preview · Fictional opportunities
      </p>

      <FounderOverview rows={rows} today={today} onStage={select} />

      {stage && (
        <section aria-live="polite" className="rounded-xl border p-5">
          <button className="float-right underline" onClick={() => select("")}>
            Clear
          </button>

          <h2 className="font-semibold">{stage}</h2>

          {rows
            .filter((row) => row.stage === stage)
            .map((row) => (
              <p key={row.company}>{row.company}</p>
            ))}
        </section>
      )}
    </div>
  );
}

export default function AdminWorkspace() {
  const [path] = useLocation();

  const current = path.toLowerCase().replace(/\/$/, "");

  const links = [
    {
      href: "/admin",
      title: "Leads",
      Icon: Users,
    },

    ...(import.meta.env.DEV
      ? [
          {
            href: "/admin/dashboard",
            title: "Overview",
            Icon: LayoutDashboard,
          },
        ]
      : []),
  ];

  return (
    <div
      className="
        min-h-screen
        bg-background
        text-foreground
        lg:grid
        lg:grid-cols-[220px_minmax(0,1fr)]
      "
    >
      {/* Admin Sidebar */}

      <aside className="border-b p-5 lg:border-r">
        <h1 className="font-bold">AI Automation Hub</h1>

        <p className="mb-6 text-sm text-muted-foreground">Business OS</p>

        <nav aria-label="Admin" className="flex flex-wrap gap-2 lg:flex-col">
          {links.map(({ href, title, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={
                current === href ||
                (href === "/admin" && current === "/admin/leads")
                  ? "page"
                  : undefined
              }
              className="
                flex items-center gap-2
                rounded-lg p-3 text-sm
                hover:bg-muted
                aria-[current=page]:bg-orange-100
                aria-[current=page]:text-orange-900
              "
            >
              <Icon size={17} />

              {title}
            </Link>
          ))}

          <Link href="/" className="flex items-center gap-2 p-3 text-sm">
            <ArrowLeft size={17} />
            Website
          </Link>
        </nav>
      </aside>

      {/* Admin Content */}

      <div className="min-w-0">
        <Suspense
          fallback={
            <p role="status" className="p-6">
              Loading…
            </p>
          }
        >
          <Switch>
            <Route path="/admin" component={Leads} />

            <Route path="/admin/leads" component={Leads} />

            {import.meta.env.DEV && (
              <Route path="/admin/dashboard" component={Preview} />
            )}

            <Route component={Missing} />
          </Switch>
        </Suspense>
      </div>
    </div>
  );
}
