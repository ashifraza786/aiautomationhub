import "./why.css";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Check,
  Workflow,
  Globe2,
  Layers3,
  RefreshCw,
  Sparkles,
  WandSparkles,
} from "lucide-react";

const journey = [
  {
    number: "01",
    eyebrow: "Scope",
    title: "Start with one costly delay.",
    description:
      "If quotes take days to reach customers, we trace a recent request from the inbox to the sales desk. The first change might be as simple as routing each request to an owner.",
    outcome: "Agree on a pilot and a baseline for quote turnaround time.",
    flow: ["New enquiry", "Assign owner", "Track reply"],
    icon: Workflow,
  },
  {
    number: "02",
    eyebrow: "Compatibility",
    title: "Keep the tools your team knows.",
    description:
      "We check how your current systems share data before recommending a replacement. For example, a website enquiry can create a record in the CRM your sales team already uses.",
    outcome: "Know which tools can stay and where an integration is needed.",
    flow: ["Web form", "Check details", "Update CRM"],
    icon: Globe2,
  },
  {
    number: "03",
    eyebrow: "Control",
    title: "Keep people in charge of exceptions.",
    description:
      "You decide which actions need approval. A routine invoice reminder can go out automatically, while a disputed balance goes to a member of your accounts team.",
    outcome:
      "Set clear approval rules and name the person who handles exceptions.",
    flow: ["Check balance", "Flag dispute", "Team review"],
    icon: Blocks,
  },
  {
    number: "04",
    eyebrow: "Accountability",
    title: "Choose a result you can measure.",
    description:
      "We agree on a measure with you before building. For a booking pilot, compare the share of missed calls that lead to appointments before and after the change.",
    outcome: "Use the same measure to decide whether to expand the pilot.",
    flow: ["Baseline", "Pilot", "Compare"],
    icon: Sparkles,
  },
];
const services = [
  {
    name: "Automation",
    label: "Avoid duplicate reminders",
    description:
      "Check the latest payment record before sending a reminder. If the customer has paid, stop the message.",
    steps: ["Due invoice", "Check ledger", "Send or skip"],
    icon: RefreshCw,
  },
  {
    name: "Custom Software",
    label: "Give every repair a clear owner",
    description:
      "A repair request stays visible to the service desk until a technician records the fix and the customer confirms it.",
    steps: ["Log issue", "Assign repair", "Confirm fix"],
    icon: Layers3,
  },
  {
    name: "ERP Systems",
    label: "Check delivery promises",
    description:
      "Show sales staff the quantity available after existing reservations so they can offer a realistic delivery date.",
    steps: ["Stock count", "Reservations", "Delivery date"],
    icon: Blocks,
  },
  {
    name: "Websites",
    label: "Help customers book directly",
    description:
      "Show available times on the service page and confirm the slot only after the calendar accepts the booking.",
    steps: ["Pick service", "Choose time", "Confirm"],
    icon: Globe2,
  },
  {
    name: "Integrations",
    label: "Keep customer records consistent",
    description:
      "Match each incoming order to a customer ID. Send uncertain matches to a person before creating another record.",
    steps: ["New order", "Match ID", "Sync or flag"],
    icon: Workflow,
  },
  {
    name: "AI Solutions",
    label: "Keep sensitive replies under review",
    description:
      "An assistant can draft answers from approved policy documents. A team member checks refund requests before replying.",
    steps: ["Read request", "Draft reply", "Staff review"],
    icon: WandSparkles,
  },
];
function SystemDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="reason-flow">
      {steps.map((step, index) => (
        <div key={step} className="flex min-w-0 items-center gap-2">
          <div className="flex min-h-[74px] w-full flex-col items-center gap-2 text-center rounded-xl border border-[#DDD6CA] bg-white p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F6E9DE] text-xs font-semibold text-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-sm font-medium leading-5 text-foreground">
              {step}
            </span>
          </div>
          {index < steps.length - 1 && (
            <ArrowRight
              className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block"
              aria-hidden="true"
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function WhyAIHub() {
  const [activeJourney, setActiveJourney] = useState(0);
  const [activeService, setActiveService] = useState("Automation");
  const reduceMotion = useReducedMotion();

  const active = journey[activeJourney];
  const selectedService =
    services.find((service) => service.name === activeService) ?? services[0];

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section
      id="why-ai-automationhub"
      aria-labelledby="why-ai-automationhub-heading"
      className="reason-editorial"
    >
      {/* SECTION ONE — THE APPROACH */}
      <div className="reason-paper">
        <div className="reason-container">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={transition}
            className="reason-intro"
          >
            <div className="reason-meta">
              <span>WHY CHOOSE AI AUTOMATION HUB</span>
            </div>

            <div className="reason-hero-copy">
              <h2 id="why-ai-automationhub-heading">
                Your project.
                <br />
                <span>Your call on what matters.</span>
              </h2>
              <div className="reason-intro-aside">
                <ArrowDownRight size={22} strokeWidth={1.5} />
                <p>
                  You choose the priorities, the tools worth keeping and the
                  decisions that need a human check.
                </p>
              </div>
            </div>
          </motion.div>

          <div className="reason-journey">
            <div className="reason-journey-list" aria-label="Our approach">
              {journey.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeJourney === index;

                return (
                  <button
                    key={item.number}
                    type="button"
                    aria-controls="reason-detail"
                    aria-pressed={isActive}
                    onClick={() => setActiveJourney(index)}
                    className={`reason-journey-item ${
                      isActive ? "is-active" : ""
                    }`}
                  >
                    <span className="reason-journey-number">{item.number}</span>
                    <span className="reason-journey-icon">
                      <Icon size={19} strokeWidth={1.6} />
                    </span>
                    <span className="reason-journey-title">
                      <span>{item.eyebrow}</span>
                      <strong>{item.title}</strong>
                    </span>
                    <ArrowUpRight
                      className="reason-journey-arrow"
                      size={19}
                      strokeWidth={1.6}
                    />
                  </button>
                );
              })}
            </div>

            <motion.div
              key={active.number}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition}
              className="reason-story-panel"
              id="reason-detail"
              aria-live="polite"
            >
              <div className="reason-story-top">
                <span>Example decision</span>
                <span>{active.number} / 04</span>
              </div>

              <div className="reason-story-body">
                <p className="reason-story-kicker">{active.eyebrow}</p>
                <h3>{active.title}</h3>
                <p className="reason-story-description">{active.description}</p>
              </div>

              <SystemDiagram steps={active.flow} />

              <div className="reason-outcome">
                <span className="reason-check">
                  <Check size={15} />
                </span>
                <span>
                  <small>What you decide</small>
                  <strong>{active.outcome}</strong>
                </span>
              </div>
            </motion.div>
          </div>

          <div className="reason-paper-footer">
            <a href="#process">
              See how we work <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>

      {/* SECTION TWO — EXPLORE THE SYSTEMS */}
      <div className="reason-lime">
        <div className="reason-container">
          <div className="reason-lime-heading">
            <p className="reason-lime-eyebrow">EXAMPLES BY SERVICE</p>
            <h2>
              What that looks like <span>in practice.</span>
            </h2>
          </div>

          <div
            className="reason-service-pills"
            aria-label="Explore our solutions"
          >
            {services.map((service) => (
              <button
                type="button"
                key={service.name}
                aria-controls="reason-demo"
                aria-pressed={activeService === service.name}
                onClick={() => setActiveService(service.name)}
                className={`reason-service-pill ${
                  activeService === service.name ? "is-active" : ""
                }`}
              >
                {service.name}
                {activeService === service.name && <ArrowUpRight size={15} />}
              </button>
            ))}
          </div>

          <motion.div
            key={selectedService.name}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition}
            className="reason-service-panel"
            id="reason-demo"
            aria-live="polite"
          >
            <div className="reason-service-copy">
              <div className="reason-service-icon">
                <selectedService.icon size={23} strokeWidth={1.6} />
              </div>
              <p className="reason-service-label">{selectedService.name}</p>
              <h3>{selectedService.label}</h3>
              <p className="reason-service-description">
                {selectedService.description}
              </p>
              <a href="/start-project" className="reason-service-link">
                Discuss your project <ArrowRight size={16} />
              </a>
            </div>

            <div className="reason-service-visual">
              <SystemDiagram steps={selectedService.steps} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
