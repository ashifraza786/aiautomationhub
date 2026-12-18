import "./process.css";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  Route,
  Code2,
  Activity,
  ArrowRight,
  Check,
  Workflow,
  Database,
  GitBranch,
  ShieldCheck,
  Gauge,
  Plug,
  ClipboardCheck,
  Sparkles,
  ArrowLeft,
  Layers3,
} from "lucide-react";

const C = {
  ivory: "#FAF6EF",
  sage: "#F6E9DE",
  green: "#B83E18",
  charcoal: "#242524",
  gray: "#54534F",
  white: "#FFFFFF",
  border: "#DDD6CA",
};

const phases = [
  {
    number: "01",
    id: "discover",
    title: "Discover",
    label: "BUSINESS DISCOVERY",
    status: "Find where work slows down.",
    description:
      "Walk us through a recent order, enquiry or invoice. We trace each handoff with the people doing the work and agree on one problem to tackle first.",
    outcome: "A workflow map, a priority list and a baseline measure.",
    icon: Search,
    visualTitle: "Map the current workflow",
    visualDescription: "Discovery workshop",
    nodes: [
      {
        icon: ClipboardCheck,
        title: "Current process",
        subtitle: "How work happens",
      },
      {
        icon: GitBranch,
        title: "Bottlenecks",
        subtitle: "Where work slows down",
      },
      {
        icon: Sparkles,
        title: "Opportunities",
        subtitle: "What could improve",
      },
    ],
    checklist: [
      "Understand the existing workflow",
      "Identify repetitive or disconnected tasks",
      "Prioritize the business problem",
    ],
  },
  {
    number: "02",
    id: "design",
    title: "Design",
    label: "SOLUTION BLUEPRINT",
    status: "Agree on how the system should work.",
    description:
      "We sketch the screens and connections your team needs. Together we decide which actions can run automatically and which need a person to approve them.",
    outcome:
      "A system plan showing data sources, approval rules and project scope.",
    icon: Route,
    visualTitle: "Design connected systems",
    visualDescription: "Solution blueprint",
    nodes: [
      {
        icon: Database,
        title: "Business data",
        subtitle: "Information structure",
      },
      { icon: Workflow, title: "Workflow", subtitle: "Process logic" },
      {
        icon: Layers3,
        title: "System design",
        subtitle: "Connected components",
      },
    ],
    checklist: [
      "Organize the core requirements",
      "Define the system and workflow structure",
      "Agree priorities and implementation scope",
    ],
  },
  {
    number: "03",
    id: "deploy",
    title: "Deploy",
    label: "BUILD & IMPLEMENTATION",
    status: "Test with your team before launch.",
    description:
      "We build the agreed workflow, connect your tools and test normal cases and exceptions. Your team reviews the results before we release it.",
    outcome: "A tested workflow, launch checklist and handover notes.",
    icon: Code2,
    visualTitle: "Build, connect and validate",
    visualDescription: "Release checklist",
    nodes: [
      { icon: Code2, title: "Implement", subtitle: "Build the solution" },
      { icon: Plug, title: "Integrate", subtitle: "Connect components" },
      { icon: ShieldCheck, title: "Validate", subtitle: "Test the experience" },
    ],
    checklist: [
      "Build against the agreed requirements",
      "Connect relevant tools and components",
      "Test the solution before launch",
    ],
  },
  {
    number: "04",
    id: "optimize",
    title: "Optimize",
    label: "CONTINUOUS IMPROVEMENT",
    status: "Measure what changed.",
    description:
      "We compare the results with the starting point and ask staff where they still lose time. Together we decide which improvements are worth making next.",
    outcome: "A review of results and a ranked list of next steps.",
    icon: Activity,
    visualTitle: "Identify the next improvement",
    visualDescription: "Feedback cycle",
    nodes: [
      { icon: Gauge, title: "Review", subtitle: "Evaluate the process" },
      { icon: Search, title: "Identify", subtitle: "Find opportunities" },
      { icon: Route, title: "Refine", subtitle: "Prioritize changes" },
    ],
    checklist: [
      "Review the current workflow",
      "Identify new business requirements",
      "Plan relevant improvements within scope",
    ],
  },
] as const;

