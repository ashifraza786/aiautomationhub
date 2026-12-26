import { useState } from "react";

import { ArrowRight, Check, X } from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";

import ServiceImage from "@/components/shared/ServiceImage";
import {
  serviceAssets,
  solutionAssets,
  appAssets,
  contactAssets,
} from "@/data/iconAssets";

import "./problems.css";

const C = {
  ivory: "#FAF6EF",
  sage: "#F6E9DE",
  green: "#B83E18",
  charcoal: "#242524",
  gray: "#54534F",
  white: "#FFFFFF",
  border: "#DDD6CA",
};

const beforeItems = [
  {
    id: "reception",
    image: solutionAssets.reception,
    label: "Missed calls & enquiries",
    description:
      "Potential customers leave when your team cannot respond in time.",
    impact: "Missed sales opportunities and delayed customer follow-ups.",
    title: "AI Receptionist & Lead Recovery",
    steps: [
      ["Phone", "Missed call"],
      ["Calendar", "Open slots"],
      ["Match", "Check availability"],
      ["Reply", "Offer times"],
      ["CRM", "Log enquiry"],
    ],
    result:
      "The caller receives a booking link. If additional assistance is needed, a callback task is assigned to the reception team.",
    value: "Recover more enquiries and reduce manual follow-up work.",
    metric: "Enquiry-to-booking rate",
  },
  {
    id: "payments",
    image: solutionAssets.payments,
    label: "Delayed customer payments",
    description:
      "Unpaid invoices and manual payment follow-ups consume staff time.",
    impact: "Cash flow pressure and unnecessary administrative work.",
    title: "Smart Payment Recovery",
    steps: [
      ["Invoice", "Due date"],
      ["Ledger", "Payments"],
      ["Verify", "Check balance"],
      ["Reminder", "Unpaid only"],
      ["Review", "Disputes"],
    ],
    result:
      "Payment reminders are sent only when an outstanding balance remains. Disputed invoices are assigned to the accounts team.",
    value: "Improve payment visibility and reduce repetitive collection work.",
    metric: "Overdue invoice balance",
  },
  {
    id: "access",
    image: solutionAssets.access,
    label: "Unnoticed security incidents",
    description: "Unexpected access or after-hours activity may go unnoticed.",
    impact: "Delayed incident response and increased operational risk.",
    title: "Smart Business Monitoring",
    steps: [
      ["Door", "Entry time"],
      ["Roster", "Shift times"],
      ["Compare", "Check access"],
      ["Alert", "Duty lead"],
      ["Log", "Entry details"],
    ],
    result:
      "When an entry falls outside the approved schedule, the responsible manager receives an alert containing the location and time.",
    value:
      "Improve operational visibility and support faster incident response.",
    metric: "Incident response time",
  },
  {
    id: "energy",
    image: solutionAssets.energy,
    label: "Unnecessary energy consumption",
    description:
      "Equipment continues consuming electricity outside operating hours.",
    impact: "Avoidable electricity expenses and inefficient equipment usage.",
    title: "Energy & Equipment Monitoring",
    steps: [
      ["Meter", "Power use"],
      ["Hours", "Shift ends"],
      ["Detect", "Check idle load"],
      ["Notify", "Site team"],
      ["Ticket", "Inspect unit"],
    ],
    result:
      "When energy consumption remains above the configured idle limit, the maintenance team receives a ticket identifying the equipment.",
    value: "Identify avoidable energy consumption and prioritize maintenance.",
    metric: "After-hours energy usage (kWh)",
  },
  {
    id: "inventory",
    image: solutionAssets.inventory,
    label: "Stock shortages & inventory gaps",
    description:
      "High-demand products run out before replacement stock arrives.",
    impact: "Lost sales, delayed orders and dissatisfied customers.",
    title: "Inventory & Profit Protection",
    steps: [
      ["Stock", "Units left"],
      ["Orders", "Due dates"],
      ["Forecast", "Check demand"],
      ["Flag", "Stock gap"],
      ["Buyer", "Review order"],
    ],
    result:
      "The purchasing team receives a suggested reorder quantity based on available stock, expected demand and incoming deliveries.",
    value:
      "Improve stock availability and support better purchasing decisions.",
    metric: "Stockout frequency",
  },
];

type Scenario = (typeof beforeItems)[number];

const workflowAssets: Record<
  string,
  readonly [string, string, string, string, string]
