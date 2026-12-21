import { ServiceFAQ, serviceCopy } from "./ServiceFAQ";

import { ArrowUpRight, Radio, ChartColumn, Compass } from "lucide-react";

import { useState } from "react";
import { cases } from "../components/home/FlagshipSolutions";

import "./Offering.css";

/* ========================================
   LOCAL SERVICE ASSETS
======================================== */

const SERVICE_ASSETS: Record<string, string> = {
  "ai-iot": "/images/icons/iot.svg",
  analytics: "/images/icons/analytics.svg",
  consulting: "/images/icons/consulting.svg",
};

/* ========================================
   SERVICE CONFIGURATION
======================================== */

const services = [
  {
    id: "ai-iot",
    name: "AI & IoT Integration",
    icon: Radio,

    goal: "Catch equipment issues between inspections.",

    description:
      "Connect compatible sensors to your maintenance queue. Start with one asset and agree which readings need a technician’s attention.",

    source: "Sensor gateway, equipment register and work orders",

    metric: "Time from a confirmed alert to inspection",

    sample: "Cold storage temperature",

    events: [
      ["Read", "A sensor reports a temperature outside the agreed range."],
      [
        "Verify",
        "Check the next reading and the door status before raising an alert.",
      ],
      [
        "Assign",
        "Route the inspection to the shift lead and record the outcome.",
      ],
    ],
  },

  {
    id: "analytics",
    name: "Data Analytics & BI",
    icon: ChartColumn,

    goal: "See why sales and cash totals differ.",

    description:
      "Build a reporting view around a decision your team makes each week. Agree on definitions and reconcile a sample before connecting more sources.",

    source: "Invoices, payment records and returns",

    metric: "Unmatched transactions at close",

    sample: "Weekly reconciliation",

    events: [
      ["Match", "Link receipts to invoices using order IDs."],
      [
        "Explain",
        "Separate refunds and delayed settlements from missing payments.",
      ],
      [
        "Review",
        "Give finance a list of exceptions with links to the original records.",
      ],
    ],
  },

  {
    id: "consulting",
    name: "Technology Consulting",
    icon: Compass,

    goal: "Decide what to fix before buying software.",

    description:
      "Walk through one process with the people who run it. Compare changes to your existing tools with integration and custom development options.",

    source: "Process notes, tool access and sample records",

    metric: "Manual handoffs per completed order",

    sample: "Order review workshop",

    events: [
      ["Map", "Trace an order from the first message to dispatch."],
      ["Compare", "Estimate effort, cost and risk for each option."],
      ["Pilot", "Choose one change, an owner and a test for success."],
    ],
  },
];

/* ========================================
   COMBINED SERVICES & SOLUTIONS
======================================== */

export const offerings = [...services, ...cases].map((item) => ({
  ...item,

  path:
    (services.some((s) => s.id === item.id) ? "/services/" : "/solutions/") +
    item.id,
}));

type OfferingItem = (typeof offerings)[number];

/* ========================================
   REUSABLE LOCAL SERVICE ICON

   Uses local SVG when available.
   Preserves existing Lucide icon as fallback.
======================================== */

interface ServiceIconProps {
  item: OfferingItem;
  size?: "small" | "large";
}

function ServiceIcon({ item, size = "large" }: ServiceIconProps) {
  const [failedAsset, setFailedAsset] = useState<string | null>(null);

  const Icon = item.icon;
  const asset = SERVICE_ASSETS[item.id];

  const isSmall = size === "small";
  const imageSize = isSmall ? 28 : 40;

  return (
    <span
      aria-hidden="true"
      className={`
        inline-flex shrink-0
        items-center justify-center
        overflow-hidden
        rounded-2xl
        border border-[#DDD6CA]
        bg-white
        text-primary
        transition-transform duration-300
        motion-safe:group-hover:scale-105
        ${isSmall ? "h-11 w-11" : "h-16 w-16"}
      `}
    >
      {asset && failedAsset !== asset ? (
        <img
          src={asset}
          alt=""
          width={imageSize}
          height={imageSize}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedAsset(asset)}
          className={`
            block object-contain object-center
            ${isSmall ? "h-7 w-7" : "h-10 w-10"}
          `}
        />
      ) : (
        <Icon size={imageSize} strokeWidth={1.6} className="shrink-0" />
      )}
    </span>
  );
}

