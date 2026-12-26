import "./why.css";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check } from "lucide-react";

import ServiceImage from "@/components/shared/ServiceImage";
import { serviceAssets, solutionAssets } from "@/data/iconAssets";

const journey = [
  {
    number: "01",
    eyebrow: "Business-first approach",
    title: "Your business problem comes before technology.",
    description:
      "We begin by understanding your operations, customer needs and business priorities. Instead of recommending unnecessary tools, we identify where software and automation could deliver practical value.",
    outcome:
      "A clearly defined business problem, project priorities and agreed success criteria.",
    flow: ["Understand business", "Identify impact", "Define solution"],
    image: serviceAssets.workflow,
  },

  {
    number: "02",
    eyebrow: "Integration & scalability",
    title: "Build around your business, with room to grow.",
    description:
      "We assess your existing software, workflows and integrations before recommending new systems. Solutions are planned with maintainability, compatibility and future business requirements in mind.",
    outcome:
      "A practical technology plan that identifies what to retain, integrate or improve.",
    flow: ["Review systems", "Plan architecture", "Connect & scale"],
    image: serviceAssets.erp,
  },

  {
    number: "03",
    eyebrow: "Security & human oversight",
    title: "Keep your business data and decisions under control.",
    description:
      "We consider appropriate access permissions, data protection and approval workflows during solution design. Sensitive decisions and operational exceptions can be routed to authorized team members instead of relying entirely on automation.",
    outcome:
      "Agreed access controls, approval rules and responsibility for handling exceptions.",
    flow: ["Define access", "Validate actions", "Human oversight"],
    image: solutionAssets.access,
  },

  {
    number: "04",
    eyebrow: "Transparency & measurable value",
    title: "Know what is being built and why it matters.",
    description:
      "We define project scope, milestones and success criteria with you. Progress, testing and feedback help evaluate the solution against agreed requirements, while future support and improvements are planned within the agreed engagement.",

    outcome:
      "Clear project expectations, acceptance criteria and a measurable improvement plan.",
    flow: ["Agree scope", "Review delivery", "Measure results"],

    image: serviceAssets.analytics,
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
  const reduceMotion = useReducedMotion();

  const active = journey[activeJourney];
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
                More than technology.
                <br />
                <span>A partner in your growth.</span>
              </h2>
              <div className="reason-intro-aside">
                <ArrowDownRight size={22} strokeWidth={1.5} />
                <p>
                  We combine business understanding, software engineering and
                  intelligent automation to build practical solutions around
                  your goals, priorities and long-term growth.
                </p>
              </div>
            </div>
          </motion.div>

          <div className="reason-journey">
            <div className="reason-journey-list" aria-label="Our approach">
              {journey.map((item, index) => {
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
                      <ServiceImage src={item.image} alt="" size={19} />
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
                <span>Our commitment</span>
                <span>
                  {active.number} / {String(journey.length).padStart(2, "0")}
                </span>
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
                  <small>What you can expect</small>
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
    </section>
  );
}
