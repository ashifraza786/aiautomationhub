import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Pause, Play } from "lucide-react";

import { useEffect, useState } from "react";
import { Link } from "wouter";

import AIAutomationShowcase from "@/components/what-we-build/AIAutomationShowcase";
import CustomSoftwareShowcase from "@/components/what-we-build/CustomSoftwareShowcase";
import ERPShowcase from "@/components/what-we-build/ERPShowcase";
import WebsitesShowcase from "@/components/what-we-build/WebsitesShowcase";
import ServiceImage from "@/components/shared/ServiceImage";
import { serviceAssets } from "@/data/iconAssets";
import "./services.css";

const categories = [
  {
    id: "ai",
    number: "01",
    shortLabel: "AI Automation",
    title: "AI Automation & AI Agents",
    headline: "Automate Routine Work. Focus on Business Growth.",
    description:
      "Reduce repetitive tasks, improve response times and connect your existing business tools through intelligent automation built around your daily operations.",
    items: [
      "AI Agents & Assistants",
      "Workflow Automation",
      "WhatsApp & Lead Automation",
      "OCR & Document Intelligence",
      "API & Business Integrations",
    ],
    href: "/solutions/ai-automation",
    image: serviceAssets.ai,
    accent: "blue",
    visualTitle: "Workflow Builder",
    visualSubtitle: "Lead Automation",
  },
  {
    id: "software",
    number: "02",
    shortLabel: "Custom Software",
    title: "Custom Business Software",
    headline: "Replace Manual Processes With Connected Software.",
    description:
      "Build purpose-designed applications that bring business records, internal workflows and everyday operations into reliable digital systems.",
    items: [
      "Business Dashboards",
      "CRM & Internal Tools",
      "Billing & Inventory",
      "Custom Applications",
    ],
    href: "/solutions/custom-software",
    image: serviceAssets.software,
    accent: "blue",
    visualTitle: "Business Software",
    visualSubtitle: "Operations System",
  },
  {
    id: "erp",
    number: "03",
    shortLabel: "ERP & CRM",
    title: "ERP & CRM Development",
    headline: "Manage Your Business From One Connected System.",
    description:
      "Connect sales, inventory, billing, employees and reporting to reduce fragmented records and improve visibility across business operations.",
    items: [
      "Sales & Operations",
      "Inventory & Billing",
      "Employee Management",
      "Reporting & Business Data",
    ],
    href: "/solutions/erp-business-systems",
    image: serviceAssets.erp,
    accent: "violet",
    visualTitle: "Business Operations",
    visualSubtitle: "Connected ERP",
  },
  {
    id: "websites",
    number: "04",
    shortLabel: "Web & Apps",
    title: "Web & App Development",
    headline: "Turn Your Digital Presence Into Business Opportunities.",
    description:
      "Build professional websites, e-commerce stores and web applications that improve customer experience, strengthen your brand and support lead generation.",
    items: [
      "Business Websites",
      "E-commerce Platforms",
      "Landing Pages",
      "Portals & Web Apps",
    ],
    href: "/solutions/websites-digital-solutions",
    image: serviceAssets.websites,
    accent: "mint",
    visualTitle: "Digital Experience",
    visualSubtitle: "Business Website",
  },
  {
    id: "iot",
    number: "05",
    shortLabel: "AI & IoT",
    title: "AI & IoT Integration",
    headline: "Identify Operational Risks Before They Escalate.",
    description:
      "Connect compatible sensors, equipment and monitoring systems to business workflows so your team can identify unusual activity and respond to operational issues.",
    items: [
      "Sensor Integration",
      "Energy Monitoring",
      "Anomaly Detection",
      "Maintenance Alerts",
    ],
    href: "/services/ai-iot",
    image: serviceAssets.iot,
    accent: "blue",
    visualTitle: "Equipment monitor",
    visualSubtitle: "After-hours power",
    rows: ["Packaging line", "Cooling unit", "Workshop lights"],
  },
  {
    id: "analytics",
    number: "06",
    shortLabel: "Analytics & BI",
    title: "Data Analytics & Business Intelligence",
    headline: "Turn Business Data Into Better Decisions.",
    description:
      "Connect sales, expenses, customer records and operational data to understand performance, identify inefficiencies and support informed business decisions.",
    items: [
      "Data Integration",
      "Business Performance Reports",
      "Interactive Dashboards",
      "Exception Alerts",
    ],
    href: "/services/analytics",
    image: serviceAssets.analytics,
    accent: "blue",
    visualTitle: "Margin dashboard",
    visualSubtitle: "Order breakdown",
    rows: ["Product cost", "Shipping", "Gross margin"],
  },
  {
    id: "consulting",
    number: "07",
    shortLabel: "Consulting",
    title: "Technology Consulting",
    headline: "Invest in the Right Technology for Your Business.",
    description:
      "Understand your existing processes, identify improvement opportunities and develop a practical technology roadmap based on business priorities, cost and expected value.",
    items: [
      "Business Workflow Review",
      "Technology Selection",
      "Integration Planning",
      "Pilot & Roadmap Design",
    ],
    href: "/services/consulting",
    image: serviceAssets.consulting,
    accent: "blue",
    visualTitle: "Pilot planning",
    visualSubtitle: "Invoice processing",
    rows: ["Map approval steps", "Review exceptions", "Test with finance"],
  },
];