export default function HowWeWork() {
  const [index, setIndex] = useState(0);
  const activePhase = phases[index];
  const reduceMotion = useReducedMotion();
  function move(step: number) {
    setIndex((index + step + phases.length) % phases.length);
    const el = document.getElementById("process-phase-content");
    if (el && el.getBoundingClientRect().top < 115)
      el.scrollIntoView({ block: "start" });
  }
  return (
    <section id="process" aria-labelledby="how-we-work-heading">
      <div className="journey-wrap">
        <div className="journey-title">
          <div>
            <small>How we work</small>
            <h2 id="how-we-work-heading">
              From business problem to <em>working solution.</em>
            </h2>
          </div>
          <a href="/start-project">
            Tell us what you need <ArrowRight size={17} />
          </a>
        </div>
        <nav aria-label="How we work phases">
          {phases.map(({ id, title, number, icon: Icon }, i) => (
            <button
              key={id}
              type="button"
              aria-controls="process-phase-content"
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{number}</span>
              {title}
            </button>
          ))}
        </nav>
        <div id="process-phase-content">
          <div className="journey-story">
            <div aria-live="polite" aria-atomic="true">
              <small>
                {activePhase.number} / 04 · {activePhase.label}
              </small>
              <h3>{activePhase.status}</h3>
              <p>{activePhase.description}</p>
              <div className="journey-result">
                <b>What you get</b>
                {activePhase.outcome}
              </div>
            </div>
            <div className="journey-controls">
              <button
                type="button"
                aria-label="Previous phase"
                onClick={() => move(-1)}
              >
                <ArrowLeft size={18} />
              </button>
              <button type="button" onClick={() => move(1)}>
                {index === 3 ? "Back to Discover" : "Next phase"}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
          <motion.div
            className="journey-map"
            key={activePhase.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Concept diagram */}
            <div
              className="relative mt-5 overflow-hidden rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: C.border,
                backgroundColor: C.sage,
              }}
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-70"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(84,83,79,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(84,83,79,0.07) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              <div className="relative mx-auto max-w-[480px]">
                <div
                  className="mx-auto flex min-h-[74px] max-w-[235px] items-center justify-center gap-3 rounded-xl border bg-white p-3 shadow-sm"
                  style={{ borderColor: "rgba(184,62,24,0.25)" }}
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: C.sage, color: C.green }}
                  >
                    <Layers3 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-xs font-semibold"
                      style={{ color: C.charcoal }}
                    >
                      {activePhase.visualTitle}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: C.gray }}>
                      {activePhase.visualDescription}
                    </p>
                  </div>
                </div>

                <div
                  className="mx-auto flex h-8 justify-center"
                  aria-hidden="true"
                >
                  <div
                    className="h-full w-px"
                    style={{ backgroundColor: "rgba(184,62,24,0.4)" }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activePhase.nodes.map((node, index) => {
                    const NodeIcon = node.icon;
                    const highlighted = index === 1;

                    return (
                      <div key={node.title} className="relative min-w-0">
                        <div
                          className="mb-2 flex justify-center"
                          aria-hidden="true"
                        >
                          <div
                            className="h-px w-full"
                            style={{
                              backgroundColor: "rgba(184,62,24,0.28)",
                            }}
                          />
                        </div>
                        <div
                          className="flex min-h-[94px] flex-col items-center justify-center rounded-xl border bg-white px-2 py-3 text-center shadow-sm"
                          style={{
                            borderColor: highlighted
                              ? "rgba(184,62,24,0.28)"
                              : C.border,
                          }}
                        >
                          <span
                            className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: highlighted ? C.sage : C.ivory,
                              color: C.green,
                            }}
                          >
                            <NodeIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <p
                            className="text-[11px] font-semibold"
                            style={{ color: C.charcoal }}
                          >
                            {node.title}
                          </p>
                          <p
                            className="mt-1 text-[9px] leading-4"
                            style={{ color: C.gray }}
                          >
                            {node.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <ul>
              {activePhase.checklist.map((item) => (
                <li key={item}>
                  <Check aria-hidden="true" size={16} />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
