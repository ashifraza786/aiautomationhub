import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  LayoutDashboard,
  Package,
  Settings2,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { Link } from "wouter";

const GREEN = "#004225";

const softwareAreas = [
  {
    number: "01",
    icon: LayoutDashboard,
    title: "Business Dashboards",
    description:
      "Bring key business information into one clear workspace, making it easier to review performance and monitor daily operations.",
    items: [
      "Operational dashboards",
      "Performance reporting",
      "Role-based views",
    ],
  },
  {
    number: "02",
    icon: Users,
    title: "Customer & CRM Systems",
    description:
      "Organize customer records, manage enquiries and track sales opportunities around the way your team works.",
    items: ["Lead management", "Customer records", "Sales pipelines"],
  },
  {
    number: "03",
    icon: Package,
    title: "Inventory & Operations",
    description:
      "Manage stock, orders and operational tasks through workflows designed for your business processes.",
    items: ["Inventory management", "Order tracking", "Stock visibility"],
  },
  {
    number: "04",
    icon: FileText,
    title: "Billing & Business Tools",
    description:
      "Simplify recurring administrative work with tools for billing, documentation and business reporting.",
    items: ["Billing workflows", "Business records", "Operational reports"],
  },
  {
    number: "05",
    icon: Workflow,
    title: "Custom Workflows",
    description:
      "Structure tasks, approvals and process steps around your requirements instead of adapting to a generic workflow.",
    items: ["Approval flows", "Task management", "Process tracking"],
  },
  {
    number: "06",
    icon: Database,
    title: "Connected Business Data",
    description:
      "Organize business information so teams can access relevant records and work with a clearer view of shared data.",
    items: ["Centralized records", "Data organization", "Business insights"],
  },
];

const processSteps = [
  {
    number: "01",
    title: "Understand",
    summary: "Start with a clear understanding of the business need.",
    description:
      "We review how your business operates, how information moves between teams and where existing processes create bottlenecks.",
    points: [
      "Existing workflows",
      "Team roles and responsibilities",
      "Current tools and systems",
      "Challenges and constraints",
    ],
    output: "A clearly defined business requirement",
  },
  {
    number: "02",
    title: "Design",
    summary: "Plan a practical solution before development begins.",
    description:
      "We translate the agreed requirements into a system structure, user experience and workflow plan.",
    points: [
      "System structure",
      "User experience",
      "Workflow logic",
      "Required integrations",
    ],
    output: "A practical solution blueprint",
  },
  {
    number: "03",
    title: "Build",
    summary: "Develop software around your actual workflow.",
    description:
      "We build the agreed features around your business processes, with interfaces and functionality shaped by the project requirements.",
    points: [
      "Business-specific features",
      "Clear user interfaces",
      "Data and workflow handling",
      "Relevant system connections",
    ],
    output: "A solution built to the agreed scope",
  },
  {
    number: "04",
    title: "Improve",
    summary: "Keep the system aligned as your needs change.",
    description:
      "Review the system over time and identify refinements as workflows, teams and business requirements evolve.",
    points: [
      "Review usability",
      "Refine workflows",
      "Assess new requirements",
      "Plan future enhancements",
    ],
    output: "A clear path for future improvements",
  },
];

const systemModules = [
  {
    icon: Users,
    title: "Customers & Leads",
    description: "Customer records and enquiries",
  },
  {
    icon: LayoutDashboard,
    title: "Business Dashboard",
    description: "A clearer view of operations",
  },
  {
    icon: Package,
    title: "Operations",
    description: "Tasks, orders and inventory",
  },
  {
    icon: FileText,
    title: "Billing & Records",
    description: "Business documents and records",
  },
];

const benefits = [
  {
    icon: Database,
    title: "Organized information",
    description:
      "Bring relevant business records into a structure that suits the team.",
  },
  {
    icon: Workflow,
    title: "Clearer workflows",
    description:
      "Define how tasks, approvals and business processes should move.",
  },
  {
    icon: LayoutDashboard,
    title: "Better visibility",
    description:
      "Help teams find important information and understand the state of work.",
  },
  {
    icon: Settings2,
    title: "Purpose-built tools",
    description:
      "Focus the experience on the actual requirements instead of unnecessary features.",
  },
];

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion ? 0 : delay,
        ease: "easeOut",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="editorial-eyebrow mb-4 text-sm font-normal uppercase tracking-[0.06em] text-[#004225]">
      {children}
    </p>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-3xl">
      <SectionLabel>{eyebrow}</SectionLabel>
      <h2 className="editorial-section-heading max-w-3xl text-[34px] font-normal leading-[1.08] tracking-[-0.025em] text-[#24231F] sm:text-[42px] lg:text-[48px]">
        {title}
      </h2>
      <p className="mt-5 text-[15px] leading-7 text-[#5F5B53] sm:text-lg sm:leading-8">
        {description}
      </p>
    </div>
  );
}