/* ========================================
   SERVICES & SOLUTIONS DIRECTORY
======================================== */

export function Directory() {
  return (
    <div className="container py-12">
      {["Solutions", "Services"].map((group, i) => (
        <section className="mb-12" key={group}>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            {group}
          </p>

          <h2 className="my-5 text-3xl sm:text-4xl">
            {i
              ? "Connect equipment, interpret data or plan a change"
              : "Which problem do you want to solve?"}
          </h2>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {offerings
              .filter((item) => item.path.startsWith("/" + group.toLowerCase()))
              .map((item) => (
                <a
                  href={item.path}
                  key={item.path}
                  className="
                      group rounded-2xl
                      border border-[#DDD6CA]
                      bg-white p-6
                      transition-all duration-300
                      hover:border-primary
                      motion-safe:hover:-translate-y-1
                      hover:shadow-md
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-primary
                      focus-visible:ring-offset-2
                    "
                >
                  {/* Service icon */}

                  <div className="flex items-start justify-between text-primary">
                    <ServiceIcon item={item} />

                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="
                          transition-transform
                          duration-300
                          motion-safe:group-hover:-translate-y-1
                          motion-safe:group-hover:translate-x-1
                        "
                    />
                  </div>

                  {/* Service name */}

                  <h3 className="my-3 text-2xl">{item.name}</h3>

                  {/* Business objective */}

                  <p className="text-sm leading-6 text-muted-foreground">
                    {item.goal}
                  </p>
                </a>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ========================================
   INDIVIDUAL OFFERING PAGE
======================================== */

export default function Offering({ item }: { item: OfferingItem }) {
  const { name, goal, description, events, source, metric, sample } = item;

  const copy = serviceCopy[item.id];

  return (
    <main className="offering">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-10 lg:py-24">
        {/* ========================================
            BACK NAVIGATION
        ======================================== */}

        <a href="/solutions" className="text-sm font-semibold text-primary">
          ← All services and solutions
        </a>

        {/* ========================================
            HERO SECTION
        ======================================== */}

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.12fr_1fr]">
          {/* Left content */}

          <div className="min-w-0">
            <div className="flex items-center gap-3 text-sm font-bold text-primary">
              <ServiceIcon item={item} size="small" />

              <span>{name}</span>
            </div>

            <h1 className="my-6">{copy?.title ?? goal}</h1>

            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              {copy?.desc ?? description}
            </p>

            <a
              className="
                group mt-8 inline-flex
                items-center gap-3
                bg-primary px-5 py-4
                text-sm font-bold text-white
                transition-all duration-300
                hover:brightness-90
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-primary
                focus-visible:ring-offset-2
              "
              href={"/start-project?topic=" + encodeURIComponent(name)}
            >
              {copy?.cta ?? "Request a free consultation"}

              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="
                  transition-transform
                  duration-300
                  motion-safe:group-hover:-translate-y-0.5
                  motion-safe:group-hover:translate-x-0.5
                "
              />
            </a>
          </div>

          {/* ========================================
              ILLUSTRATIVE WORKFLOW
          ======================================== */}

          <section className="rounded-3xl border bg-[#F6E9DE] p-5 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Illustrative workflow
            </p>

            <h2 className="my-5 text-3xl">{sample}</h2>

            <ol className="space-y-3">
              {events.map(([label, text]) => (
                <li
                  key={label}
                  className="rounded-2xl border bg-white p-5 text-sm leading-6"
                >
                  <strong className="block text-primary">{label}</strong>

                  {text}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* ========================================
            REQUIREMENTS & BUSINESS METRICS
        ======================================== */}

        <dl className="mt-16 grid gap-8 border-t pt-8 sm:grid-cols-2">
          {[
            ["What we need", source],
            ["What to measure", metric],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-bold uppercase tracking-widest text-primary">
                {k}
              </dt>

              <dd className="mt-2 text-lg">{v}</dd>
            </div>
          ))}
        </dl>

        {/* ========================================
            PILOT MEASUREMENT
        ======================================== */}

        {copy?.pilot && (
          <section className="mt-10 rounded-2xl border border-border bg-white p-6 sm:p-9">
            <h2 className="text-3xl">How to measure the pilot</h2>

            <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
              {copy.pilot}
            </p>
          </section>
        )}
      </div>

      {/* Existing service FAQ */}

      {copy && <ServiceFAQ service={item.id} />}
    </main>
  );
}
