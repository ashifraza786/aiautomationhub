import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";

import brandLogo from "../../assets/logo-aiautomationhub.webp";

/* ========================================
   CONTACT CONFIGURATION
======================================== */

const PHONE = "+91 9262838454";
const PHONE_CLEAN = "+919262838454";
const EMAIL = "helloaiautomationhub@gmail.com";

const WHATSAPP_URL =
  "https://wa.me/919262838454?text=Hello%20AIAutomationHub%2C%20I%20want%20to%20discuss%20a%20project.";

const INSTAGRAM_URL = "https://www.instagram.com/aiautomationhub_03";

/* ========================================
   LOCAL BRAND ASSETS
======================================== */

const FOOTER_ICONS = {
  phone: "/images/brands/phone-call.svg",
  email: "/images/brands/gmail.svg",
  whatsapp: "/images/brands/whatsapp-icon.svg",
  location: "/images/brands/location.svg",
  instagram: "/images/brands/instagram-2016-5.svg",
} as const;

/* ========================================
   SHARED STYLES
======================================== */

const linkClass =
  "group inline-flex items-center gap-2 text-[13px] text-[#D4CAC1] transition-colors duration-200 hover:text-white";
const headingClass =
  "text-[11px] font-semibold uppercase tracking-[0.18em] !text-[#F4F0E8]";

const contactLabelClass =
  "block text-[10px] uppercase tracking-[0.12em] text-[#C4B9B1]";

const contactValueClass =
  "mt-1 block text-[12px] text-slate-300 transition-colors group-hover:text-white";

/* ========================================
   REUSABLE FOOTER ICON
======================================== */

interface FooterIconProps {
  src: string;
  compact?: boolean;
}

function FooterIcon({ src, compact = false }: FooterIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`
        flex shrink-0
        items-center justify-center
        overflow-hidden rounded-lg
        border border-white/10
        bg-white
        transition-transform duration-300
        motion-safe:group-hover:scale-105
        ${compact ? "h-8 w-8" : "h-10 w-10"}
      `}
    >
      <img
        src={src}
        alt=""
        width={compact ? 22 : 26}
        height={compact ? 22 : 26}
        className={`
          block object-contain object-center
          ${compact ? "h-[22px] w-[22px]" : "h-[26px] w-[26px]"}
        `}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </span>
  );
}

/* ========================================
   MAIN FOOTER COMPONENT
======================================== */