> = {
  reception: [
    contactAssets.phone,
    serviceAssets.workflow,
    serviceAssets.ai,
    serviceAssets.automation,
    serviceAssets.crm,
  ],

  payments: [
    serviceAssets.billing,
    serviceAssets.database,
    serviceAssets.workflow,
    solutionAssets.payments,
    appAssets.reports,
  ],

  access: [
    solutionAssets.access,
    serviceAssets.crm,
    serviceAssets.workflow,
    serviceAssets.automation,
    appAssets.reports,
  ],

  energy: [
    solutionAssets.energy,
    serviceAssets.workflow,
    serviceAssets.analytics,
    serviceAssets.automation,
    appAssets.dataEntry,
  ],

  inventory: [
    serviceAssets.inventory,
    appAssets.dataEntry,
    serviceAssets.analytics,
    solutionAssets.inventory,
    serviceAssets.crm,
  ],
};

const defaultWorkflowAssets = [
  serviceAssets.workflow,
  serviceAssets.database,
  serviceAssets.ai,
  serviceAssets.automation,
  appAssets.reports,
] as const;





const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

function BeforeItem({
  item,
  index,
  selected,
  choose,
}: {
  item: (typeof beforeItems)[number];
  index: number;
  selected: boolean;
  choose: () => void;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: index * 0.045 }}
      className="relative"
    >
      <button
        className="problem-choice"
        type="button"
        aria-pressed={selected}
        aria-controls="workflow-example"
        onClick={choose}
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
          style={{
            borderColor: C.border,
            backgroundColor: C.white,
            color: C.green,
          }}
        >
          <ServiceImage src={item.image} alt="" size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{item.label}</span>
          <span className="block text-xs mt-1" style={{ color: C.gray }}>
            {item.description}
          </span>
          {selected && (
            <span
              className="mt-2 block text-[11px] font-medium leading-relaxed"
              style={{ color: C.green }}
            >
              Business impact: {item.impact}
            </span>
          )}
        </span>

        <ArrowRight size={16} aria-hidden="true" />
      </button>
      {index < beforeItems.length - 1 && (
        <div className="flex justify-center py-1.5 lg:hidden">
          <div className="h-2.5 w-px" style={{ backgroundColor: C.border }} />
        </div>
      )}
    </motion.div>
  );
}

function SystemNode({
  title,
  subtitle,
  image,
  className = "",
}: {
  title: string;
  subtitle: string;
  image: string;
  className?: string;
}) {
  return (
    <div
      className={`relative z-10 rounded-xl border bg-white p-3 shadow-[0_3px_10px_rgba(36,37,36,0.045)] ${className}`}
      style={{ borderColor: C.border }}
    >
      <div className="problem-node flex items-center gap-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: C.sage,
            color: C.green,
          }}
        >
          <ServiceImage src={image} alt="" size={16} />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{ color: C.charcoal }}>
            {title}
          </p>

          <p className="mt-0.5 text-[10px]" style={{ color: C.gray }}>
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

