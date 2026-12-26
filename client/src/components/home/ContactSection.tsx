import { z } from "zod";
import { measure } from "@/lib/seo";
import { trpc } from "@/lib/trpc";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Send } from "lucide-react";

import brandLogo from "../../assets/logo-aiautomationhub.webp";

/* ========================================
   CONTACT CONFIGURATION
======================================== */

const WHATSAPP_NUMBER = "919262838454";
const CONTACT_PHONE = "+91 9262838454";
const PHONE_CLEAN = "+919262838454";

const CONTACT_EMAIL = "helloaiautomationhub@gmail.com";

const INSTAGRAM_URL = "https://www.instagram.com/aiautomationhub_03";

// Add your actual LinkedIn company page URL.
const LINKEDIN_URL: string = "";

/* ========================================
   LOCAL BRAND ASSETS
======================================== */

const CONTACT_ICONS = {
  email: "/images/brands/gmail.svg",
  phone: "/images/brands/phone-call.svg",
  whatsapp: "/images/brands/whatsapp-icon.svg",
  instagram: "/images/brands/instagram-2016-5.svg",
  linkedin: "/images/brands/linkedin-icon.svg",
} as const;

const PROJECT_TOPICS = [
  "AI Automation",
  "Website & App Development",
  "Custom Software",
  "ERP & CRM",
  "AI & IoT Integration",
  "Data Analytics & BI",
  "Technology Consulting",
  "Business Growth",
  "Other Requirements",
];

/* ========================================
   REUSABLE CONTACT ICON
======================================== */

interface ContactIconProps {
  src: string;
  compact?: boolean;
}

function ContactIcon({ src, compact = false }: ContactIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`
        inline-flex shrink-0
        items-center justify-center
        overflow-hidden rounded-xl
        border border-[#DDD6CA]
        bg-white
        transition-all duration-300
        motion-safe:group-hover:scale-105
        group-hover:border-primary/30
        ${compact ? "h-8 w-8" : "h-11 w-11"}
      `}
    >
      <img
        src={src}
        alt=""
        width={compact ? 20 : 28}
        height={compact ? 20 : 28}
        className={`
          block object-contain
          ${compact ? "h-5 w-5" : "h-7 w-7"}
        `}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </span>
  );
}

/* ========================================
   REUSABLE CONTACT LINK
======================================== */

interface ContactLinkProps {
  href: string;
  label: string;
  icon: string;
  external?: boolean;
}

function ContactLink({
  href,
  label,
  icon,
  external = false,
}: ContactLinkProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="
        group flex w-fit max-w-full
        items-center gap-3
        text-sm text-foreground
        transition-colors hover:text-primary
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        focus-visible:ring-offset-2
      "
    >
      <ContactIcon src={icon} />

      <span className="min-w-0 break-words">{label}</span>

      <ArrowUpRight
        className="
          h-4 w-4 shrink-0
          text-muted-foreground
          transition-transform duration-300
          motion-safe:group-hover:-translate-y-0.5
          motion-safe:group-hover:translate-x-0.5
          group-hover:text-primary
        "
        aria-hidden="true"
      />
    </a>
  );
}

/* ========================================
   MAIN CONTACT SECTION
======================================== */