function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#004225] px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[#00351E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004225] focus-visible:ring-offset-2"
    >
      {children}
    </Link>
  );
}

function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#DAD5CA] bg-white px-5 py-3 text-[15px] font-medium text-[#24231F] transition-colors hover:border-[#A9BBAA] hover:bg-[#FAF9F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004225] focus-visible:ring-offset-2"
    >
      {children}
    </a>
  );
}

function SystemNode({
  icon: Icon,
  title,
  description,
  image,
  active = false,
}: {
  icon: typeof LayoutDashboard;
  title: string;
  description?: string;
  image?: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3.5 sm:p-4 ${
        active
          ? "border-[#B6C9B8] bg-[#F2F6F1]"
          : "border-[#E3DDD2] bg-[#FAF9F6]"
      }`}
    >
      {" "}
      <span className="relative block h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E3DDD2] bg-white sm:h-[72px] sm:w-24">
        {image ? (
          <img
            src={image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <Icon size={20} strokeWidth={1.7} />
          </span>
        )}

        <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-tl-lg bg-[#004225] text-white">
          <Icon size={14} strokeWidth={2} aria-hidden="true" />
        </span>
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#24231F]">
          {title}
        </span>
        {description && (
          <span className="mt-1 block text-xs leading-5 text-[#5F5B53]">
            {description}
          </span>
        )}
      </span>
    </div>
  );
}

function SystemVisual() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E3DDD2] bg-white shadow-[0_12px_40px_rgba(36,35,31,0.05)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#EAE5DC] px-4 py-4 sm:px-6">
        <div>
          <p className="text-xs text-[#777167]">Business system</p>
          <h3 className="mt-1 text-sm font-semibold text-[#24231F] sm:text-base">
            Custom Operations Workspace
          </h3>
        </div>
        <span className="rounded-lg bg-[#EAF1EB] px-3 py-1.5 text-xs font-medium text-[#004225]">
          Concept
        </span>
      </div>

      <div className="p-4 sm:p-6">
        <div className="space-y-3">
          <SystemNode
            icon={Users}
            title="Customers & Leads"
            description="Customer records and enquiries"
            image="/images/apps/customer-leads.jpg"
          />

          <div className="flex justify-center">
            <div className="h-5 w-px bg-[#C8D6CA]" />
          </div>

          <SystemNode
            icon={LayoutDashboard}
            title="Business Dashboard"
            description="One view of important operations"
            image="/images/apps/bussiness-dashboard.jpg"
            active
          />

          <div className="flex justify-center">
            <div className="h-5 w-px bg-[#C8D6CA]" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SystemNode
              icon={Package}
              title="Operations"
              image="/images/apps/operations.jpg"
            />
            <SystemNode
              icon={FileText}
              title="Billing & Records"
              image="/images/apps/billing-records.jpg"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#E3DDD2] bg-[#FAF9F6] p-4">
          <div className="flex items-center gap-3">
            <span className="relative block h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E3DDD2] bg-white sm:h-[72px] sm:w-24">
              <img
                src="/images/apps/bussiness-visibility.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-tl-lg bg-[#004225] text-white">
                <BarChart3 size={14} aria-hidden="true" />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#24231F]">
                Business visibility
              </p>
              <p className="mt-1 text-xs leading-5 text-[#5F5B53]">
                Business information organized around connected workflows
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EAE5DC] px-4 py-3.5 sm:px-6">
        <p className="text-xs leading-5 text-[#777167]">
          Illustrative system concept — not a deployed client product.
        </p>
      </div>
    </div>
  );
}

function ProcessExperience() {
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const step = processSteps[activeStep];

  function selectStep(index: number) {
    setActiveStep(Math.max(0, Math.min(processSteps.length - 1, index)));
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E3DDD2] bg-white shadow-[0_12px_40px_rgba(36,35,31,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5DC] px-5 py-4 sm:px-7">
        <div>
          <p className="text-xs text-[#777167]">Our working method</p>
          <p className="mt-1 text-sm font-semibold text-[#24231F]">
            From business requirements to a working solution
          </p>
        </div>
        <span className="rounded-lg bg-[#EAF1EB] px-3 py-1.5 text-xs font-medium text-[#004225]">
          Step {activeStep + 1} of {processSteps.length}
        </span>
      </div>

      <div className="grid md:grid-cols-[0.78fr_1.22fr]">
        <div className="border-b border-[#EAE5DC] p-4 sm:p-5 md:border-b-0 md:border-r">
          <div className="space-y-2">
            {processSteps.map((item, index) => (
              <button
                key={item.number}
                type="button"
                onClick={() => selectStep(index)}
                aria-pressed={activeStep === index}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#004225] ${
                  activeStep === index
                    ? "border-[#A9C1AD] bg-[#F2F6F1]"
                    : "border-transparent bg-[#FAF9F6] hover:border-[#E3DDD2]"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                    activeStep === index
                      ? "border-[#D9E5DB] bg-white text-[#004225]"
                      : "border-[#E3DDD2] bg-white text-[#777167]"
                  }`}
                >
                  <span className="text-xs font-medium">{item.number}</span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-[#777167]">
                    Phase {item.number}
                  </span>
                  <span
                    className={`mt-1 block text-sm font-semibold ${
                      activeStep === index ? "text-[#004225]" : "text-[#24231F]"
                    }`}
                  >
                    {item.title}
                  </span>
                </span>

                <ChevronRight
                  size={15}
                  className={
                    activeStep === index ? "text-[#004225]" : "text-[#B2ACA1]"
                  }
                />
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={step.number}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
          className="flex min-w-0 flex-col justify-center p-5 sm:p-7 lg:p-9"
        >
          <p className="text-xs font-medium text-[#004225]">
            PHASE {step.number}
          </p>
          <h3 className="mt-3 text-xl font-semibold tracking-[-0.025em] text-[#24231F] sm:text-2xl">
            {step.summary}
          </h3>
          <p className="mt-4 text-sm leading-7 text-[#5F5B53] sm:text-base">
            {step.description}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {step.points.map((point) => (
              <div
                key={point}
                className="flex items-start gap-2.5 rounded-lg border border-[#EAE5DC] bg-[#FAF9F6] p-3"
              >
                <Check size={14} className="mt-0.5 shrink-0 text-[#004225]" />
                <span className="text-xs leading-5 text-[#5F5B53]">
                  {point}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-[#D9E5DB] bg-[#F2F6F1] p-4">
            <p className="text-xs font-medium text-[#004225]">Stage output</p>
            <p className="mt-2 text-sm font-semibold text-[#24231F]">
              {step.output}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EAE5DC] pt-5">
            <button
              type="button"
              onClick={() => selectStep(activeStep - 1)}
              disabled={activeStep === 0}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#DAD5CA] px-3 text-xs font-medium text-[#24231F] transition hover:border-[#A9BBAA] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <div className="flex items-center gap-1.5">
              {processSteps.map((item, index) => (
                <button
                  key={item.number}
                  type="button"
                  onClick={() => selectStep(index)}
                  aria-label={`Go to ${item.title}`}
                  aria-current={activeStep === index ? "step" : undefined}
                  className={`h-1.5 rounded-full transition-all ${
                    activeStep === index
                      ? "w-6 bg-[#004225]"
                      : "w-1.5 bg-[#DAD5CA] hover:bg-[#A9BBAA]"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => selectStep(activeStep + 1)}
              disabled={activeStep === processSteps.length - 1}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#004225] px-3 text-xs font-medium text-white transition hover:bg-[#00351E] disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function CustomSoftware() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen overflow-hidden bg-[#F4F0E8] font-sans text-[#24231F]">
      {/* 01 — HERO */}
      <section className="border-b border-[#E3DDD2] bg-[#F4F0E8]">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-28 pb-16 sm:px-7 sm:pt-32 sm:pb-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:px-8 lg:pt-36 lg:pb-24">
          <Reveal className="max-w-[650px]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-lg border border-[#D9E5DB] bg-white px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#004225]" />
              <span className="text-xs font-medium text-[#004225]">
                Custom Business Software
              </span>
            </div>

            <h1 className="hero-editorial-heading max-w-[620px] text-[44px] font-normal leading-[1.02] tracking-[-0.035em] text-[#24231F] sm:text-[56px] lg:text-[68px]">
              Software Built Around Your Business.
            </h1>
            <p className="mt-6 max-w-[580px] text-[16px] leading-7 text-[#5F5B53] sm:text-[17px] sm:leading-[1.85]">
              Every business has its own workflows, priorities and operational
              needs. We build tailored software around the way your team works
              and the systems your business depends on.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <PrimaryButton href="/start-project">
                Discuss Your Project
                <ArrowRight size={16} />
              </PrimaryButton>
              <SecondaryButton href="#software-areas">
                Explore What We Build
                <ArrowDown size={16} />
              </SecondaryButton>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-[#DED8CD] pt-5 text-[12px] leading-5 text-[#5F5B53]">
              {[
                "Built around your process",
                "Business-specific workflows",
                "Designed to evolve",
              ].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <Check size={14} className="text-[#004225]" />
                  {item}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.06} className="min-w-0">
            <SystemVisual />
          </Reveal>
        </div>
      </section>

      {/* 02 — THE BUSINESS PROBLEM */}
      <section className="border-b border-[#E3DDD2] bg-white">
        <div className="mx-auto grid max-w-[1180px] gap-10 px-5 py-20 sm:px-7 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="The business problem"
              title="Your business should not have to adapt to its software."
              description="As your business grows, disconnected tools, spreadsheets and manual processes can become harder to coordinate."
            />
          </Reveal>

          <Reveal delay={0.05} className="space-y-5">
            <p className="text-base leading-8 text-[#5F5B53]">
              Standard products serve broad use cases, while your business may
              have specific approval steps, reporting needs, team
              responsibilities or operational workflows.
            </p>
            <p className="text-base leading-8 text-[#5F5B53]">
              Custom software lets those requirements guide the system, helping
              your team follow workflows that fit the way your business
              operates.
            </p>

            <div className="rounded-xl border border-[#D9E5DB] bg-[#F2F6F1] p-5 sm:p-6">
              <p className="text-sm font-semibold text-[#24231F]">
                The objective
              </p>
              <p className="mt-2 text-sm leading-7 text-[#5F5B53]">
                Build a practical system around your processes, your people and
                your business requirements.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 — WHAT WE BUILD */}
      <section id="software-areas" className="scroll-mt-20 bg-[#EEE9DF]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="What we build"
              title="Software for the way your business works."
              description="From internal tools to operational systems, we shape each solution around your requirements and priorities."
            />
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {softwareAreas.map((area, index) => {
              const Icon = area.icon;

              return (
                <Reveal key={area.number} delay={index * 0.025}>
                  <article className="h-full rounded-2xl border border-[#E3DDD2] bg-white p-5 transition-colors hover:border-[#A9BBAA] sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9E5DB] bg-[#EAF1EB] text-[#004225]">
                        <Icon size={20} strokeWidth={1.7} />
                      </span>
                      <span className="text-xs font-medium text-[#777167]">
                        {area.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-[#24231F] sm:text-[22px]">
                      {area.title}
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-[#5F5B53]">
                      {area.description}
                    </p>

                    <div className="mt-5 space-y-2.5 border-t border-[#EAE5DC] pt-4">
                      {area.items.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2.5 text-xs text-[#5F5B53]"
                        >
                          <Check
                            size={14}
                            className="shrink-0 text-[#004225]"
                          />
                          {item}
                        </div>
                      ))}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 — CONNECTED BUSINESS SYSTEM */}
      <section className="border-y border-[#E3DDD2] bg-[#F4F0E8]">
        <div className="mx-auto grid max-w-[1180px] items-center gap-12 px-5 py-20 sm:px-7 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="One connected system"
              title="Bring your business processes into better alignment."
              description="Connect related workflows and information so teams can manage day-to-day work with greater clarity."
            />

            <div className="mt-8 space-y-4">
              {[
                "Organize important business information.",
                "Give teams a clearer way to manage work.",
                "Connect related tasks and workflows.",
                "Make room for changing requirements.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <Check size={17} className="mt-0.5 shrink-0 text-[#004225]" />
                  <p className="text-sm leading-6 text-[#5F5B53]">{item}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="overflow-hidden rounded-2xl border border-[#E3DDD2] bg-white p-4 shadow-[0_12px_40px_rgba(36,35,31,0.04)] sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#EAE5DC] pb-4">
                <div>
                  <p className="text-xs text-[#777167]">System architecture</p>
                  <h3 className="mt-1 text-sm font-semibold text-[#24231F]">
                    Business Operations
                  </h3>
                </div>
                <Settings2 size={18} className="text-[#777167]" />
              </div>

              <div className="space-y-3">
                {systemModules.map((module, index) => {
                  const Icon = module.icon;

                  return (
                    <div key={module.title}>
                      <SystemNode
                        icon={Icon}
                        title={module.title}
                        description={module.description}
                        active={index === 1}
                      />
                      {index < systemModules.length - 1 && (
                        <div className="flex justify-center">
                          <div className="h-4 w-px bg-[#C8D6CA]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#E3DDD2] bg-[#FAF9F6] p-4">
                <BarChart3
                  size={19}
                  className="mt-0.5 shrink-0 text-[#004225]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#24231F]">
                    Clearer business visibility
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#5F5B53]">
                    An illustration of how business information can be organized
                    within a connected business system.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 05 — CAPABILITIES */}
      <section className="border-b border-[#E3DDD2] bg-white">
        <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="What a system can support"
              title="Built around your team's needs."
              description="Features and modules depend on your project scope. These examples show common capabilities of a custom business application."
            />
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item, index) => {
              const Icon = item.icon;

              return (
                <Reveal key={item.title} delay={index * 0.03}>
                  <article className="h-full rounded-xl border border-[#E3DDD2] bg-[#FAF9F6] p-5 sm:p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9E5DB] bg-white text-[#004225]">
                      <Icon size={20} strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-5 text-base font-semibold text-[#24231F] sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#5F5B53]">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 06 — HOW WE BUILD */}
      <section id="how-we-build" className="scroll-mt-20 bg-[#EEE9DF]">
        <div className="mx-auto max-w-[1180px] px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="How we build"
              title="Understand the need. Design the solution. Build with purpose."
              description="We follow a structured process that connects business requirements to system design, development and future improvements."
            />
          </Reveal>

          <Reveal delay={0.05} className="mt-10">
            <ProcessExperience />
          </Reveal>

          <Reveal delay={0.08} className="mt-6">
            <div className="flex flex-col gap-3 rounded-xl border border-[#D9E5DB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-sm font-semibold text-[#24231F]">
                  Business needs first. Technology with purpose.
                </p>
                <p className="mt-1 text-sm leading-6 text-[#5F5B53]">
                  The solution should follow the business need—not the other way
                  around.
                </p>
              </div>
              <span className="text-xs font-medium text-[#004225]">
                Understand · Design · Build · Improve
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 07 — PRINCIPLE */}
      <section className="border-y border-[#E3DDD2] bg-white">
        <div className="mx-auto max-w-[900px] px-5 py-20 text-center sm:px-7 sm:py-24 lg:px-8 lg:py-28">
          <Reveal>
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9E5DB] bg-[#EAF1EB] text-[#004225]">
              <Workflow size={21} />
            </span>

            <SectionLabel>Our principle</SectionLabel>

            <h2 className="editorial-section-heading text-[32px] font-normal leading-[1.12] tracking-[-0.035em] text-[#24231F] sm:text-4xl lg:text-[44px]">
              Good software should make work clearer.
            </h2>

            <p className="mx-auto mt-5 max-w-[680px] text-[15px] leading-7 text-[#5F5B53] sm:text-lg sm:leading-8">
              We focus on practical systems that organize information, simplify
              workflows and help teams manage their day-to-day responsibilities.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 08 — FINAL CTA */}
      <section className="bg-[#F4F0E8] px-5 py-16 sm:px-7 sm:py-20 lg:px-8 lg:py-24">
        <Reveal className="mx-auto max-w-[1180px]">
          <div className="rounded-2xl border border-[#D9E5DB] bg-white px-6 py-12 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
              <div>
                <SectionLabel>Build what your business needs</SectionLabel>
                <h2 className="max-w-3xl text-[32px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#24231F] sm:text-4xl lg:text-[44px]">
                  Need software that fits your business process?
                </h2>
                <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#5F5B53] sm:text-lg sm:leading-8">
                  Tell us how your business operates, where your current process
                  falls short and what you need the system to support. We can
                  help define a practical solution around those requirements.
                </p>
              </div>

              <div className="flex flex-col items-start gap-3">
                <PrimaryButton href="/start-project">
                  Discuss Your Project
                  <ArrowRight size={16} />
                </PrimaryButton>
                <Link
                  href="/solutions"
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[#004225] transition-colors hover:text-[#326448]"
                >
                  Explore All Solutions
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#EAE5DC] pt-5 text-xs text-[#777167]">
              <span>Business needs first</span>
              <span className="hidden h-1 w-1 rounded-full bg-[#B8B1A5] sm:block" />
              <span>Technology second</span>
              <span className="hidden h-1 w-1 rounded-full bg-[#B8B1A5] sm:block" />
              <span>Designed around your workflow</span>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
