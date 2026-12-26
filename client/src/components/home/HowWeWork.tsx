import "./process.css";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, ArrowLeft, Check } from "lucide-react";

import ServiceImage from "@/components/shared/ServiceImage";
import { processAssets } from "@/data/iconAssets";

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
    label: "BUSINESS & REQUIREMENT ANALYSIS",

    status: "Understand the problem before building the solution.",

    description:
      "We study your existing business processes, understand operational challenges and identify where technology could create meaningful value. Together, we define requirements, priorities and measurable success criteria.",

    outcome:
      "Documented requirements, business priorities and agreed success criteria.",

    image: processAssets.discover,

    visualTitle: "Understand your business",
    visualDescription: "Business discovery workshop",

    nodes: [
      {
        image: processAssets.requirements,
        title: "Business requirements",
        subtitle: "Understand your needs",
      },
      {
        image: processAssets.challenges,
        title: "Operational challenges",
        subtitle: "Identify bottlenecks",
      },
      {
        image: processAssets.opportunities,
        title: "Business opportunities",
        subtitle: "Prioritize improvements",
      },
    ],

    checklist: [
      "Understand business goals and existing workflows",
      "Assess operational challenges and potential impact",
      "Define requirements and measurable success criteria",
    ],
  },

  {
    number: "02",
    id: "design",
    title: "Design",
    label: "ARCHITECTURE & SOLUTION PLANNING",

    status: "Design the right technology around your business.",

    description:
      "We define the system architecture, user experience, integrations and data requirements. Together, we agree on project scope, security considerations, approval controls and implementation milestones before development begins.",

    outcome:
      "An approved solution blueprint, implementation scope and project roadmap.",

    image: processAssets.design,

    visualTitle: "Design connected systems",
    visualDescription: "Technical solution blueprint",

    nodes: [
      {
        image: processAssets.database,
        title: "Data architecture",
        subtitle: "Information structure",
      },
      {
        image: processAssets.workflow,
        title: "Business workflows",
        subtitle: "Process and approval logic",
      },
      {
        image: processAssets.architecture,
        title: "System architecture",
        subtitle: "Connected components",
      },
    ],

    checklist: [
      "Define system architecture and user requirements",
      "Plan integrations, permissions and data protection",
      "Agree on project scope and implementation milestones",
    ],
  },

  {
    number: "03",
    id: "deploy",
    title: "Deploy",
    label: "DEVELOPMENT, TESTING & DEPLOYMENT",

    status: "Build carefully. Test thoroughly. Launch confidently.",

    description:
      "We develop the agreed solution, connect relevant systems and validate functionality against the project requirements. Your team reviews the solution before launch, including normal workflows, exceptions and relevant security controls.",

    outcome:
      "A tested solution, agreed launch checklist and handover documentation.",

    image: processAssets.deploy,

    visualTitle: "Build, integrate and validate",
    visualDescription: "Development and release lifecycle",

    nodes: [
      {
        image: processAssets.development,
        title: "Development",
        subtitle: "Build the solution",
      },
      {
        image: processAssets.integration,
        title: "Integration",
        subtitle: "Connect business systems",
      },
      {
        image: processAssets.quality,
        title: "Quality assurance",
        subtitle: "Test before launch",
      },
    ],

    checklist: [
      "Develop against approved project requirements",
      "Validate functionality, integrations and relevant security controls",
      "Complete client review, deployment and handover",
    ],
  },

  {
    number: "04",
    id: "optimize",
    title: "Optimize",
    label: "MONITORING & CONTINUOUS IMPROVEMENT",

    status: "Improve the system as your business evolves.",

    description:
      "We review agreed performance measures and user feedback to identify improvement opportunities. Maintenance, monitoring and future enhancements are planned according to your business priorities and agreed support scope.",

    outcome:
      "A performance review and prioritized improvement roadmap within the agreed scope.",

    image: processAssets.optimize,

    visualTitle: "Measure and improve",
    visualDescription: "Continuous improvement cycle",

    nodes: [
      {
        image: processAssets.performance,
        title: "Performance review",
        subtitle: "Evaluate results",
      },
      {
        image: processAssets.improvements,
        title: "Identify improvements",
        subtitle: "Review feedback",
      },
      {
        image: processAssets.roadmap,
        title: "Future roadmap",
        subtitle: "Prioritize enhancements",
      },
    ],

    checklist: [
      "Review performance against agreed success criteria",
      "Identify feedback and improvement opportunities",
      "Plan maintenance and enhancements within agreed scope",
    ],
  },
] as const;

export default function HowWeWork() {
  const [index, setIndex] = useState(0);
  const activePhase = phases[index];
  const reduceMotion = useReducedMotion();
  function move(step: number) {
    setIndex(
      (previousIndex) => (previousIndex + step + phases.length) % phases.length,
    );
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
            Discuss your project
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
        <nav aria-label="How we work phases">
          {phases.map(({ id, title, number, image }, i) => (
            <button
              key={id}
              type="button"
              aria-controls="process-phase-content"
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <ServiceImage src={image} alt="" size={19} />
              <span>{number}</span>
              {title}
            </button>
          ))}
        </nav>
        <div id="process-phase-content">
          <div className="journey-story">
            <div aria-live="polite" aria-atomic="true">
              <small>
                {activePhase.number} / {String(phases.length).padStart(2, "0")}
                {" · "}
                {activePhase.label}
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
                {index === phases.length - 1
                  ? "Back to Discover"
                  : "Next phase"}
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
                    <ServiceImage src={activePhase.image} alt="" size={16} />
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
                            <ServiceImage src={node.image} alt="" size={16} />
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
