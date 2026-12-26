import { useLayoutEffect, useState } from "react";
import { projectData } from "../data/projectData";
import { Link } from "wouter";
export const briefs: Record<string, string[]> = {
  "automotive-retail-platform": [
    "How can automotive customers discover products and services online?",
    "Customers need accessible information about tyre brands, products and automotive services.",
    "Provide a responsive business website with organized product discovery, service information and enquiry channels.",
    "/solutions/websites-digital-solutions",
    "Explore business website development",
  ],

  "intelligent-skincare-ecommerce": [
    "How can skincare product discovery become more convenient?",
    "Customers need clear product information and assistance when exploring skincare collections.",
    "Combine an organized digital storefront with routine-focused features and AI-assisted product exploration.",
    "/solutions/websites-digital-solutions",
    "Explore e-commerce development",
  ],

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
    "The research initiative explores how intelligent data analysis could identify uncertain medication records for further human review. Clinical effectiveness has not been validated.",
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
  const [playingVideo, setPlayingVideo] = useState(false);
  useLayoutEffect(() => {
    setPlayingVideo(false);
  }, [slug]);
  usePortfolioTitle(project?.shortTitle || project?.title || "Project Review");

  if (!project) {
    return null;
  }
  const [heading, test, measure] = reviews[slug];
  const [question, problem, approach, href, label] = briefs[slug];
  return (
    <section
      aria-label="Project evaluation"
      className="mx-auto max-w-6xl px-5 py-10"
    >
      <div className="rounded-3xl border bg-[#F6E9DE] p-6 sm:p-10">
        <p className="text-xs uppercase font-bold tracking-widest text-primary">
          {project.status === "Research"
            ? "Research & Innovation"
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

      {(project.video || Boolean(project.screenshots?.length)) && (
        <section
          aria-label="Project demonstration and screenshots"
          className="mt-10"
        >
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Project demonstration
            </p>

            <h2
              className="mt-3 text-3xl sm:text-4xl"
              style={{ fontFamily: "DM Serif Display, serif" }}
            >
              Explore the project in action.
            </h2>

            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              Explore the recorded demonstration and project screenshots to
              understand the interface, features and system workflow.
            </p>
          </div>

          {/* PROJECT VIDEO */}

          {project.video && (
            <div className="overflow-hidden rounded-2xl border border-border bg-background">
              {playingVideo ? (
                <video
                  key={project.video.src}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  poster={project.video.poster}
                  aria-label={project.video.title}
                  onError={(event) => {
                    console.error(
                      "Project video playback failed:",
                      event.currentTarget.error,
                      event.currentTarget.currentSrc,
                    );
                  }}
                  className="aspect-video w-full bg-black object-contain"
                >
                  <source src={project.video.src} type="video/mp4" />
                  {project.video.captionsSrc && (
                    <track
                      kind="captions"
                      src={project.video.captionsSrc}
                      srcLang="en"
                      label="English"
                    />
                  )}
                  Your browser does not support video playback.
                </video>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlayingVideo(true)}
                  aria-label={`Load ${project.video.title}`}
                  className="group relative block aspect-video w-full overflow-hidden bg-black"
                >
                  {project.video.poster && (
                    <img
                      src={project.video.poster}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  )}

                  <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="rounded-full bg-primary px-7 py-4 font-semibold text-primary-foreground transition group-hover:scale-105">
                      ▶ Watch demonstration
                    </span>
                  </div>
                </button>
              )}

              <div className="p-5 sm:p-6">
                <h3 className="text-lg font-semibold">{project.video.title}</h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Recorded project walkthrough.
                </p>

                {project.video.transcript && (
                  <details className="mt-4">
                    <summary className="cursor-pointer font-semibold text-primary">
                      Video transcript
                    </summary>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7">
                      {project.video.transcript}
                    </p>
                  </details>
                )}
              </div>
            </div>
          )}

          {/* PROJECT SCREENSHOTS */}

          {Boolean(project.screenshots?.length) && (
            <div className="mt-10">
              <h3 className="mb-5 text-2xl font-semibold">
                Project screenshots
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {project.screenshots?.map((screenshot) => (
                  <figure
                    key={screenshot.src}
                    className="overflow-hidden rounded-2xl border border-border bg-background"
                  >
                    <a
                      href={screenshot.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${screenshot.alt} in a new tab`}
                      className="group relative block overflow-hidden"
                    >
                      <img
                        src={screenshot.src}
                        alt={screenshot.alt}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full bg-background object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      />

                      <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-2 text-xs text-white">
                        View full image ↗
                      </span>
                    </a>

                    <figcaption className="border-t border-border p-4 text-sm font-medium">
                      {screenshot.caption || screenshot.alt}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <nav aria-label="Other projects" className="mt-6 flex flex-wrap gap-3">
        {projectData
          .filter((p) => p.slug !== slug)
          .map((p) => (
            <Link
              key={p.slug}
              href={p.href || "/work"}
              className="rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:text-primary"
            >
              {p.shortTitle || p.title} ↗
            </Link>
          ))}
      </nav>
    </section>
  );
}