export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    requirement: "",
  });

  const [topic, setTopic] = useState("");
  const [direct, setDirect] = useState(true);
  const [feedback, setFeedback] = useState("");

  const submit = trpc.contact.submitForm.useMutation({
    retry: false,
  });

  /* ========================================
     FORM SUBMISSION
  ======================================== */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submit.isPending) return;

    const fullName = form.name.trim();
    const email = form.email.trim();
    const requirements = form.requirement.trim();

    const enquiryRequirements = topic
      ? `Topic: ${topic}\n${requirements}`
      : requirements;

    if (direct && enquiryRequirements.length > 3000) {
      return setFeedback(
        "Please shorten your requirements slightly and try again.",
      );
    }

    if (
      (direct || email.length > 0) &&
      !z.string().email().safeParse(email).success
    ) {
      return setFeedback("Enter a valid email address.");
    }

    if (!fullName) {
      return setFeedback("Enter your name.");
    }

    if (requirements.length < 10) {
      return setFeedback("Describe your project in at least 10 characters.");
    }

    /* Direct enquiry — CRM submission */

    if (direct) {
      const phone = form.phone.trim();

      if (
        !/^\+?[\d ()-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
      ) {
        return setFeedback("Enter a phone number with 7 to 15 digits.");
      }

      if (
        !/^\+?[\d ()-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
      ) {
        return setFeedback("Enter a phone number with 7 to 15 digits.");
      }

      if (
        !/^\+?[\d ()-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
      ) {
        return setFeedback("Enter a phone number with 7 to 15 digits.");
      }

      setFeedback("");

      try {
        const result = await submit.mutateAsync({
          source: "contact",
          fullName,
          email,
          phone,
          company: form.company.trim(),
          requirements: enquiryRequirements,
        });

        if (!result.success) {
          throw new Error("Enquiry submission failed.");
        }

        setTopic("");

        setForm({
          name: "",
          email: "",
          company: "",
          requirement: "",
          phone: "",
        });

        setFeedback(
          "Enquiry received. We’ll use your contact details to follow up.",
        );

        try {
          measure("contact_saved");
        } catch {
          // Analytics failure must not affect enquiry submission.
        }
      } catch {
        setFeedback(
          "We couldn’t confirm receipt. Your details are still here. Try again or choose WhatsApp.",
        );
      }

      return;
    }

    /* WhatsApp enquiry */

    const message = [
      "Hello AI AutomationHub, I'd like to discuss a project.",
      "",
      `Name: ${fullName}`,
      ...(email ? [`Email: ${email}`] : []),
      `Company: ${form.company.trim() || "Not provided"}`,
      "",
      "What I'd like to build or automate:",
      ...(topic ? ["Topic: " + topic] : []),
      requirements,
    ].join("\n");

    const url =
      `https://wa.me/${WHATSAPP_NUMBER}?text=` + encodeURIComponent(message);

    window.open(url, "_blank", "noopener,noreferrer");
    setFeedback(
      "Continue in WhatsApp and press Send to complete your enquiry. If WhatsApp did not open, use our direct WhatsApp contact link.",
    );
  }

  /* ========================================
     SHARED INPUT STYLE
  ======================================== */

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#DDD6CA] bg-[#FAF6EF] px-4 py-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground hover:border-[#B83E18]/40 focus:border-[#B83E18] focus:ring-2 focus:ring-[#B83E18]/10";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="
        relative scroll-mt-28 overflow-hidden
        border-t border-[#DDD6CA]
        bg-[#FAF6EF] px-5 py-16
        font-sans text-foreground
        sm:px-8 sm:py-20
        lg:px-12 lg:py-24
      "
    >
      {/* Subtle background detail */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-primary/[0.035] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* ========================================
            LEFT — CONTACT INTRODUCTION
        ======================================== */}

        <div className="max-w-xl pt-1 lg:pt-8">
          {/* Official company logo */}

          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#DDD6CA] bg-white px-3.5 py-2 text-xs font-semibold tracking-[0.16em] text-primary">
            <img
              src={brandLogo}
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-contain"
              aria-hidden="true"
              draggable={false}
            />
            LET’S TALK
          </div>

          <h2
            id="contact-heading"
            style={{
              fontFamily: "DM Serif Display, serif",
            }}
            className="text-4xl font-normal leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
          >
            Let's discuss
            <br />
            <span className="text-primary">your business goals.</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Tell us about your business challenges, existing systems or the
            solution you want to build. We'll explore how software and
            intelligent automation could help improve your operations.
          </p>

          {/* ========================================
              DIRECT CONTACT LINKS
          ======================================== */}

          <div className="mt-9 space-y-4">
            {/* Gmail */}

            <ContactLink
              href={`mailto:${CONTACT_EMAIL}`}
              label={CONTACT_EMAIL}
              icon={CONTACT_ICONS.email}
            />

            {/* Phone */}

            <ContactLink
              href={`tel:${PHONE_CLEAN}`}
              label={CONTACT_PHONE}
              icon={CONTACT_ICONS.phone}
            />

            {/* WhatsApp */}

            <ContactLink
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              label="Chat with us on WhatsApp"
              icon={CONTACT_ICONS.whatsapp}
              external
            />
          </div>

          {/* ========================================
              SOCIAL MEDIA LINKS
          ======================================== */}

          <div className="mt-8 border-t border-[#DDD6CA] pt-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Connect with us
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {/* Instagram */}

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow AI Automation Hub on Instagram"
                className="group inline-flex items-center gap-2 rounded-full border border-[#DDD6CA] bg-white px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <ContactIcon src={CONTACT_ICONS.instagram} compact />
                Instagram
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              {/* LinkedIn — enabled when URL is set */}

              {LINKEDIN_URL && (
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow AI Automation Hub on LinkedIn"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#DDD6CA] bg-white px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <ContactIcon src={CONTACT_ICONS.linkedin} compact />
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* ========================================
              BRAND STATEMENT
          ======================================== */}

          <div className="mt-8 flex items-center gap-3 border-t border-[#DDD6CA] pt-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DDD6CA] bg-white p-1.5">
              <img
                src={brandLogo}
                alt=""
                width={32}
                height={32}
                className="h-full w-full object-contain"
                loading="lazy"
                draggable={false}
              />
            </span>

            <p className="text-sm leading-6 text-muted-foreground">
              We’ll review your workflow and get in touch to discuss possible
              next steps.
            </p>
          </div>
        </div>

        {/* ========================================
            RIGHT — CONTACT FORM
        ======================================== */}

        <div className="relative min-w-0">
          <div
            aria-hidden="true"
            className="absolute -right-2 -top-2 h-full w-full rounded-2xl border border-[#DDD6CA]"
          />

          <div className="relative rounded-2xl border border-[#DDD6CA] bg-white p-5 shadow-[0_16px_48px_rgba(36,37,36,0.055)] sm:p-7 lg:p-9">
            {/* Form header */}

            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-primary">
                  YOUR NEXT STEP
                </p>

                <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
                  Start a conversation
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Choose how you’d like to send your message.
                </p>
              </div>

              {/* Dynamic local brand icon */}

              <div className="hidden h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DDD6CA] bg-white p-2 sm:flex">
                <img
                  src={direct ? brandLogo : CONTACT_ICONS.whatsapp}
                  alt=""
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              </div>
            </div>

            <form onSubmit={handleSubmit} onChange={() => setFeedback("")}>
              <fieldset
                disabled={submit.isPending}
                className="min-w-0 space-y-5"
              >
                {/* ========================================
                    SUBMISSION METHOD
                ======================================== */}

                <div
                  role="group"
                  aria-label="Send via"
                  className="flex rounded-xl border border-[#DDD6CA] bg-[#FAF6EF] p-1"
                >
                  {/* Direct enquiry */}

                  <button
                    type="button"
                    aria-pressed={direct}
                    onClick={() => {
                      setDirect(true);
                      setFeedback("");
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-3 text-sm font-semibold transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    <img
                      src={brandLogo}
                      alt=""
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] shrink-0 rounded object-contain"
                      draggable={false}
                    />
                    Enquiry form
                  </button>

                  {/* WhatsApp enquiry */}

                  <button
                    type="button"
                    aria-pressed={!direct}
                    onClick={() => {
                      setDirect(false);
                      setFeedback("");
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-3 text-sm font-semibold transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    <img
                      src={CONTACT_ICONS.whatsapp}
                      alt=""
                      width={22}
                      height={22}
                      className="h-[22px] w-[22px] shrink-0 object-contain"
                      draggable={false}
                    />
                    WhatsApp
                  </button>
                </div>

                {/* ========================================
                    NAME & EMAIL
                ======================================== */}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-foreground"
                    >
                      Name <span className="text-primary">*</span>
                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      required={direct}
                      maxLength={100}
                      value={form.name}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }))
                      }
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-foreground"
                    >
                      Work email <span className="text-primary">*</span>
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required={direct}
                      maxLength={254}
                      value={form.email}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          email: event.target.value,
                        }))
                      }
                      placeholder="you@company.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* ========================================
                    PHONE & COMPANY
                ======================================== */}

                <div className={direct ? "grid gap-5 sm:grid-cols-2" : ""}>
                  {direct && (
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="text-sm font-medium text-foreground"
                      >
                        Phone <span className="text-primary">*</span>
                      </label>

                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        required={direct}
                        maxLength={20}
                        value={form.phone}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            phone: event.target.value,
                          }))
                        }
                        placeholder="+91 98765 43210"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-company"
                      className="text-sm font-medium text-foreground"
                    >
                      Company{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </label>

                    <input
                      id="contact-company"
                      name="company"
                      autoComplete="organization"
                      maxLength={150}
                      value={form.company}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          company: event.target.value,
                        }))
                      }
                      placeholder="Your company"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* ========================================
                    PROJECT AREA
                ======================================== */}

                <label className="block text-sm font-medium">
                  Project area (optional)
                  <select
                    name="topic"
                    className={inputClass}
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                  >
                    <option value="">Help me decide</option>

                    {PROJECT_TOPICS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                {/* ========================================
                    PROJECT REQUIREMENTS
                ======================================== */}

                <div>
                  <label
                    htmlFor="contact-requirement"
                    className="text-sm font-medium text-foreground"
                  >
                    What can we help you build or automate?{" "}
                    <span className="text-primary">*</span>
                  </label>

                  <textarea
                    id="contact-requirement"
                    name="requirement"
                    required={direct}
                    minLength={10}
                    maxLength={3000}
                    rows={4}
                    value={form.requirement}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        requirement: event.target.value,
                      }))
                    }
                    placeholder="Tell us about the challenge, workflow or idea..."
                    className={`${inputClass} min-h-32 resize-y`}
                  />
                </div>

                <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                  <span>Leave out passwords and private customer data.</span>

                  <span className="shrink-0">
                    {form.requirement.length}/3000
                  </span>
                </div>

                {/* ========================================
                    SUBMIT BUTTON
                ======================================== */}

                <button
                  type="submit"
                  disabled={submit.isPending}
                  className={`
                    group flex min-h-14 w-full
                    items-center justify-center gap-3
                    rounded-xl px-6 py-4
                    text-sm font-semibold text-white
                    transition-all duration-200
                    motion-safe:hover:-translate-y-0.5
                    focus:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-primary
                    focus-visible:ring-offset-2
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                    ${
                      direct
                        ? "bg-primary hover:brightness-90"
                        : "bg-[#087F5B] hover:bg-[#066649]"
                    }
                  `}
                >
                  {submit.isPending
                    ? "Sending…"
                    : direct
                      ? "Send enquiry"
                      : "Continue on WhatsApp"}

                  {direct ? (
                    <Send size={16} aria-hidden="true" />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                      <img
                        src={CONTACT_ICONS.whatsapp}
                        alt=""
                        width={20}
                        height={20}
                        className="h-5 w-5 object-contain"
                        draggable={false}
                      />
                    </span>
                  )}
                </button>
              </fieldset>

              {/* Submission feedback */}

              <p
                role="status"
                aria-live="polite"
                className="mt-4 text-center text-sm font-semibold"
              >
                {feedback}
              </p>

              <p className="mt-2 text-center text-xs leading-5 text-muted-foreground">
                {direct
                  ? "We’ll use these details to contact you about your enquiry."
                  : "Your details will open in WhatsApp. Press Send there to finish. This draft is not saved in our CRM."}
              </p>

              {/* Privacy & consultation */}

              <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm font-semibold text-primary underline">
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="/privacy-policy"
                >
                  Privacy policy
                </a>

                <a href="/start-project">Request a free consultation ↗</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