function getAccentClasses(accent: string) {
  if (accent === "violet") {
    return {
      icon: "border-violet/20 bg-violet/5 text-violet",
      active:
        "border-violet/40 bg-violet/[0.08] text-foreground shadow-[0_0_24px_rgba(223,117,75,0.10)]",
      dot: "bg-violet",
    };
  }

  if (accent === "mint") {
    return {
      icon: "border-mint/20 bg-mint/5 text-mint",
      active:
        "border-mint/35 bg-mint/[0.06] text-foreground shadow-[0_0_24px_rgba(56,217,197,0.08)]",
      dot: "bg-mint",
    };
  }

  return {
    icon: "border-primary/20 bg-primary/5 text-primary",
    active:
      "border-primary/40 bg-primary/[0.07] text-foreground shadow-[0_0_24px_rgba(184,62,24,0.10)]",
    dot: "bg-primary",
  };
}

function CategoryVisual({
  category,
}: {
  category: (typeof categories)[number];
}) {
  const accent = getAccentClasses(category.accent);

  return (
    <div className="relative h-full min-h-[430px] overflow-hidden rounded-xl border border-border/80 bg-background/70 p-4 sm:p-5 lg:p-6">
      {/* Ambient system glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(184,62,24,0.10),transparent_36%),radial-gradient(circle_at_20%_85%,rgba(56,217,197,0.045),transparent_30%)]"
        aria-hidden="true"
      />

      <div className="relative flex h-full flex-col">
        {/* Visual header */}
        <div className="flex items-center justify-between border-b border-border/70 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={[
                "flex h-9 w-9 items-center justify-center rounded-lg border",
                accent.icon,
              ].join(" ")}
            >
              <ServiceImage
                src={category.image}
                alt=""
                size={24}
                loading="eager"
              />
            </div>

            <div>
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {category.visualTitle}
              </span>

              <p className="mt-1 text-sm font-semibold text-foreground">
                {category.visualSubtitle}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-mint/15 bg-mint/5 px-2.5 py-1 text-[9px] font-medium text-mint">
            <span className="h-1.5 w-1.5 rounded-full bg-mint" />
            Example
          </span>
        </div>

        {/* Concept visual */}
        <AnimatePresence mode="wait">
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex flex-1 flex-col justify-center"
          >
            {category.id === "ai" ? (
              <AIAutomationShowcase embedded />
            ) : category.id === "software" ? (
              <CustomSoftwareShowcase />
            ) : category.id === "erp" ? (
              <ERPShowcase />
            ) : category.id === "websites" ? (
              <WebsitesShowcase />
            ) : (
              <div className="build-sample">
                <strong>
                  {category.id === "iot"
                    ? "Power draw at 9 pm"
                    : category.id === "analytics"
                      ? "Share of order revenue"
                      : "Pilot checklist"}
                </strong>
                {category.rows?.map((row, i) => {
                  const value =
                    category.id === "iot"
                      ? [12, 68, 34][i]
                      : category.id === "analytics"
                        ? [62, 12, 26][i]
                        : [100, 60, 0][i];
                  return (
                    <div key={row}>
                      <div className="flex justify-between gap-2">
                        <span>{row}</span>
                        <b>
                          {category.id === "iot"
                            ? value / 10 + " kW"
                            : category.id === "analytics"
                              ? value + "%"
                              : ["Done", "In review", "Pending"][i]}
                        </b>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-border">
                        <motion.div
                          className="h-full rounded-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: value + "%" }}
                          transition={{ duration: 0.65, delay: i * 0.14 }}
                        />
                      </div>
                    </div>
                  );
                })}
                <p>
                  {category.id === "iot"
                    ? "Check why the packaging line is drawing power after shutdown."
                    : category.id === "analytics"
                      ? "Shipping takes 12% of this order’s revenue. Compare delivery options."
                      : "Next step — agree on who approves disputed invoices."}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Visual footer */}
        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
          <div className="flex items-center gap-2">
            <ServiceImage src={serviceAssets.workflow} alt="" size={14} />

            <span className="text-[9px] font-medium text-muted-foreground">
              Concept system view
            </span>
          </div>

          <span className="text-[9px] font-semibold tracking-[0.08em] text-muted-foreground">
            {category.number} / 07
          </span>
        </div>
      </div>
    </div>
  );
}

