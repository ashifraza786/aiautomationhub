import { useEffect } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  Globe2,
  ShoppingBag,
  Wrench,
  Search,
  Smartphone,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";

import { projectData } from "@/data/projectData";

const PROJECT_SLUG = "automotive-retail-platform";

const capabilities = [
  {
    icon: Globe2,
    title: "Digital Business Presence",
    description:
      "A professional online experience designed around the automotive retail business.",
  },
  {
    icon: ShoppingBag,
    title: "Product Discovery",
    description:
      "Organized tyre collections and brand information for easier customer exploration.",
  },
  {
    icon: Wrench,
    title: "Service Presentation",
    description:
      "Dedicated presentation of automotive maintenance and tyre-related services.",
  },
  {
    icon: Search,
    title: "Local Search Visibility",
    description:
      "Location-focused content and website architecture supporting local discoverability.",
  },
  {
    icon: Smartphone,
    title: "Responsive Experience",
    description:
      "A customer-focused interface designed for mobile, tablet and desktop devices.",
  },
  {
    icon: MessageSquare,
    title: "Customer Enquiries",
    description:
      "Accessible communication channels connecting potential customers with the business.",
  },
];

const businessJourney = [
  {
    number: "01",
    title: "Discover",
    description: "Customers discover the business online.",
  },
  {
    number: "02",
    title: "Explore",
    description: "Browse tyre products and available brands.",
  },
  {
    number: "03",
    title: "Understand",
    description: "Review automotive services and business information.",
  },
  {
    number: "04",
    title: "Connect",
    description: "Contact the business for products or services.",
  },
];

const businessValue = [
  "Professional digital business identity",
  "Accessible product and service information",
  "Improved customer convenience",
  "Location-focused digital presence",
  "Foundation for future digital marketing",
  "Scalable architecture for future enhancements",
];

