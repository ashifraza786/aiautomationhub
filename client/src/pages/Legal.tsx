import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

const privacy = [
  [
    "Information you share",
    "When you submit an enquiry, we collect your name, email, phone number and project description. You may also share a company name, website, industry, budget or details about your current tools. Please leave out passwords, customer records and confidential files.",
  ],
  [
    "How enquiries are handled",
    "Our website stores submitted enquiries in a database. We use them to review your request, contact you and prepare a proposal. An enquiry notification may include your contact details and project description.",
  ],
  [
    "WhatsApp and external links",
    "Choosing Continue on WhatsApp passes your draft, including any contact details in it, to WhatsApp through a link. You decide whether to send the message. WhatsApp and Instagram handle visits under their own privacy policies.",
  ],
  [
    "Website activity",
    "Hosting providers may process technical information such as IP addresses and browser details. When analytics is enabled, we may record page visits and interactions with links to understand how people use this site.",
  ],
  [
    "Your information",
    "Email us to ask what information we hold, how long we keep it, or to request a correction or deletion. Include the email address used for your enquiry so we can locate it. We may need to verify your identity.",
  ],
];
const terms = [
  [
    "Using this website",
    "You may browse our services, view our work and contact us about a project. Please use accurate contact details and share only material you have permission to provide. Do not disrupt the site or attempt to access private accounts or records.",
  ],
  [
    "Enquiries and consultations",
    "Submitting a form requests a conversation. It does not reserve a meeting time, commit you to a purchase or confirm that we have accepted a project.",
  ],
  [
    "Project agreements",
    "Scope, pricing, delivery dates, payment milestones, ownership of deliverables and support are agreed separately for each project. Refer to your written proposal and agreement for the terms that apply to your work.",
  ],
  [
    "Examples and outcomes",
    "Portfolio examples and demonstrations illustrate possible approaches. Results depend on your data, systems and implementation. Ask us which features are available for your project before making a decision.",
  ],
  [
    "Content and third parties",
    "Please ask permission before reusing our branding, designs or project materials. External websites and messaging services have their own terms and privacy practices.",
  ],
];
export default function Legal({ policy }: { policy: "privacy" | "terms" }) {
  const isPrivacy = policy === "privacy";
  const title = isPrivacy ? "Privacy Policy" : "Terms & Conditions";
  useEffect(() => {
    const previous = document.title;
    document.title = title + " | AI Automation Hub";
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      document.title = previous;
    };
  }, [title]);
  return (
    <main className="mx-auto max-w-3xl px-6 pb-24 pt-40 sm:pt-48">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>
      <p className="mt-10 text-xs font-bold uppercase tracking-widest text-primary">
        Draft for review
      </p>
      <h1
        style={{ fontFamily: "DM Serif Display, serif" }}
        className="my-6 text-4xl font-normal sm:text-6xl"
      >
        {title}
      </h1>
      {(isPrivacy ? privacy : terms).map(([heading, body]) => (
        <section key={heading} className="border-t py-6">
          <h2 className="text-xl font-bold">{heading}</h2>
          <p className="mt-3 leading-7 text-muted-foreground">{body}</p>
        </section>
      ))}
      <div className="rounded-2xl border bg-white p-6">
        <h2 className="mb-2 font-bold">
          Questions about these {isPrivacy ? "privacy practices" : "terms"}?
        </h2>
        <a
          className="break-all text-primary underline"
          href="mailto:helloaiautomationhub@gmail.com"
        >
          helloaiautomationhub@gmail.com
        </a>
      </div>
    </main>
  );
}
