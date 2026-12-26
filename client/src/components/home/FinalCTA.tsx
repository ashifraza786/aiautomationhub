import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { ArrowRight, ArrowUpRight } from "lucide-react";

import ServiceImage from "@/components/shared/ServiceImage";
import { serviceAssets, contactAssets } from "@/data/iconAssets";

const palette = {
  ivory: "#FAF6EF",
  sage: "#F6E9DE",
  green: "#B83E18",
  charcoal: "#242524",
  gray: "#54534F",
  white: "#FFFFFF",
  border: "#DDD6CA",
};

const capabilities = [
  {
    image: serviceAssets.ai,
    label: "AI Automation",
  },
  {
    image: serviceAssets.websites,
    label: "Website & App Development",
  },
  {
    image: serviceAssets.software,
    label: "Custom Software",
  },
  {
    image: serviceAssets.erp,
    label: "ERP & CRM",
  },
  {
    image: serviceAssets.iot,
    label: "AI & IoT Integration",
  },
  {
    image: serviceAssets.analytics,
    label: "Data Analytics & BI",
  },
  {
    image: serviceAssets.consulting,
    label: "Technology Consulting",
  },
] as const;

export default function FinalCTA() {
  const [topics, setTopics] = useState<string[]>([]);
  const query = new URLSearchParams();
  topics.forEach((topic) => query.append("topic", topic));
  const request = topics.length
    ? "/start-project?" + query.toString()
    : "/start-project";
  const message =
    "Hello AI Automation Hub, I’d like to request a free consultation" +
    (topics.length ? " about " + topics.join(", ") : "") +
    ".";
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="section-feature section-fade-divider relative overflow-hidden"
      style={{
        backgroundColor: palette.ivory,
        color: palette.charcoal,
        fontFamily: '"Manrope", sans-serif',
        scrollMarginTop: 116,
      }}
    >
      {/* Soft, neutral background detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/2 top-1/2 h-[420px] w-[720px] max-w-[100vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px]"
          style={{ backgroundColor: "rgba(184,62,24,0.045)" }}
        />

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(84,83,79,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(84,83,79,0.045) 1px, transparent 1px)",
            backgroundSize: "54px 54px",
            maskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 76%)",
          }}
        />
      </div>

      <div className="container relative">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{
            duration: reduceMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative overflow-hidden rounded-[24px] border px-5 py-12 sm:px-9 sm:py-16 lg:px-16 lg:py-[76px]"
          style={{
            backgroundColor: palette.sage,
            borderColor: palette.border,
            boxShadow: "0 18px 55px rgba(36,37,36,0.055)",
          }}
        >
          {/* Restrained top accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[14%] top-0 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(184,62,24,0.35), transparent)",
            }}
          />

          {/* Subtle green ambient detail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full blur-[90px]"
            style={{ backgroundColor: "rgba(184,62,24,0.055)" }}
          />

          <div className="relative mx-auto max-w-[850px] text-center">
            {/* Eyebrow */}
            <div
              className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border px-3.5 py-2"
              style={{
                borderColor: "rgba(184,62,24,0.16)",
                backgroundColor: "rgba(255,255,255,0.68)",
              }}
            >
              <ServiceImage src={serviceAssets.consulting} alt="" size={14} />

              <span
                className="text-[10px] font-semibold uppercase tracking-[0.13em] sm:text-[11px]"
                style={{ color: palette.green }}
              >
                Free consultation
              </span>
            </div>

            {/* Headline */}
            <h2
              id="final-cta-heading"
              className="mx-auto mt-7 max-w-[800px] text-[clamp(36px,5.2vw,64px)] font-semibold leading-[1.08] tracking-[-0.045em]"
              style={{
                color: palette.charcoal,
                fontFamily: "DM Serif Display, serif",
                fontWeight: 400,
                display: "block",
              }}
            >
              Have a business challenge
              <br className="hidden sm:block" />{" "}
              <span style={{ color: palette.green }}>
                or an idea worth building?
              </span>
            </h2>

            {/* Supporting copy */}
            <p
              className="mx-auto mt-6 max-w-[650px] text-[15px] leading-7 sm:text-[17px] sm:leading-8"
              style={{ color: palette.gray }}
            >
              Let's explore how intelligent automation, custom software and
              digital technology could help your business. Share your
              requirements and we'll discuss the right approach for your goals.
            </p>
            <fieldset className="mt-7">
              <legend className="mx-auto text-sm font-semibold">
                What would you like to discuss?{" "}
                <span className="font-normal text-[#54534f]">(optional)</span>
              </legend>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {capabilities.map(({ image, label }) => {
                  const chosen = topics.includes(label);
                  return (
                    <button
                      type="button"
                      key={label}
                      aria-pressed={chosen}
                      onClick={() =>
                        setTopics((prev) =>
                          prev.includes(label)
                            ? prev.filter((x) => x !== label)
                            : [...prev, label],
                        )
                      }
                      className={
                        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83e18] " +
                        (chosen
                          ? "bg-[#242524] text-white border-[#242524]"
                          : "bg-white text-[#242524] border-[#ddd6ca] hover:border-[#b83e18]")
                      }
                    >
                      <ServiceImage
                        src={image}
                        alt=""
                        size={16}
                        className={chosen ? "brightness-0 invert" : ""}
                      />
                      {label}
                      {chosen && <span aria-hidden>✓</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {/* Primary and secondary actions */}
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <a
                href={request}
                className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border px-3 sm:px-6 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
                style={{
                  backgroundColor: palette.green,
                  borderColor: palette.green,
                  color: palette.white,
                  boxShadow: "0 6px 18px rgba(184,62,24,0.14)",
                }}
              >
                Request a free consultation
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="/work"
                className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border bg-white px-3 sm:px-6 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
                style={{
                  borderColor: palette.border,
                  color: palette.charcoal,
                }}
              >
                Explore our work
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  style={{ color: palette.green }}
                  aria-hidden="true"
                />
              </a>
            </div>

            <a
              href={
                "https://wa.me/919262838454?text=" + encodeURIComponent(message)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 mt-4 items-center justify-center gap-2 text-sm font-semibold text-[#963111] hover:underline focus-visible:outline-2 focus-visible:outline-[#b83e18]"
            >
              <img
                src="/images/brands/whatsapp-icon.svg"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 shrink-0 object-contain"
                aria-hidden="true"
              />
              Chat on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p
              className="mx-auto mt-5 max-w-lg text-xs leading-6"
              style={{ color: palette.gray }}
            >
              Free initial consultation. No obligation to proceed. Project
              scope, timelines and pricing will be discussed according to your
              requirements.
            </p>
          </div>
          {/* Minimal corner details */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-[8%] h-16 w-px"
            style={{
              background:
                "linear-gradient(to top, rgba(184,62,24,0.16), transparent)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-[8%] h-16 w-px"
            style={{
              background:
                "linear-gradient(to top, rgba(184,62,24,0.16), transparent)",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