export default function WhatWeBuild() {
  const [activeCategory, setActiveCategory] = useState("ai");
  const [isPaused, setIsPaused] = useState(true);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const el = document.getElementById("build-" + activeCategory);
    const scroller = el?.parentElement?.parentElement;
    if (el && scroller)
      scroller.scrollLeft =
        el.offsetLeft - (scroller.clientWidth - el.offsetWidth) / 2;
  }, [activeCategory]);

  const active =
    categories.find((category) => category.id === activeCategory) ??
    categories[0];

  useEffect(() => {
    if (isPaused || hover) return;

    const timer = window.setInterval(() => {
      setActiveCategory((current) => {
        const currentIndex = categories.findIndex(
          (category) => category.id === current,
        );

        const nextIndex = (currentIndex + 1) % categories.length;

        return categories[nextIndex].id;
      });
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPaused, hover]);

  return (
    <section
      id="solutions"
      className="build-revised section-feature section-fade-divider !pt-[32px] sm:!pt-[36px] md:!pt-[40px] lg:!pt-[48px]"
      aria-labelledby="what-we-build-heading"
    >
      <div className="container">
        {/* ================================================================
            SECTION INTRO
           ================================================================= */}

        <div className="section-intro-left">
          <motion.p
            className="section-eyebrow type-eyebrow editorial-eyebrow"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
          >
            WHAT WE BUILD
          </motion.p>

          <motion.h2
            id="what-we-build-heading"
            className="section-title type-section-title editorial-section-heading font-medium"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, delay: 0.05 }}
          >
            Explore our capabilities — from automating everyday tasks and
            connecting business systems to building digital platforms that
            support your next stage of growth.
          </motion.h2>

          <motion.p
            className="section-description type-body-large"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            From intelligent automation to custom software, ERP systems and
            digital experiences, we build technology around your workflows, your
            team and your business goals.
          </motion.p>
        </div>

        {/* ================================================================
            CATEGORY TABS
           ================================================================= */}

        <motion.div
          className="relative mt-6 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <div
            className="flex min-w-max gap-2"
            role="tablist"
            aria-label="What we build"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  id={"build-" + category.id}
                  tabIndex={isActive ? 0 : -1}
                  aria-controls="build-detail"
                  onFocus={() => setIsPaused(true)}
                  onKeyDown={(e) => {
                    const n = categories.length,
                      pos = categories.indexOf(category);
                    const next = (
                      {
                        ArrowLeft: (pos + n - 1) % n,
                        ArrowRight: (pos + 1) % n,
                        Home: 0,
                        End: n - 1,
                      } as Record<string, number>
                    )[e.key];
                    if (typeof next === "number") {
                      e.preventDefault();
                      setActiveCategory(categories[next].id);
                      document
                        .getElementById("build-" + categories[next].id)
                        ?.focus();
                    }
                  }}
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setIsPaused(true);
                  }}
                  className={[
                    "inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-all duration-250",
                    isActive
                      ? "border-primary/40 bg-primary/[0.08] text-foreground shadow-[0_0_22px_rgba(184,62,24,0.08)]"
                      : "border-border/80 bg-surface/60 text-muted-foreground hover:border-border hover:bg-elevated/70 hover:text-foreground",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "text-[10px] tracking-[0.08em]",
                      isActive ? "text-primary" : "text-muted-foreground",
                    ].join(" ")}
                  >
                    {category.number}
                  </span>

                  {category.shortLabel}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ================================================================
            SINGLE ACTIVE SHOWCASE
           ================================================================= */}

        <motion.article
          role="tabpanel"
          id="build-detail"
          aria-labelledby={"build-" + active.id}
          onFocus={() => setIsPaused(true)}
          className="relative mt-5 overflow-hidden rounded-2xl border border-primary/20 bg-elevated/70 shadow-[0_0_65px_rgba(184,62,24,0.055)]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(184,62,24,0.10),transparent_35%),radial-gradient(circle_at_20%_90%,rgba(56,217,197,0.045),transparent_30%)]"
            aria-hidden="true"
          />

          <div className="relative grid lg:grid-cols-[0.9fr_1.1fr]">
            {/* ------------------------------------------------------------
                LEFT — ACTIVE CATEGORY CONTENT
               ------------------------------------------------------------ */}

            <div className="p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-primary">
                      {active.number}
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {active.id === "ai"
                        ? "Core Capability"
                        : "Business Capability"}
                    </span>
                  </div>

                  <div
                    className={[
                      "mt-8 flex h-11 w-11 items-center justify-center rounded-xl border",
                      getAccentClasses(active.accent).icon,
                    ].join(" ")}
                  >
                    <ServiceImage
                      src={active.image}
                      alt=""
                      size={28}
                      loading="eager"
                    />
                  </div>

                  <h3 className="mt-5 text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
                    {active.title}
                  </h3>

                  <p className="mt-3 max-w-[520px] text-xl font-semibold leading-[1.4] tracking-[-0.02em] text-foreground">
                    {active.headline}
                  </p>

                  <p className="mt-4 max-w-[540px] text-[15px] leading-7 text-muted-foreground">
                    {active.description}
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {active.items.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2.5 text-xs text-muted-foreground"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary">
                          <Check className="h-3 w-3" />
                        </span>

                        {item}
                      </div>
                    ))}
                  </div>

                  <Link
                    href={active.href}
                    className="group mt-8 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {active.id === "iot"
                      ? "Explore AI & IoT"
                      : active.id === "analytics"
                        ? "Explore analytics"
                        : active.id === "consulting"
                          ? "Explore consulting"
                          : "Explore " + active.shortLabel}
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* ------------------------------------------------------------
                RIGHT — ACTIVE VISUAL
               ------------------------------------------------------------ */}

            <div className="border-t border-border/70 p-4 sm:p-6 lg:border-l lg:border-t-0 lg:p-8">
              <CategoryVisual category={active} />
            </div>
          </div>
        </motion.article>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-primary">
          <Link href="/solutions/business-growth">
            Business growth & digital marketing ↗
          </Link>
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 cursor-pointer"
            onClick={() => setIsPaused((previous) => !previous)}
          >
            {isPaused ? <Play size={15} /> : <Pause size={15} />}
            {isPaused ? "Play" : "Pause"} slideshow
          </button>
        </div>

        {/* ================================================================
            CONVERSION
           ================================================================= */}

        <motion.div
          className="mt-10 flex flex-col gap-5 border-t border-border/70 pt-7 md:flex-row md:items-center md:justify-between"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Not sure where to start?
            </span>

            <p className="mt-2 text-sm text-foreground">
              Tell us what you want to improve. We'll help you explore the right
              approach for your business.
            </p>
          </div>

          <Link
            href="/start-project"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_rgba(184,62,24,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/95 hover:shadow-[0_0_32px_rgba(184,62,24,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Discuss Your Requirements
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

