import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Database,
  Globe,
  Search,
  Workflow,
} from "lucide-react";
import { motion } from "framer-motion";

import { briefs, usePortfolioTitle } from "./ProjectReview";
import {
  projectData,
  projectCategories,
  type ProjectFilter,
} from "@/data/projectData";
import OptimizedImage from "@/components/optimizedImage";
const previews: Record<string, string[]> = {
  "ai-based-early-detection-of-medication-non-adherence": [
    "Research question",
    "Medication use",
    "Pattern review",
    "Human review",
  ],
  "erp-management-system": [
    "ERP concept",
    "Sales order",
    "Stock check",
    "Dispatch",
  ],
  "business-website-digital-store": [
    "Store concept",
    "Product page",
    "Shopping cart",
    "Checkout",
  ],
  "ai-automation-case-study": [
    "Automation concept",
    "Enquiry",
    "AI summary",
    "Team review",
  ],
};
function previewImage(project: (typeof projectData)[number]) {
  if (project.image) return project.image;

  const data = previews[project.slug];
  if (!data) return project.image;
  const nodes = data
    .slice(1)
    .map(
      (label, i) =>
        `<g transform="translate(${32 + i * 242},133)"><rect width="210" height="162" rx="18" fill="${i === 1 ? "#b83e18" : "#fffaf2"}"/><circle cx="105" cy="53" r="28" fill="${i === 1 ? "#963111" : "#f6e9de"}"/><text x="105" y="61" font-size="22" fill="${i === 1 ? "white" : "#963111"}">0${i + 1}</text><text x="105" y="121" font-size="22" fill="${i === 1 ? "white" : "#242524"}">${label}</text></g>`,
    )
    .join("");
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 758 430"><rect width="758" height="430" fill="#242524"/><path d="M60 215H698" stroke="#ffad88" stroke-width="3"/><g font-family="sans-serif" text-anchor="middle" font-weight="bold"><text x="379" y="89" font-size="24" fill="#ffad88">${data[0]}</text>${nodes}<text x="379" y="356" font-size="18" letter-spacing="3" fill="#eee5dc">ILLUSTRATIVE WORKFLOW</text></g></svg>`,
    )
  );
}
const categories = projectCategories;
type Category = ProjectFilter;

