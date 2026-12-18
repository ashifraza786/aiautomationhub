import { trpc } from "@/lib/trpc";
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Mail,
  Send,
  Phone,
  MessageCircle,
  Sparkles,
} from "lucide-react";

const WHATSAPP_NUMBER = "919262838454";
const CONTACT_EMAIL = "helloaiautomationhub@gmail.com";

export default function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    requirement: "",
  });

  const [direct, setDirect] = useState(true);
  const [feedback, setFeedback] = useState("");
  const submit = trpc.contact.submitForm.useMutation({ retry: false });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submit.isPending) return;
    const fullName = form.name.trim();
    const requirements = form.requirement.trim();
    if (!fullName) return setFeedback("Enter your name.");
    if (requirements.length < 10)
      return setFeedback("Describe your project in at least 10 characters.");
    if (direct) {
      const phone = form.phone.trim();
      if (
        !/^\+?[\d ()-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
      ) {
        return setFeedback("Enter a phone number with 7 to 15 digits.");
      }
      setFeedback("");
      try {
        const result = await submit.mutateAsync({
          fullName,
          email: form.email.trim(),
          phone,
          company: form.company.trim(),
          requirements,
        });
        if (!result.success) throw new Error();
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
      } catch {
        setFeedback(
          "We couldn’t confirm receipt. Your details are still here. Try again or choose WhatsApp.",
        );
      }
      return;
    }

    const message = [
      "Hello AI AutomationHub, I'd like to discuss a project.",
      "",
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Company: ${form.company || "Not provided"}`,
      "",
      "What I'd like to build or automate:",
      form.requirement,
    ].join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message,
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-[#DDD6CA] bg-[#FAF6EF] px-4 py-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground hover:border-[#B83E18]/40 focus:border-[#B83E18] focus:ring-2 focus:ring-[#B83E18]/10";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-28 overflow-hidden border-t border-[#DDD6CA] bg-[#FAF6EF] px-5 py-16 font-sans text-foreground sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      {/* Subtle brand detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-primary/[0.035] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* Left: Contact introduction */}
        <div className="max-w-xl pt-1 lg:pt-8">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DDD6CA] bg-white px-3.5 py-2 text-xs font-semibold tracking-[0.16em] text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            LET’S TALK
          </div>

          <h2
            id="contact-heading"
            style={{ fontFamily: "DM Serif Display, serif" }}
            className="text-4xl font-normal leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
          >
            Tell us where
            <br />
            <span className="text-primary">work slows down.</span>
          </h2>

          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Missing follow-ups? Tracking orders across spreadsheets? Tell us how
            things work today and what you want to change.
          </p>

          {/* Direct contact links */}
          <div className="mt-9 space-y-4">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="group inline-flex max-w-full items-center gap-3 text-sm text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DDD6CA] bg-white text-primary transition group-hover:border-[#B83E18]/30 group-hover:bg-[#F6E9DE]">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>

              <span className="break-all">{CONTACT_EMAIL}</span>

              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </a>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 text-sm text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DDD6CA] bg-white text-primary transition group-hover:border-[#B83E18]/30 group-hover:bg-[#F6E9DE]">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </span>

              <span>Chat with us on WhatsApp</span>

              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Brand statement */}
          <div className="mt-10 flex items-center gap-3 border-t border-[#DDD6CA] pt-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DDD6CA] bg-white">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
            </span>

            <p className="text-sm leading-6 text-muted-foreground">
              We’ll review your workflow and get in touch to discuss possible
              next steps.
            </p>
          </div>
        </div>

        {/* Right: Contact form */}
        <div className="relative min-w-0">
          <div
            aria-hidden="true"
            className="absolute -right-2 -top-2 h-full w-full rounded-2xl border border-[#DDD6CA]"
          />

          <div className="relative rounded-2xl border border-[#DDD6CA] bg-white p-5 shadow-[0_16px_48px_rgba(36,37,36,0.055)] sm:p-7 lg:p-9">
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

              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DDD6CA] bg-[#FAF6EF] text-primary sm:flex">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <form onSubmit={handleSubmit} onChange={() => setFeedback("")}>
              <fieldset
                disabled={submit.isPending}
                className="min-w-0 space-y-5"
              >
                <div
                  role="group"
                  aria-label="Send via"
                  className="flex rounded-xl bg-[#FAF6EF] p-1 border border-[#DDD6CA]"
                >
                  {["Enquiry form", "WhatsApp"].map((label, index) => (
                    <button
                      type="button"
                      key={label}
                      aria-pressed={direct === (index === 0)}
                      onClick={() => {
                        setDirect(index === 0);
                        setFeedback("");
                      }}
                      className="flex-1 rounded-lg px-1 py-3 text-sm font-semibold aria-pressed:bg-foreground aria-pressed:text-background"
                    >
                      {label}
                    </button>
                  ))}
                </div>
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
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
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
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={(event) =>
                        setForm({ ...form, email: event.target.value })
                      }
                      placeholder="you@company.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className={direct ? "grid gap-5 sm:grid-cols-2" : ""}>
                  {direct && (
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="text-sm font-medium"
                      >
                        Phone <span className="text-primary">*</span>
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        maxLength={20}
                        value={form.phone}
                        onChange={(event) =>
                          setForm({ ...form, phone: event.target.value })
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
                        setForm({ ...form, company: event.target.value })
                      }
                      placeholder="Your company"
                      className={inputClass}
                    />
                  </div>
                </div>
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
                    required
                    minLength={10}
                    maxLength={3000}
                    rows={4}
                    value={form.requirement}
                    onChange={(event) =>
                      setForm({ ...form, requirement: event.target.value })
                    }
                    placeholder="Tell us about the challenge, workflow or idea..."
                    className={`${inputClass} min-h-32 resize-y`}
                  />
                </div>

                <button
                  type="submit"
                  className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#913012] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B83E18] focus-visible:ring-offset-2"
                >
                  {submit.isPending
                    ? "Sending…"
                    : direct
                      ? "Send enquiry"
                      : "Continue on WhatsApp"}
                  {direct ? (
                    <Send size={16} aria-hidden />
                  ) : (
                    <ArrowUpRight size={16} aria-hidden />
                  )}
                </button>
              </fieldset>
              <p
                role="status"
                className="mt-4 text-center text-sm font-semibold"
              >
                {feedback}
              </p>
              <p className="mt-2 text-center text-xs leading-5 text-muted-foreground">
                {direct
                  ? "We’ll use these details to contact you about your enquiry."
                  : "Your draft opens in WhatsApp for review before you send it."}
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