function ConnectedSystemVisual({ id, steps }: Scenario) {
  const reduceMotion = useReducedMotion();
  const images = workflowAssets[id] ?? defaultWorkflowAssets;

  return (
    <div
      className="relative mt-5 hidden min-h-[390px] overflow-hidden rounded-2xl border p-4 sm:p-5 lg:block"
      style={{
        borderColor: C.border,
        backgroundColor: C.sage,
      }}
    >
      {/* Subtle background grid */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(rgba(84,83,79,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(84,83,79,0.045) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Animated connector lines and moving data dots */}
      <svg
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          "M 30 38 C 34 38, 36 44, 40 47",
          "M 30 68 C 34 68, 36 58, 40 55",
          "M 60 47 C 64 44, 66 38, 70 38",
          "M 60 55 C 64 58, 66 68, 70 68",
        ].map((path, index) => (
          <g key={path}>
            {/* Permanent connection line */}
            <path
              d={path}
              fill="none"
              stroke="#B83E18"
              strokeWidth="0.4"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Animated line reveal */}
            {!reduceMotion && (
              <motion.path
                d={path}
                fill="none"
                stroke="#B83E18"
                strokeWidth="0.6"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.45 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.8,
                  delay: index * 0.15,
                  ease: "easeInOut",
                }}
              />
            )}

            {/* Moving data dot */}
            {!reduceMotion && (
              <circle r="0.8" fill="#B83E18">
                <animateMotion
                  path={path}
                  dur={`${2.4 + index * 0.35}s`}
                  repeatCount="indefinite"
                  begin={`${index * 0.3}s`}
                />
              </circle>
            )}
          </g>
        ))}
      </svg>

      {/* Responsive diagram layout */}
      <div className="relative z-10 grid min-h-[350px] grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-2 sm:gap-3">
        {/* Input systems */}
        <div className="flex min-w-0 flex-col justify-center gap-16">
          <SystemNode
            title={steps[0][0]}
            subtitle={steps[0][1]}
            image={images[0]}
            className="w-full !p-2 sm:!p-3"
          />

          <SystemNode
            title={steps[1][0]}
            subtitle={steps[1][1]}
            image={images[1]}
            className="w-full !p-2 sm:!p-3"
          />
        </div>

        {/* Central AI system */}

        <div className="relative flex min-w-0 flex-col items-center justify-center">
          <div
            className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2"
            style={{ backgroundColor: "rgba(184,62,24,0.28)" }}
            aria-hidden="true"
          />

          <motion.div
            className="relative z-10 w-full min-w-0 rounded-xl border bg-white p-2 text-center shadow-[0_5px_20px_rgba(184,62,24,0.07)] sm:p-3"
            style={{ borderColor: "rgba(184,62,24,0.28)" }}
            animate={
              reduceMotion
                ? undefined
                : {
                    boxShadow: [
                      "0 5px 20px rgba(184,62,24,0.05)",
                      "0 8px 24px rgba(184,62,24,0.11)",
                      "0 5px 20px rgba(184,62,24,0.05)",
                    ],
                  }
            }
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
              <ServiceImage src={images[2]} alt="" size={28} />
            </div>

            <p
              className="mt-2 text-xs font-semibold sm:text-sm"
              style={{ color: C.charcoal }}
            >
              {steps[2][0]}
            </p>

            <p
              className="mt-1 text-[9px] leading-4 sm:text-[10px]"
              style={{ color: C.gray }}
            >
              {steps[2][1]}
            </p>
          </motion.div>

          {!reduceMotion && (
            <motion.span
              className="absolute left-1/2 top-1/2 z-20 h-2 w-2 -translate-x-1/2 rounded-full"
              style={{ backgroundColor: C.green }}
              animate={{
                scale: [0.8, 1.15, 0.8],
                opacity: [0.55, 1, 0.55],
              }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Connected outputs */}
        <div className="flex min-w-0 flex-col justify-center gap-16">
          <SystemNode
            title={steps[3][0]}
            subtitle={steps[3][1]}
            image={images[3]}
            className="w-full !p-2 sm:!p-3"
          />

          <SystemNode
            title={steps[4][0]}
            subtitle={steps[4][1]}
            image={images[4]}
            className="w-full !p-2 sm:!p-3"
          />
        </div>
      </div>

      {/* Footer label stays inside the visual */}
      <div className="relative z-10 mt-2 flex justify-center">
        <span
          className="inline-flex max-w-full items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.1em] sm:text-[10px] sm:tracking-[0.12em]"
          style={{
            borderColor: C.border,
            color: C.gray,
          }}
        >
          <motion.span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: C.green }}
            animate={
              reduceMotion
                ? undefined
                : {
                    opacity: [1, 0.45, 1],
                    scale: [1, 1.25, 1],
                  }
            }
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            aria-hidden="true"
          />
          A more connected business
        </span>
      </div>
    </div>
  );
}

