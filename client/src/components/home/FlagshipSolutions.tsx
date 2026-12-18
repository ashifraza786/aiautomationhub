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
import "./flagship.css";

export const cases = [
  {
    id: "reception",
    icon: PhoneCall,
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
export default function FlagshipSolutions() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    function jump() {
      const i = cases.findIndex((c) => location.hash === "#solution-" + c.id);
      if (i >= 0) setActive(i);
      if (i >= 0 || location.hash === "#flagship")
        requestAnimationFrame(() =>
          document
            .getElementById(location.hash.slice(1))
            ?.scrollIntoView({ block: "start" }),
        );
    }
    jump();
    window.addEventListener("hashchange", jump);
    return () => window.removeEventListener("hashchange", jump);
  }, []);
  return (
    <section id="flagship" aria-labelledby="fs-title">
      <div className="fs-inner">
        <small>Flagship solutions</small>
        <h2 id="fs-title">
          How automation works <em>in practice.</em>
        </h2>
        {cases.map(
          (
            {
              id,
              icon: Icon,
              name,
              goal,
              description,
              source,
              metric,
              sample,
              events,
            },
            i,
          ) => {
            const open = i === active;
            return (
              <article key={id} id={"solution-" + id}>
                <h3>
                  <button
                    type="button"
                    id={"fs-" + id}
                    aria-expanded={open}
                    aria-controls={"fs-panel-" + id}
                    onClick={(e) => {
                      const button = e.currentTarget;
                      setActive(open ? -1 : i);
                      const url = new URL(location.href);
                      url.hash = open ? "flagship" : "solution-" + id;
                      history.replaceState(history.state, "", url);
                      if (!open)
                        requestAnimationFrame(() => {
                          if (button.getBoundingClientRect().top < 115)
                            button.scrollIntoView({ block: "start" });
                        });
                    }}
                  >
                    <span>0{i + 1}</span>
                    <Icon aria-hidden="true" size={22} />
                    {name}
                    {open ? <Minus /> : <Plus />}
                  </button>
                </h3>
                <div
                  className="fs-panel"
                  id={"fs-panel-" + id}
                  role="region"
                  aria-labelledby={"fs-" + id}
                  hidden={!open}
                >
                  <div>
                    <h4>{goal}</h4>
                    <p>{description}</p>
                    <dl>
                      <dt>What connects</dt>
                      <dd>{source}</dd>
                      <dt>What to measure</dt>
                      <dd>{metric}</dd>
                    </dl>
                    <a href={"/solutions/" + id}>
                      View workflow <ArrowUpRight size={17} />
                    </a>
                    <a
                      href={"/start-project?topic=" + encodeURIComponent(name)}
                    >
                      Discuss this solution <ArrowUpRight size={17} />
                    </a>
                  </div>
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
          },
        )}
      </div>
    </section>
  );
}
