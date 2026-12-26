import { useEffect, useState } from "react";

import {
  PhoneCall,
  Receipt,
  ShieldCheck,
  Zap,
  Boxes,
  Plus,
  Minus,
  ArrowUpRight,
} from "lucide-react";
import { solutionAssets } from "@/data/iconAssets";
import "./flagship.css";

/* ========================================
   FLAGSHIP PRODUCT CONFIGURATION
======================================== */

export const cases = [
  {
    id: "reception",
    icon: PhoneCall,
    logo: "/images/icons/Ai Receptionist.svg",
    name: "AI Revenue Recovery & Receptionist",
    goal: "Give callers a way to book after hours.",
    description:
      "An AI receptionist can answer routine questions, check your calendar and offer free slots. It passes unusual requests to your team with a short summary.",
    source: "Phone system and booking calendar",
    metric: "Missed calls that lead to bookings",
    sample: "Appointment request",
    events: [
      ["6:12 pm", "A caller asks for a Saturday visit."],
      ["6:13 pm", "The receptionist offers two available times."],
      [
        "6:14 pm",
        "The caller selects 10 am. The calendar confirms the booking.",
      ],
    ],
  },

  {
    id: "payments",
    icon: Receipt,
    logo: "/images/icons/payment-recovery.svg",
    name: "Smart Payment Recovery",
    goal: "Follow up on the balance that’s actually due.",
    description:
      "Match payments to invoices before sending a reminder. If a customer disputes a charge, reminders pause while your accounts team reviews the issue.",
    source: "Invoices, payment records and dispute status",

    metric: "Time from due date to payment",

    sample: "Partially paid invoice",

    events: [
      ["Invoice", "₹12,000 was due on Monday."],
      ["Payment", "The ledger shows ₹9,000 received."],
      ["Reminder", "The customer receives a link to pay the remaining ₹3,000."],
    ],
  },

  {
    id: "access",

    icon: ShieldCheck,

    logo: "/images/icons/business-monitoring.svg",

    name: "Smart Business Monitoring",

    goal: "Help managers check unexpected activity.",

    description:
      "Compare access events with approved shifts and exceptions. Route an alert to the duty manager, who can confirm authorised entry or escalate it.",

    source: "Door sensors, shift roster and access rules",

    metric: "Time to acknowledge an alert",

    sample: "Warehouse entry",

    events: [
      ["10:15 pm", "The loading bay door opens after closing."],
      ["10:16 pm", "No delivery or shift is listed."],
      [
        "10:18 pm",
        "The duty manager verifies a late delivery and records the reason.",
      ],
    ],
  },

  {
    id: "energy",

    icon: Zap,

    logo: "/images/icons/energy-monitoring.svg",

    name: "Smart Energy & Equipment Monitoring",

    goal: "Find equipment that keeps running after shutdown.",

    description:
      "Track power use against each machine’s idle limit. A sustained spike creates a maintenance task so a technician can inspect the machine before taking action.",

    source: "Meter readings, equipment IDs and operating hours",

    metric: "Energy used outside scheduled hours",

    sample: "Packaging line",

    events: [
      ["6:00 pm", "The shift ends. The idle limit is 2 kW."],
      ["6:15 pm", "The line is still drawing 6 kW."],
      ["Review", "Maintenance receives the machine ID and power history."],
    ],
  },

  {
    id: "inventory",

    icon: Boxes,

    logo: "/images/icons/inventory-management.svg",

    name: "Intelligent Inventory & Profit Protection",

    goal: "Reorder with incoming stock in mind.",

    description:
      "Compare sales demand with usable stock and confirmed deliveries. Flag expiring batches and let the buyer approve a suggested quantity before placing an order.",

    source: "Stock levels, expiry dates and purchase orders",

    metric: "Stockouts and the value of expired goods",

    sample: "Weekly stock review",

    events: [
      ["Demand", "The store expects to sell 80 units."],
      ["Supply", "35 usable units are on hand and 20 more are due."],
      ["Approval", "The buyer reviews a suggested order for the 25-unit gap."],
    ],
  },
];

/* ========================================
   PRODUCT TYPE
======================================== */

type FlagshipCase = (typeof cases)[number];

/* ========================================
   REUSABLE PRODUCT ICON

   Local SVG with Lucide fallback.
======================================== */