function MobileConnectedSystem({ id, steps }: Scenario) {
  const reduceMotion = useReducedMotion();

  const images = workflowAssets[id] ?? defaultWorkflowAssets;

  return (
    <div className="mt-5 lg:hidden">
      <div
        className="rounded-2xl border p-4"
        style={{ borderColor: C.border, backgroundColor: C.sage }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          {steps.slice(0, 2).map((item, index) => (
            <SystemNode
              key={item[0]}
              title={item[0]}
              subtitle={item[1]}
              image={images[index]}
            />
          ))}
        </div>

        <div
          className="relative mx-auto my-3 h-10 w-px"
          style={{ backgroundColor: "rgba(184,62,24,0.35)" }}
          aria-hidden="true"
        >
          {!reduceMotion && (
            <motion.span
              className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full"
              style={{ backgroundColor: C.green }}
              animate={{ top: ["0%", "80%", "0%"] }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}
        </div>

        <motion.div
          className="mx-auto w-[190px] rounded-xl border bg-white p-3.5 text-center shadow-[0_5px_22px_rgba(184,62,24,0.08)]"
          style={{ borderColor: "rgba(184,62,24,0.28)" }}
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center">
            <ServiceImage src={images[2]} alt="" size={28} />
          </div>
          <p
            className="mt-2 text-sm font-semibold"
            style={{ color: C.charcoal }}
          >
            {steps[2][0]}
          </p>
          <p className="mt-0.5 text-[10px]" style={{ color: C.gray }}>
            {steps[2][1]}
          </p>
        </motion.div>

        <div
          className="relative mx-auto my-3 h-10 w-px"
          style={{ backgroundColor: "rgba(184,62,24,0.35)" }}
          aria-hidden="true"
        >
          {!reduceMotion && (
            <motion.span
              className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full"
              style={{ backgroundColor: C.green }}
              animate={{ top: ["0%", "80%", "0%"] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {steps.slice(3).map((item, index) => (
            <SystemNode
              key={item[0]}
              title={item[0]}
              subtitle={item[1]}
              image={images[index + 3]}
            />
          ))}
        </div>

        <div className="mt-3 flex justify-center">
          <span
            className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
            style={{ borderColor: C.border, color: C.gray }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: C.green }}
            />
            One connected system
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ProblemSolution() {
  const [selected, select] = useState(0);
  const active = beforeItems[selected];
  function choose(index: number) {
    select(index);
    if (window.matchMedia("(max-width:1023px)").matches) {
      const panel = document.getElementById("workflow-example");
      panel?.focus({ preventScroll: true });
      panel?.scrollIntoView({ block: "start" });
    }
  }

  return (
    <section
      id="problem-solution"
      aria-labelledby="problem-solution-heading"
      className="section-feature section-fade-divider !pb-[56px] sm:!pb-[64px] md:!pb-[72px] lg:!pb-[80px]"
      style={{ backgroundColor: C.ivory, color: C.charcoal }}
    >
      <div className="container">
        {/* Section introduction */}
        <div className="section-intro-left">
          <motion.p
            className="section-eyebrow type-eyebrow editorial-eyebrow"
            style={{ color: C.green }}
            initial="hidden"
            whileInView="visible"
            variants={fadeUp}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
          >
            BUSINESS PROBLEMS WE SOLVE
          </motion.p>
          <motion.h2
            id="problem-solution-heading"
            className="section-title type-section-title editorial-section-heading font-medium"
            style={{ color: C.charcoal }}
            initial="hidden"
            whileInView="visible"
            variants={fadeUp}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            Explore everyday business problems that can affect revenue,
            operating costs and customer experience. Select a challenge to see
            how connected systems could help address it.
          </motion.h2>

          <motion.p
            className="section-description type-body-large"
            style={{ color: C.gray }}
            initial="hidden"
            whileInView="visible"
            variants={fadeUp}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Choose a problem to see what triggers the workflow, what the system
            checks and when your team steps in.
          </motion.p>
        </div>

        {/* Before → After comparison */}
        <div className="mt-8 grid items-stretch gap-5 lg:mt-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-5">
          <motion.article
            className="rounded-2xl border p-5 sm:p-6 md:p-7"
            style={{
              backgroundColor: C.white,
              borderColor: C.border,
              boxShadow: "0 8px 28px rgba(36,37,36,0.035)",
            }}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="flex items-start justify-between gap-4 border-b pb-5"
              style={{ borderColor: C.border }}
            >
              <div>
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: C.gray }}
                >
                  Before
                </span>
                <h3
                  className="mt-2 text-xl font-semibold tracking-[-0.02em]"
                  style={{ color: C.charcoal }}
                >
                  Everyday problems
                </h3>
              </div>

              <div
                className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium"
                style={{
                  borderColor: C.border,
                  backgroundColor: C.ivory,
                  color: C.gray,
                }}
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Select one
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {beforeItems.map((item, index) => (
                <BeforeItem
                  key={item.label}
                  item={item}
                  index={index}
                  selected={index === selected}
                  choose={() => choose(index)}
                />
              ))}
            </div>

            <div
              className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-[11px]"
              style={{ borderColor: C.border, color: C.gray }}
            >
              <span>{active.label}</span>
              <span>Example 0{selected + 1} / 05</span>
            </div>
          </motion.article>

          {/* Transformation indicator */}
          <motion.div
            className="relative flex items-center justify-center lg:flex-col lg:w-16"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
          >
            <div
              className="hidden h-full w-px lg:block"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(184,62,24,0.3), transparent)",
              }}
            />
            <div className="flex items-center gap-3 lg:absolute lg:flex-col lg:bg-[#faf6ef] lg:py-2">
              <div
                className="hidden h-px w-8 sm:block lg:hidden"
                style={{ backgroundColor: C.border }}
              />
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full border bg-white"
                style={{
                  borderColor: "rgba(184,62,24,0.24)",
                  color: C.green,
                  boxShadow: "0 5px 18px rgba(184,62,24,0.08)",
                }}
              >
                <ArrowRight
                  className="h-4 w-4 rotate-90 lg:rotate-0"
                  aria-hidden="true"
                />
              </div>
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: C.green }}
              >
                Connect
              </span>
              <div
                className="h-px w-8 sm:block lg:hidden"
                style={{ backgroundColor: C.border }}
              />
            </div>
          </motion.div>

          <motion.article
            id="workflow-example"
            tabIndex={-1}
            aria-label={active.title}
            className="relative scroll-mt-32 overflow-hidden rounded-2xl border p-5 sm:p-6 md:p-7"
            style={{
              backgroundColor: C.white,
              borderColor: "rgba(184,62,24,0.24)",
              boxShadow: "0 10px 34px rgba(184,62,24,0.045)",
            }}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="flex items-start justify-between gap-4 border-b pb-5"
              style={{ borderColor: C.border }}
            >
              <div>
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: C.green }}
                >
                  After
                </span>
                <h3
                  className="mt-2 text-xl font-semibold tracking-[-0.02em]"
                  style={{ color: C.charcoal }}
                >
                  {active.title}
                </h3>
              </div>

              <div
                className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium"
                style={{
                  borderColor: "rgba(184,62,24,0.18)",
                  backgroundColor: C.sage,
                  color: C.green,
                }}
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                Example
              </div>
            </div>

            <ConnectedSystemVisual {...active} />
            <MobileConnectedSystem {...active} />

            <div
              className="relative mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-[11px]"
              style={{ borderColor: C.border, color: C.gray }}
            >
              <div
                aria-live="polite"
                aria-atomic="true"
                className="w-full space-y-4"
              >
                <div>
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.12em]"
                    style={{ color: C.green }}
                  >
                    How it works
                  </p>

                  <p className="mt-2 text-sm leading-relaxed">
                    {active.result}
                  </p>
                </div>

                <div
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: C.border,
                    backgroundColor: C.ivory,
                  }}
                >
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.12em]"
                    style={{ color: C.green }}
                  >
                    Expected business value
                  </p>

                  <p
                    className="mt-2 text-sm font-medium leading-relaxed"
                    style={{ color: C.charcoal }}
                  >
                    {active.value}
                  </p>

                  <div
                    className="mt-3 flex items-start gap-2 border-t pt-3"
                    style={{ borderColor: C.border }}
                  >
                    <ServiceImage
                      src={serviceAssets.analytics}
                      alt=""
                      size={15}
                    />

                    <span className="text-xs leading-relaxed">
                      Measure: {active.metric}
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={`/solutions#solution-${active.id}`}
                className="group inline-flex min-h-10 items-center gap-2 text-xs font-semibold"
                style={{ color: C.green }}
              >
                Explore this solution
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                className="problem-return lg:hidden"
                onClick={() => {
                  const btn = document.querySelector<HTMLButtonElement>(
                    ".problem-choice[aria-pressed=true]",
                  );
                  btn?.focus({ preventScroll: true });
                  btn?.scrollIntoView({ block: "center" });
                }}
              >
                Choose another problem ↑
              </button>
            </div>
          </motion.article>
        </div>

        {/* Closing CTA */}
        <motion.div
          className="mt-8 flex flex-col items-start justify-between gap-5 border-t pt-6 sm:mt-10 md:flex-row md:items-center md:gap-6 md:pt-7"
          style={{ borderColor: C.border }}
          initial="hidden"
          whileInView="visible"
          variants={fadeUp}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: C.green }}
              aria-hidden="true"
            />
            <p className="text-sm" style={{ color: C.gray }}>
              Have a different problem?
            </p>
            <strong
              className="text-sm font-semibold"
              style={{ color: C.charcoal }}
            >
              Tell us where your team gets stuck.
            </strong>
          </div>

          <Link
            href="/start-project"
            className="group inline-flex min-h-11 items-center gap-2 rounded-lg border px-5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
            style={{
              borderColor: C.border,
              backgroundColor: C.white,
              color: C.green,
            }}
          >
            Discuss your workflow
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}