export default function Footer() {
  const reduceMotion = useReducedMotion();

  return (
    <footer
      id="site-footer"
      role="contentinfo"
      className="relative isolate overflow-hidden border-t border-white/[0.08] bg-[#242524] text-white"
    >
      {/* ========================================
          AMBIENT BACKGROUND
      ======================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-[8%] top-[-220px] h-[420px] w-[520px] rounded-full bg-primary/[0.09] blur-[130px]" />

        <div className="absolute right-[-140px] top-[100px] h-[350px] w-[350px] rounded-full bg-primary/[0.055] blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.5) 1px,transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to bottom,black,transparent 90%)",
          }}
        />
      </div>

      <div className="container relative">
        {/* ========================================
            CONTACT CTA
        ======================================== */}

        <div className="relative -mt-px border-x border-b border-white/[0.08] bg-white/[0.025] px-5 py-7 sm:px-8 md:flex md:items-center md:justify-between md:gap-8 md:px-10 md:py-9">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white p-1.5 shadow-md">
              <img
                src={brandLogo}
                alt="AI Automation Hub"
                width={44}
                height={44}
                className="block h-full w-full object-contain"
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFAF88]">
                Have a project in mind?
              </p>
              <h2
                style={{
                  fontFamily: "DM Serif Display, serif",
                  color: "#F4F0E8",
                }}
                className="mt-2 text-3xl font-normal tracking-[-0.03em] sm:text-4xl"
              >
                What would you like to improve?
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#D4CAC1]">
                Tell us what your business needs. We’ll explore the right
                digital solution together.
              </p>
            </div>
          </div>

          <Link
            href="/start-project"
            className="group mt-6 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_6px_24px_rgba(184,62,24,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_32px_rgba(184,62,24,0.27)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#242524] md:mt-0"
          >
            Start Your Project
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* ========================================
            MAIN FOOTER COLUMNS
        ======================================== */}

        <div className="grid gap-12 py-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1fr] lg:gap-12 lg:py-16">
          {/* BRAND */}

          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="AI AutomationHub home"
              className="group inline-flex items-center gap-4"
            >
              {/* Official company logo */}

              <div className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.10] bg-[#363532] p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.22)] sm:h-[68px] sm:w-[68px]">
                <img
                  src={brandLogo}
                  alt="AI AutomationHub official logo"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>

              {/* Brand name */}

              <span className="whitespace-nowrap text-[19px] font-semibold tracking-[-0.045em] text-white sm:text-[21px]">
                AI Automation
                <span className="text-[#FFAF88]">Hub</span>
              </span>
            </Link>

            <p className="mt-5 max-w-[330px] text-[13px] leading-7 text-[#D4CAC1]">
              Business-focused digital solutions, custom software and
              intelligent automation — designed around the way you work.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              <span className="h-px w-8 bg-primary/70" />

              <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#C4B9B1]">
                Business technology
              </span>
            </div>
          </div>

          {/* ========================================
              SOLUTIONS
          ======================================== */}

          <nav aria-label="Footer solutions">
            <h3 className={headingClass}>Solutions</h3>

            <ul className="mt-6 space-y-4">
              <li>
                <Link className={linkClass} href="/solutions/ai-automation">
                  AI Automation
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/solutions/custom-software">
                  Custom Software
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                </Link>
              </li>

              <li>
                <Link
                  className={linkClass}
                  href="/solutions/erp-business-systems"
                >
                  ERP &amp; Business Systems
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                </Link>
              </li>

              <li>
                <Link
                  className={linkClass}
                  href="/solutions/websites-digital-solutions"
                >
                  Websites &amp; Digital
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/solutions/business-growth">
                  Business Growth
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-70" />
                </Link>
              </li>
            </ul>
          </nav>

          {/* ========================================
              EXPLORE
          ======================================== */}

          <nav aria-label="Footer company links">
            <h3 className={headingClass}>Explore</h3>

            <ul className="mt-6 space-y-4">
              <li>
                <Link className={linkClass} href="/technology">
                  Technology
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/work">
                  Selected Work
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/process">
                  Our Process
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/about">
                  About Us
                </Link>
              </li>

              <li>
                <Link className={linkClass} href="/start-project">
                  Start a Project
                </Link>
              </li>
            </ul>
          </nav>

          {/* ========================================
              CONTACT — LOCAL SVG ASSETS
          ======================================== */}

          <div className="min-w-0">
            <h3 className={headingClass}>Get in touch</h3>

            <div className="mt-6 space-y-5">
              {/* PHONE */}

              <a
                href={`tel:${PHONE_CLEAN}`}
                className="group flex items-start gap-3"
                aria-label={`Call ${PHONE}`}
              >
                <FooterIcon src={FOOTER_ICONS.phone} />

                <span className="min-w-0 pt-1">
                  <span className={contactLabelClass}>Call us</span>

                  <span className={`${contactValueClass} break-words`}>
                    {PHONE}
                  </span>
                </span>
              </a>

              {/* EMAIL */}

              <a
                href={`mailto:${EMAIL}?subject=Project%20Inquiry`}
                className="group flex items-start gap-3"
                aria-label={`Email ${EMAIL}`}
              >
                <FooterIcon src={FOOTER_ICONS.email} />

                <span className="min-w-0 pt-1">
                  <span className={contactLabelClass}>Email us</span>

                  <span className={`${contactValueClass} break-all leading-5`}>
                    {EMAIL}
                  </span>
                </span>
              </a>

              {/* WHATSAPP */}

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3"
                aria-label="Chat with AI AutomationHub on WhatsApp"
              >
                <FooterIcon src={FOOTER_ICONS.whatsapp} />

                <span className="min-w-0 pt-1">
                  <span className={contactLabelClass}>Quick conversation</span>

                  <span className={contactValueClass}>Chat on WhatsApp</span>
                </span>
              </a>

              {/* LOCATION */}

              <div className="flex items-start gap-3">
                <FooterIcon src={FOOTER_ICONS.location} />

                <span className="min-w-0 pt-1">
                  <span className={contactLabelClass}>Based in</span>

                  <span className={contactValueClass}>India</span>
                </span>
              </div>
            </div>

            {/* ========================================
                INSTAGRAM
            ======================================== */}

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow AI AutomationHub on Instagram"
              className="
                group mt-6 inline-flex min-h-11
                max-w-full items-center gap-2.5
                rounded-lg
                border border-white/[0.09]
                bg-white/[0.025]
                px-3 py-1.5
                text-xs text-slate-300
                transition-all duration-300
                hover:border-[#E1306C]/40
                hover:bg-white/[0.06]
                hover:text-white
              "
            >
              <FooterIcon src={FOOTER_ICONS.instagram} compact />

              <span className="min-w-0 break-all">@aiautomationhub_03</span>

              <ArrowUpRight className="h-3 w-3 shrink-0 text-[#C4B9B1] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        {/* ========================================
            COPYRIGHT & LEGAL
        ======================================== */}

        <div className="flex flex-col gap-4 border-t border-white/[0.09] py-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[11px] text-[#C4B9B1]">
            © {new Date().getFullYear()} AI AutomationHub. All rights reserved.
          </p>

          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link className={linkClass} href="/privacy-policy">
              Privacy Policy
            </Link>

            <Link className={linkClass} href="/terms-and-conditions">
              Terms &amp; Conditions
            </Link>

            <button
              type="button"
              className={linkClass}
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: reduceMotion ? "instant" : "smooth",
                })
              }
            >
              Back to top ↑
            </button>
          </nav>
        </div>
      </div>

      {/* ========================================
          ANIMATED BRAND SIGNATURE
      ======================================== */}

      <div className="relative mb-8 overflow-hidden border-t border-white/[0.07] py-10 sm:mb-10 sm:py-14 lg:py-16">
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? undefined : { opacity: [0.12, 0.3, 0.12] }}
          transition={{
            duration: 7,
            repeat: reduceMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[90px]"
        />

        <div className="relative mx-auto flex items-center justify-center gap-3 px-3 sm:gap-6">
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -2, 0] }}
            transition={{
              duration: 5,
              repeat: reduceMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="relative h-14 w-14 shrink-0 overflow-visible rounded-2xl border border-white/10 bg-[#363532] p-1.5 sm:h-[76px] sm:w-[76px] sm:p-2"
          >
            <img
              src={brandLogo}
              alt="AI AutomationHub logo"
              className="h-full w-full rounded-xl object-contain"
            />

            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-primary shadow-[0_0_16px_rgba(99,123,255,.75)]" />
          </motion.div>

          <div className="min-w-0">
            <div className="whitespace-nowrap text-[clamp(20px,5vw,64px)] font-semibold leading-tight tracking-[-0.065em] text-white">
              AI Automation
              <span className="text-[#FFAF88]">Hub</span>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-px w-5 bg-primary/70 sm:w-8" />

              <span className="text-[7px] uppercase tracking-[0.18em] text-[#C4B9B1] sm:text-[9px] sm:tracking-[0.25em]">
                Business Technology
              </span>

              <span className="h-px w-5 bg-primary/30 sm:w-8" />
            </div>
          </div>
        </div>

        {/* LARGE ANIMATED BRAND TEXT */}

        <div
          aria-hidden="true"
          className="pointer-events-none mt-8 overflow-hidden text-center sm:mt-10"
        >
          <motion.div
            animate={reduceMotion ? undefined : { opacity: [0.22, 0.35, 0.22] }}
            transition={{
              duration: 9,
              repeat: reduceMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="whitespace-nowrap bg-gradient-to-r from-[#B86B49] via-[#F3CBB0] to-[#B86B49] bg-clip-text text-[14vw] font-bold leading-[0.85] tracking-[-0.085em] text-transparent"
          >
            AutomationHub
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