export function FlagshipIcon({ item }: { item: FlagshipCase }) {
  const [failedAsset, setFailedAsset] = useState<string | null>(null);

  const Icon = item.icon;

  return (
    <span className="fs-product-icon" aria-hidden="true">
      {failedAsset !== item.logo ? (
        <img
          src={item.logo}
          alt=""
          width={30}
          height={30}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedAsset(item.logo)}
        />
      ) : (
        <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
      )}
    </span>
  );
}

/* ========================================
   MAIN FLAGSHIP COMPONENT
======================================== */

export default function FlagshipSolutions() {
  const [active, setActive] = useState(0);

  /* ========================================
     HASH NAVIGATION
  ======================================== */

  useEffect(() => {
    let frame = 0;

    function jump() {
      const hash = window.location.hash;

      const i = cases.findIndex((item) => hash === "#solution-" + item.id);

      if (i >= 0) {
        setActive(i);
      }

      if (i >= 0 || hash === "#flagship") {
        cancelAnimationFrame(frame);

        frame = requestAnimationFrame(() => {
          document.getElementById(hash.slice(1))?.scrollIntoView({
            block: "start",
          });
        });
      }
    }

    jump();

    window.addEventListener("hashchange", jump);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener("hashchange", jump);
    };
  }, []);

  return (
    <section id="flagship" aria-labelledby="fs-title">
      <div className="fs-inner">
        {/* ========================================
            SECTION HEADER
        ======================================== */}

        <small>Flagship solutions</small>

        <h2 id="fs-title">
          How automation works <em>in practice.</em>
        </h2>

        {/* ========================================
            PRODUCT ACCORDION
        ======================================== */}

        {cases.map((item, i) => {
          const {
            id,
            name,
            goal,
            description,
            source,
            metric,
            sample,
            events,
          } = item;

          const open = i === active;

          return (
            <article key={id} id={"solution-" + id}>
              {/* PRODUCT HEADER */}

              <h3>
                <button
                  type="button"
                  id={"fs-" + id}
                  aria-expanded={open}
                  aria-controls={"fs-panel-" + id}
                  onClick={(event) => {
                    const button = event.currentTarget;

                    setActive(open ? -1 : i);

                    const url = new URL(window.location.href);

                    url.hash = open ? "flagship" : "solution-" + id;

                    window.history.replaceState(window.history.state, "", url);

                    if (!open) {
                      requestAnimationFrame(() => {
                        if (button.getBoundingClientRect().top < 115) {
                          button.scrollIntoView({
                            block: "start",
                          });
                        }
                      });
                    }
                  }}
                >
                  {/* Product number */}

                  <span>{String(i + 1).padStart(2, "0")}</span>

                  {/* Professional local SVG */}

                  <FlagshipIcon item={item} />

                  {/* Product name */}

                  {name}

                  {/* Expand / Collapse */}

                  {open ? (
                    <Minus aria-hidden="true" />
                  ) : (
                    <Plus aria-hidden="true" />
                  )}
                </button>
              </h3>

              {/* ========================================
                  EXPANDED PRODUCT CONTENT
              ======================================== */}

              <div
                className="fs-panel"
                id={"fs-panel-" + id}
                role="region"
                aria-labelledby={"fs-" + id}
                hidden={!open}
              >
                {/* LEFT — BUSINESS SOLUTION */}

                <div>
                  <h4>{goal}</h4>
                  <p>{description}</p>
                  <dl>
                    <dt>What connects</dt>
                    <dd>{source}</dd>

                    <dt>What to measure</dt>

                    <dd>{metric}</dd>
                  </dl>
                  {/* Consolidated solution page */}
                  {window.location.pathname !== "/solutions" && (
                    <a href={"/solutions#solution-" + id}>
                      Explore solution
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  )}

                  {/* Project consultation */}

                  <a href={"/start-project?topic=" + encodeURIComponent(name)}>
                    Discuss this solution
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </div>

                {/* RIGHT — ILLUSTRATIVE WORKFLOW */}

                <div className="fs-sample">
                  <small>Illustrative example</small>

                  <h4>{sample}</h4>

                  <ol>
                    {events.map(([label, text]) => (
                      <li key={label}>
                        <b>{label}</b>

                        {text}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
