import { useLayoutEffect } from "react";
import { projectData } from "../data/projectData";
import { Link } from "wouter";
export const briefs: Record<string, string[]> = {
  "erp-management-system": [
    "How does a cancelled order affect stock?",
    "A salesperson cancels an order after the warehouse reserves the goods. A stale stock count could block the next sale.",
    "Use the order ID to link the reservation, dispatch and invoice. Release the reserved quantity on cancellation and keep a record of the change.",
    "/solutions/erp-business-systems",
    "Explore ERP development",
  ],
  "ai-automation-case-study": [
    "Who follows up when a lead arrives twice?",
    "Two submissions from the same buyer can trigger competing replies. A missing detail can also leave an enquiry unassigned.",
    "Compare the incoming request with open enquiries. Show the original message beside an AI summary and let a reviewer decide whether to merge or assign it.",
    "/solutions/ai-automation",
    "Explore workflow automation",
  ],
  "business-website-digital-store": [
    "Can shoppers check the full price on a phone?",
    "A shopper changes the quantity in a small mobile cart. If the total stays off screen, the shopper may miss a pricing error.",
    "Keep quantity controls beside the item price. Show the revised subtotal and any known delivery charges before checkout.",
    "/solutions/websites-digital-solutions",
    "Explore online store development",
  ],
  "ai-based-early-detection-of-medication-non-adherence": [
    "What can a missing medication record tell us?",
    "A blank entry could mean a missed dose, delayed logging or a gap in the data. These explanations are easy to confuse.",
    "The academic proposal considers how to mark uncertainty and identify records for human review. It has no validated clinical use.",
    "/work",
    "Browse the research and prototypes",
  ],
};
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
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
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
  const [question, problem, approach, href, label] = briefs[slug];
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
        <h2
          className="my-5 text-3xl sm:text-4xl"
          style={{ fontFamily: "DM Serif Display, serif" }}
        >
          {question}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            ["The challenge", problem],
            ["Proposed approach", approach],
          ].map(([name, text]) => (
            <div key={name}>
              <h3 className="mb-2 font-bold text-primary">{name}</h3>
              <p className="leading-7">{text}</p>
            </div>
          ))}
        </div>
        <details className="mt-7 rounded-2xl border bg-white p-5">
          <summary className="cursor-pointer font-semibold text-primary">
            {heading} · View evaluation plan
          </summary>
          <p className="mt-4 leading-7">{test}</p>
          <p className="mt-3 leading-7">{measure}</p>
        </details>
        <a
          className="mt-6 inline-block font-semibold text-primary underline underline-offset-4"
          href={href}
        >
          {label} →
        </a>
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