export default function AutomotiveRetailCaseStudy() {
  const project = projectData.find((item) => item.slug === PROJECT_SLUG);

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  if (!project) {
    return (
      <main className="min-h-[60vh] bg-background px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold">Project not found</h1>

          <Link
            href="/work"
            className="mt-6 inline-flex items-center gap-2 text-primary"
          >
            <ArrowLeft size={16} />
            Back to our work
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background text-foreground">
      {/* 01 — Project Hero */}
      <section className="px-6 pb-16 pt-12 lg:px-10 lg:pt-20">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/work"
            className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft size={16} />
            Back to our work
          </Link>

          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Client Project / Automotive Retail
          </p>

          <h1 className="max-w-5xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Building a stronger digital presence
            <span className="block text-primary">for automotive retail.</span>
          </h1>

          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Visit live website
                <ArrowUpRight size={17} />
              </a>
            )}

            {project.video && (
              <a
                href="#project-demo"
                className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium transition-colors hover:border-primary"
              >
                Watch demonstration
                <ArrowUpRight size={17} />
              </a>
            )}

            <a
              href="#project-gallery"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium transition-colors hover:border-primary"
            >
              Explore project
              <ArrowUpRight size={17} />
            </a>
          </div>

          {project.image && (
            <div className="mt-12 overflow-hidden rounded-2xl border border-border bg-card">
              <img
                src={project.image}
                alt={`${project.title} website preview`}
                className="h-auto w-full object-contain"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          )}

          {/* Project Information */}
          <div className="mt-10 grid grid-cols-2 gap-6 border-y border-border py-8 md:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Client
              </p>
              <p className="mt-2 font-medium">
                {project.clientName || "Automotive Retail Business"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Industry
              </p>
              <p className="mt-2 font-medium">
                {project.industry || "Automotive Retail"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Solution
              </p>
              <p className="mt-2 font-medium">Business Website</p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Project Status
              </p>
              <p className="mt-2 font-medium text-primary">{project.status}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Business Challenge */}
      <section className="px-6 py-16 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              01 / Business Challenge
            </p>

            <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">
              Making a local business easier to discover.
            </h2>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>{project.problem}</p>

            <p>
              The project focused on creating a clear digital experience where
              customers could explore products, understand available services
              and connect with the business before visiting the physical store.
            </p>
          </div>
        </div>
      </section>

      {/* 03 — Our Solution */}
      <section className="border-y border-border bg-muted/30 px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            02 / Our Solution
          </p>

          <h2 className="mt-4 max-w-3xl text-3xl font-semibold md:text-4xl">
            A connected digital customer experience.
          </h2>

          <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
            {project.system}
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-semibold">{item.title}</h3>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 — Customer Journey */}
      <section className="px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            03 / Customer Journey
          </p>

          <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
            From discovery to customer enquiry.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {businessJourney.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-border p-6"
              >
                <span className="text-3xl font-semibold text-primary">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Project Video Demonstration */}
      {project.video && (
        <section id="project-demo" className="scroll-mt-32 px-6 py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Project Demonstration
            </p>

            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
              Experience the platform in action.
            </h2>

            <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
              Discover how the automotive retail platform connects customers
              with tyre products, trusted brands, automotive services and
              business enquiry channels.
            </p>

            <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
              <video
                key={project.video.src}
                controls
                playsInline
                preload="none"
                poster={project.video.poster || project.image}
                aria-label={project.video.title}
                className="aspect-video w-full bg-black object-contain"
                onError={(event) => {
                  console.error(
                    "Project video playback failed:",
                    event.currentTarget.error,
                    event.currentTarget.currentSrc,
                  );
                }}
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

              <div className="border-t border-border p-5 md:p-6">
                <p className="text-xs font-medium uppercase tracking-wider text-primary">
                  Actual Project Walkthrough
                </p>

                <h3 className="mt-2 text-lg font-semibold">
                  {project.video.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Explore the developed website, its key functionalities and
                  customer-focused digital experience.
                </p>

                <a
                  href={project.video.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary"
                >
                  Open video separately
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 05 — Actual Project Gallery */}

      {/* 05 — Actual Project Gallery */}
      {Boolean(project.screenshots?.length) && (
        <section
          id="project-gallery"
          className="scroll-mt-32 border-y border-border bg-muted/30 px-6 py-16 lg:px-10"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              04 / Project Showcase
            </p>

            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
              Explore the digital experience.
            </h2>

            <p className="mt-4 max-w-2xl text-muted-foreground">
              Actual project screenshots showcasing the website, product
              collections, services and brand experience.
            </p>

            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {project.screenshots
                ?.filter((shot) => shot.src !== project.image)
                .map((shot, index) => (
                  <figure
                    key={shot.src}
                    className="overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <a
                      href={shot.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block overflow-hidden"
                      aria-label={`View ${shot.alt} in full size`}
                    >
                      <img
                        src={shot.src}
                        alt={shot.alt}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full object-contain object-top transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
                      />
                    </a>

                    <figcaption className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <p className="text-xs font-medium text-primary">
                          FEATURE {String(index + 1).padStart(2, "0")}
                        </p>

                        <h3 className="mt-2 font-semibold">
                          {shot.caption || shot.alt}
                        </h3>
                      </div>

                      <a
                        href={shot.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${shot.alt}`}
                        className="shrink-0 rounded-full border border-border p-2 text-primary"
                      >
                        <ArrowUpRight size={18} />
                      </a>
                    </figcaption>
                  </figure>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* 06 — Business Value */}
      <section className="px-6 py-16 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              05 / Business Value
            </p>

            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
              More than a website.
              <span className="block text-primary">
                A foundation for growth.
              </span>
            </h2>

            <p className="mt-6 leading-relaxed text-muted-foreground">
              {project.outcome}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h3 className="mb-6 text-lg font-semibold">Designed to deliver</h3>

            <ul className="space-y-5">
              {businessValue.map((value) => (
                <li key={value} className="flex items-start gap-3">
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span className="text-sm leading-relaxed">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 07 — Technology Stack */}
      <section className="border-y border-border px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            06 / Technology & Engineering
          </p>

          <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
            Technology behind the solution.
          </h2>

          <p className="mt-5 max-w-3xl leading-relaxed text-muted-foreground">
            {project.technology}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {(project.techStack || project.tags).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-border bg-card px-5 py-3 text-sm font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 08 — Client Conversion CTA */}
      <section className="px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl rounded-3xl bg-primary p-8 text-primary-foreground md:p-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-80">
            Let's Build Something Together
          </p>

          <h2 className="mt-5 max-w-3xl text-3xl font-semibold leading-tight md:text-5xl">
            Your business deserves more than just an online presence.
          </h2>

          <p className="mt-6 max-w-2xl leading-relaxed opacity-90">
            We build digital solutions around real business challenges, customer
            experiences and long-term growth objectives.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/start-project?topic=Website%20Development"
              className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground"
            >
              Discuss a similar project
              <ArrowUpRight size={18} />
            </Link>

            <Link
              href="/work"
              className="inline-flex items-center gap-2 rounded-full border border-current px-6 py-3 text-sm font-medium"
            >
              Explore more projects
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
