import { useState, useEffect } from "react";
import { productIdeas } from "../layout/navigation";
import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import ServiceImage from "@/components/shared/ServiceImage";
import { serviceAssets, solutionAssets } from "@/data/iconAssets";

const stages = [
  {
    number: "01",
    title: "Digital Presence",
    description:
      "Build professional digital platforms that connect businesses with their customers.",
    image: serviceAssets.websites,
    color: "blue",
  },
  {
    number: "02",
    title: "Business Systems",
    description:
      "Connect customer records, business operations and internal processes through reliable software.",
    image: serviceAssets.erp,
    color: "blue",
  },
  {
    number: "03",
    title: "Automation",
    description:
      "Reduce repetitive work through connected workflows, integrations and intelligent automation.",
    image: serviceAssets.automation,
    color: "violet",
  },
  {
    number: "04",
    title: "Intelligence",
    description:
      "Use AI and business data to support informed decisions and operational improvements.",
    image: serviceAssets.ai,
    color: "violet",
  },
  {
    number: "05",
    title: "SaaS Products",
    description:
      "Transform validated business solutions into configurable, scalable subscription-based software.",
    image: serviceAssets.software,
    color: "mint",
  },
];
const productIconAssets: readonly string[] = [
  solutionAssets.reception,
  solutionAssets.payments,
  solutionAssets.access,
  solutionAssets.energy,
  solutionAssets.inventory,
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function FutureVision() {
  const [selected, setSelected] = useState(0);
  const product = productIdeas[selected];
  useEffect(() => {
    let frame = 0;

    function sync() {
      const index = productIdeas.findIndex(
        (product) => window.location.hash === "#product-" + product.id,
      );

      if (index < 0) return;

      setSelected(index);

      window.cancelAnimationFrame(frame);

      frame = window.requestAnimationFrame(() => {
        document
          .getElementById("product-ideas")
          ?.scrollIntoView({ block: "start" });
      });
    }

    sync();

    window.addEventListener("hashchange", sync);

    return () => {
      window.removeEventListener("hashchange", sync);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  const reduceMotion = useReducedMotion();

  const reveal = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 20 },
    whileInView: reduceMotion ? undefined : { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.65, delay, ease },
  });

  return (
    <section
      id="future-vision"
      style={{ scrollMarginTop: 116 }}
      aria-labelledby="future-vision-heading"
      className="section-feature section-fade-divider relative isolate overflow-hidden"
    >
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[15%] h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-primary/[0.055] blur-[130px]" />
        <div className="absolute right-[-12%] top-[45%] h-[360px] w-[360px] rounded-full bg-primary/[0.045] blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(150,165,190,.65) 1px,transparent 1px),linear-gradient(90deg,rgba(150,165,190,.65) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "linear-gradient(to bottom,transparent,black 15%,black 80%,transparent)",
          }}
        />
      </div>

      <div className="container relative">
        {/* Intro */}
        <motion.div {...reveal()} className="mx-auto max-w-[900px] text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.055] px-3.5 py-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-primary opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Future vision · SaaS products
            </span>
          </div>

          <h2
            id="future-vision-heading"
            style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
            className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[64px]"
          >
            Solving today's challenges.
            <span className="mt-1 block pb-2 text-primary">
              Building tomorrow's technology.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-[660px] text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
            When several teams face the same problem, we look for ways to turn a
            custom workflow into software they can configure and reuse.
          </p>
        </motion.div>

        {/* Journey label */}
        <motion.div
          {...reveal(0.08)}
          className="mt-14 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4 md:mt-16"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              The evolution
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              How a workflow becomes a product.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Our long-term roadmap
          </span>
        </motion.div>

        {/* Five-stage journey */}
        <div className="relative mt-6">
          {/* Connected rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[21px] top-5 w-px bg-gradient-to-b from-primary/50 via-primary/40 to-primary/50 md:hidden"
          />

          <div className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-5">
            {stages.map((stage, index) => {
              const isAutomation = index === 2;
              const isFuture = index === 4;

              const iconColor =
                stage.color === "mint"
                  ? "text-primary"
                  : stage.color === "violet"
                    ? "text-primary"
                    : "text-primary";

              const iconSurface =
                stage.color === "mint"
                  ? "border-primary/25 bg-primary/[0.07]"
                  : stage.color === "violet"
                    ? "border-primary/25 bg-primary/[0.07]"
                    : "border-primary/25 bg-primary/[0.07]";

              return (
                <motion.article
                  key={stage.number}
                  {...reveal(index * 0.07)}
                  className={[
                    "group relative min-w-0 rounded-2xl border p-5 transition-all duration-300 md:p-5",
                    isAutomation
                      ? "border-primary/35 bg-gradient-to-br from-primary/[0.12] via-surface to-surface shadow-[0_12px_55px_rgba(184,62,24,0.09)] hover:border-primary/55"
                      : isFuture
                        ? "border-primary/20 bg-gradient-to-br from-primary/[0.06] to-surface hover:border-primary/35"
                        : "border-border/80 bg-surface/65 hover:border-primary/25 hover:bg-elevated/80",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={[
                        "font-mono text-[11px] tracking-[0.14em]",
                        isFuture
                          ? "text-primary"
                          : isAutomation
                            ? "text-primary"
                            : "text-muted-foreground",
                      ].join(" ")}
                    >
                      / {stage.number}
                    </span>

                    {isAutomation && (
                      <span className="rounded-full border border-primary/25 bg-primary/[0.08] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-primary">
                        Key enabler
                      </span>
                    )}

                    {isFuture && (
                      <span className="rounded-full border border-primary/20 px-2 py-1 text-[9px] font-medium uppercase tracking-[0.1em] text-primary">
                        Vision
                      </span>
                    )}
                  </div>

                  <div className="relative mt-7 flex items-center">
                    <div
                      className={[
                        "flex h-12 w-12 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105",
                        iconSurface,
                      ].join(" ")}
                    >
                      <ServiceImage src={stage.image} alt="" size={20} />
                    </div>

                    {index < stages.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="absolute left-[60px] right-[-20px] hidden h-px bg-gradient-to-r from-border to-transparent xl:block"
                      />
                    )}
                  </div>

                  <h3 className="mt-6 text-[17px] font-semibold leading-snug tracking-[-0.025em] text-foreground">
                    {stage.title}
                  </h3>

                  <p className="mt-3 text-[13px] leading-[1.8] text-muted-foreground">
                    {stage.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2">
                    <span
                      className={[
                        "h-1 w-7 rounded-full transition-all duration-300 group-hover:w-11",
                        isFuture
                          ? "bg-primary/60"
                          : isAutomation
                            ? "bg-primary/70"
                            : "bg-primary/50",
                      ].join(" ")}
                    />
                    <span className="text-[9px] uppercase tracking-[0.13em] text-muted-foreground/70">
                      {isFuture
                        ? "Long-term direction"
                        : isAutomation
                          ? "Practical starting point"
                          : "Building block"}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Premium vision panel */}
        <motion.div
          id="product-ideas"
          style={{ scrollMarginTop: 116 }}
          {...reveal(0.12)}
          className="relative mt-8 overflow-hidden rounded-3xl border border-border/80 bg-[#242524] p-6 sm:p-9 lg:mt-10 lg:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-70px] top-[-150px] h-[340px] w-[340px] rounded-full bg-primary/[0.10] blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[-160px] left-[35%] h-[260px] w-[260px] rounded-full bg-primary/[0.07] blur-[90px]"
          />

          <div className="relative">
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#ffad88]">
              <ServiceImage
                src={serviceAssets.workflow}
                alt=""
                size={17}
                className="brightness-0 invert"
              />
              Product roadmap
            </p>
            <h3
              className="mt-3 text-3xl sm:text-4xl text-white"
              style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
            >
              Five ideas we’re exploring
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[#eee5dc]">
              These are early concepts. Subscriptions are unavailable, and
              pricing and release dates are undecided.
            </p>
            <div
              role="group"
              aria-label="Product concepts"
              className="my-6 flex flex-wrap gap-2"
            >
              {productIdeas.map(({ title, id }, i) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={i === selected}
                  aria-controls="product-detail"
                  className={
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffad88] " +
                    (i === selected
                      ? "bg-[#f6e9de] text-[#812c10] border-[#f6e9de]"
                      : "text-white border-white/30 hover:border-[#ffad88]")
                  }
                  onClick={() => {
                    setSelected(i);
                    history.replaceState(history.state, "", "#product-" + id);
                  }}
                >
                  <ServiceImage
                    src={productIconAssets[i] ?? serviceAssets.software}
                    alt=""
                    size={16}
                    className={i === selected ? "" : "brightness-0 invert"}
                  />
                  {title}
                </button>
              ))}
            </div>
            <div
              id="product-detail"
              aria-live="polite"
              aria-atomic="true"
              className="border-t border-white/20 pt-6"
            >
              <motion.div
                key={product.id}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid gap-6 lg:grid-cols-[1.5fr_1fr]"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#ffad88]">
                    {product.audience}
                  </p>
                  <h4 className="mt-2 text-xl font-semibold text-white">
                    {product.title}
                  </h4>
                  <p className="mt-2 max-w-2xl text-[#eee5dc] leading-7">
                    {product.example}
                  </p>
                </div>
                <ul className="grid content-center gap-3">
                  {product.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm text-white"
                    >
                      <CheckCircle2 aria-hidden size={17} color="#ffad88" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-bold">
              <a
                href={`/start-project?topic=${encodeURIComponent(
                  product.title,
                )}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#b83e18] hover:bg-[#973312] px-5 min-h-12 text-white"
              >
                Discuss a custom solution <ArrowUpRight size={17} />
              </a>
              <a
                href="/solutions"
                className="inline-flex items-center gap-2 min-h-12 text-white hover:underline"
              >
                Explore our solutions <ArrowRight size={17} />
              </a>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute right-6 top-6 hidden h-7 w-7 border-r border-t border-white/10 sm:block"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-6 hidden h-7 w-7 border-b border-l border-white/10 sm:block"
          />
        </motion.div>

        <p className="mx-auto mt-5 max-w-[650px] text-center text-[11px] leading-5 text-muted-foreground/75">
          Need a solution for your business today? We can explore a custom
          implementation based on your requirements, existing systems and
          operational priorities.
        </p>
      </div>
    </section>
  );
}