export default function Work() {
  usePortfolioTitle("Portfolio");
  const [activeCategory, setActiveCategory] = useState<Category>("All Work");
  const [searchQuery, setSearchQuery] = useState("");
  const projects = useMemo(() => {
    if (activeCategory === "All Work") {
      return projectData;
    }

    return projectData.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return projects;

    return projects.filter((project) =>
      [
        project.title,
        project.shortTitle,
        project.clientName,
        project.industry,
        project.description,
        project.problem,
        project.system,
        project.technology,
        project.category,
        project.status,
        ...(project.techStack ?? []),
        ...(briefs[project.slug]?.slice(0, 3) ?? []),
        ...project.tags,
      ].some(
        (value) =>
          typeof value === "string" && value.toLowerCase().includes(query),
      ),
    );
  }, [projects, searchQuery]);

  return (
    <main className="min-h-screen bg-background pb-24 pt-36 text-foreground">
      {/* HERO */}
      <section className="mx-auto max-w-[1280px] px-5 pt-4 md:px-7 lg:px-8">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-5xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Portfolio
            </p>

            <h1
              style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
              className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-7xl"
            >
              Our work <span className="text-primary">&amp; innovation.</span>
            </h1>
          </div>

          <label className="relative block w-full shrink-0 lg:mb-1 lg:max-w-[355px]">
            <span className="sr-only">Search projects and technologies</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-controls="project-list"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search projects and technologies"
              className="h-[58px] w-full rounded-xl border border-border bg-surface pl-12 pr-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>
      </section>

      {/* ALL PROJECTS AND FILTERS */}
      {!searchQuery.trim() &&
        (activeCategory === "All Work" ||
          activeCategory === "In-house Development") && (
          <section
            id="lead-dashboard"
            className="container mx-auto mt-10 max-w-[1280px] px-5 md:px-7 lg:px-8"
          >
            <div className="grid gap-7 rounded-3xl bg-[#00462c] p-6 text-white sm:p-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#bdebd0]">
                  In-house build · Local testing
                </p>
                <h2
                  className="my-5 text-4xl text-white"
                  style={{
                    fontFamily: "DM Serif Display, serif",
                    color: "white",
                  }}
                >
                  From enquiry to follow-up
                </h2>
                <p className="leading-7 text-white">
                  Our team needed one place to read website enquiries, check the
                  original request and see which leads still needed a reply.
                </p>
                <a
                  className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 font-bold text-[#00462c]"
                  href="/start-project?topic=Custom%20Software"
                >
                  Discuss a lead dashboard ↗
                </a>
              </div>
              <div className="rounded-2xl bg-[#faf6ef] p-6 text-[#242524]">
                <h3 className="text-xl font-semibold">
                  Inside our lead dashboard
                </h3>
                <p className="mt-3 leading-7">
                  An admin can filter by source, open the full enquiry and
                  choose a status from New, Contacted or Closed.
                </p>
                <p className="my-4 text-sm font-semibold text-primary">
                  React · TypeScript · tRPC · Drizzle ORM · Neon PostgreSQL
                </p>
                <details className="border-t pt-4">
                  <summary className="cursor-pointer font-bold text-primary">
                    What we verified
                  </summary>
                  <p className="mt-3 leading-7">
                    During local testing, the total loaded while the list
                    failed. After adding the source and status fields, we could
                    open earlier enquiries and read their requirements.
                    Production performance and conversion impact remain
                    unmeasured.
                  </p>
                </details>
              </div>
            </div>
          </section>
        )}
      <section
        id="project-list"
        className="container mx-auto mt-10 max-w-[1280px] scroll-mt-32 px-5 md:mt-12 md:px-7 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
              Project library
            </p>

            <h2
              id="featured-case-studies"
              className="scroll-mt-32 mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {searchQuery.trim()
                ? "Search results"
                : activeCategory === "All Work"
                  ? "Explore our projects"
                  : activeCategory}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Explore our client projects, software prototypes, research
              initiatives and in-house technology development.
            </p>
          </div>

          <p role="status" className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {filteredProjects.length}
            </span>{" "}
            {filteredProjects.length === 1 ? "project" : "projects"}
          </p>
        </div>

        <div
          className="my-6 flex flex-wrap gap-2"
          aria-label="Filter projects by category"
        >
          {categories.map((category) => {
            const selected = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category)}
                className={[
                  "shrink-0 rounded-full border px-4 py-2.5 text-xs font-medium transition",
                  selected
                    ? "border-primary/40 bg-primary text-primary-foreground"
                    : "border-border bg-surface text-muted-foreground hover:border-primary/30 hover:text-foreground",
                ].join(" ")}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:gap-8">
            {filteredProjects.map((study, index) => {
              return (
                <motion.article
                  key={study.slug}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                  }}
                  className={[
                    "group relative min-w-0 overflow-hidden",
                    "rounded-2xl border bg-white p-4 sm:p-6",
                  ].join(" ")}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/[0.07] blur-3xl transition group-hover:bg-primary/[0.12]"
                  />

                  <div className="relative mb-2">
                    <div className="relative w-full aspect-[16/9] min-h-[220px] overflow-hidden rounded-xl border border-border bg-background">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,hsl(var(--primary)/0.18),transparent_65%)]"
                      />

                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-30 [background-image:linear-gradient(hsl(var(--border)/0.45)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.45)_1px,transparent_1px)] [background-size:32px_32px]"
                      />

                      <OptimizedImage
                        src={previewImage(study)}
                        alt={`${study.title} project preview`}
                        className="absolute inset-0 block h-full w-full bg-[#242524] object-contain object-center transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                      />

                      <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 font-mono text-xs text-white backdrop-blur">
                        {study.number}
                      </span>
                    </div>
                  </div>
                  <div className="relative mt-7 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                      {study.category}{" "}
                      {study.status !== "Research" && "· " + study.status}
                    </span>
                  </div>

                  <h3 className="relative mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
                    {study.title}
                  </h3>

                  <p className="relative mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                    {study.description}
                  </p>

                  <div className="relative mt-6 flex flex-wrap gap-2">
                    {study.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-background px-3 py-1.5 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <details className="mt-5 rounded-xl bg-background p-4 text-sm leading-6">
                    <summary className="cursor-pointer font-bold text-primary">
                      Challenge and approach
                    </summary>
                    <p className="mt-3">{study.problem}</p>
                    <p className="mt-2">{study.system}</p>
                  </details>
                  <div className="relative mt-8 border-t border-border pt-5">
                    <Link
                      href={study.href || `/work/${study.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3"
                    >
                      {study.status === "Research"
                        ? "View research summary"
                        : "Explore case study"}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-border bg-surface px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background">
              <Bot className="h-5 w-5 text-primary" />
            </div>

            <h3 className="mt-5 text-lg font-semibold">No matching projects</h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a different search or clear the filters.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All Work");
              }}
              className="mt-5 text-sm font-semibold text-primary hover:underline"
            >
              View all work
            </button>
          </div>
        )}
      </section>

      {/* CONTACT CTA */}
      <section className="container mx-auto mt-20 max-w-[1280px] px-5 md:px-7 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
          />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Have an idea?
              </p>

              <h2
                id="portfolio-contact-heading"
                className="scroll-mt-32 mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Let&apos;s build something useful.
              </h2>

              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Tell us what you want to build, improve, or automate.
              </p>
            </div>

            <Link
              href="/start-project"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:-translate-y-0.5"
            >
              Discuss a Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
