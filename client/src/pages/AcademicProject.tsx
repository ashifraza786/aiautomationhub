import ProjectReview from "./ProjectReview";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projectData } from "@/data/projectData";

export default function AcademicProject() {
  const project = projectData.find(
    (p) => p.slug === "ai-based-early-detection-of-medication-non-adherence",
  );
  if (!project)
    return (
      <main className="pt-40 text-center">
        <Link href="/work">Back to portfolio</Link>
      </main>
    );
  return (
    <main className="mx-auto max-w-4xl px-6 pt-40 pb-24">
      <Link
        href="/work"
        className="inline-flex items-center gap-2 text-primary font-semibold"
      >
        <ArrowLeft size={16} /> All projects
      </Link>
      <p className="mt-12 text-xs font-bold uppercase tracking-widest text-primary">
        RESEARCH & INNOVATION · HEALTHCARE AI
      </p>
      <h1
        className="my-6 text-4xl md:text-6xl leading-tight"
        style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
      >
        {project.title}
      </h1>
      <p className="text-lg leading-8 text-muted-foreground">
        MedAdhere is an AI-powered healthcare research initiative exploring how
        predictive analytics, medication usage patterns and intelligent
        monitoring can support the early identification of medication
        non-adherence risks.
      </p>
      <div className="my-10 grid gap-5 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-white p-6">
          <h2 className="mb-3 text-xl font-bold">Research question</h2>
          <p>
            What information would a system need to flag a possible change in
            medication habits for human review?
          </p>
        </section>
        <section className="rounded-2xl bg-[#f6e9de] p-6">
          <h2 className="mb-3 text-xl font-bold">Scope and limitations</h2>
          <p>
            The project covers problem definition and proposed system design.
            Clinical effectiveness and measured outcomes have not been verified.
          </p>
        </section>
      </div>
      <ProjectReview slug="ai-based-early-detection-of-medication-non-adherence" />
      <Link
        className="inline-flex items-center gap-2 font-semibold text-primary"
        href="/start-project?topic=Something%20Custom"
      >
        Discuss a research project <ArrowRight size={16} />
      </Link>
    </main>
  );
}
