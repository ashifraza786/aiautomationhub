import { useLayoutEffect } from "react";
import { projectData } from "../data/projectData";
import { Link } from "wouter";
const reviews = {
  "erp-management-system": [
    "Order accuracy",
    "Trace a sample order from stock reservation through dispatch and invoicing. Cancel a second order and check that the reserved units return to available stock.",
    "Compare stock discrepancies and duplicate invoice counts before and after a pilot.",
  ],
  "ai-automation-case-study": [
    "Lead handoff",
    "Send a sample enquiry twice, then try one with a missing phone number. Check that the first creates a single task and the incomplete one reaches a person for review.",
    "Track duplicate tasks, missed handoffs and time to first human response.",
  ],
  "business-website-digital-store": [
    "Checkout usability",
    "Ask a shopper to find a product, change the quantity and review the total on a phone. Observe where they hesitate or need help.",
    "Compare task completion and checkout errors across mobile and desktop sessions.",
  ],
  "ai-based-early-detection-of-medication-non-adherence": [
    "Research limitations",
    "A missing record can reflect a logging gap. A research evaluation would need to distinguish missing information from a confirmed missed dose.",
    "Any future study would need appropriate approvals, consent and independent review. This concept provides no clinical advice.",
  ],
};
export function usePortfolioTitle(title: string) {
  useLayoutEffect(() => {
    const old = document.title;
    document.title = title + " | AI Automation Hub";
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      document.title = old;
    };
  }, [title]);
}
export default function ProjectReview({
  slug,
}: {
  slug: keyof typeof reviews;
}) {
  const project = projectData.find((p) => p.slug === slug)!;
  usePortfolioTitle(project.shortTitle || project.title);
  const [heading, test, measure] = reviews[slug];
  return (
    <section
      aria-label="Project evaluation"
      className="mx-auto max-w-6xl px-5 py-10"
    >
      <div className="rounded-3xl border bg-[#F6E9DE] p-6 sm:p-10">
        <p className="text-xs uppercase font-bold tracking-widest text-primary">
          {project.status === "Academic"
            ? "Academic scope"
            : "Proposed pilot · Results pending validation"}
        </p>
        <h2 className="my-5 text-3xl sm:text-4xl">{heading}</h2>
        <div className="grid gap-6 text-base leading-7 sm:grid-cols-2">
          <p>{test}</p>
          <p>{measure}</p>
        </div>
      </div>
      <nav aria-label="Other projects" className="mt-6 flex flex-wrap gap-3">
        {projectData
          .filter((p) => p.slug !== slug)
          .map((p) => (
            <Link
              key={p.slug}
              href={p.href || "/work"}
              className="rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:text-primary"
            >
              {p.shortTitle} ↗
            </Link>
          ))}
      </nav>
    </section>
  );
}
