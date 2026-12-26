import { MotionConfig } from "framer-motion";
import "./Home.css";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";

import TechStackMarquee from "@/components/TechStackMarquee";
import Hero from "@/components/home/Hero";
import ProblemSolution from "@/components/home/ProblemSolution";
import FlagshipSolutions from "@/components/home/FlagshipSolutions";
import Industries from "@/components/home/Industries";
import WhatWeBuild from "@/components/home/WhatWeBuild";
import HowWeWork from "@/components/home/HowWeWork";
import WhyAIHub from "@/components/home/WhyAIHub";
import BusinessGrowth from "@/components/home/BussinessGrowth";
import FutureVision from "@/components/home/FutureVision";
import FinalCTA from "@/components/home/FinalCTA";
import AboutSection from "@/components/home/AboutSection";
import ContactSection from "@/components/home/ContactSection";
import OptimizedImage from "@/components/optimizedImage";
import { homepageProjects } from "@/data/projectData";

const PHONE_CLEAN = "919262838454";

const WA_BASE = `https://wa.me/${PHONE_CLEAN}?text=Hello%20AIAutomationHub%2C%20I%20want%20to%20discuss%20a%20project.`;

function track(event: string, data?: Record<string, string>) {
  try {
    if (typeof window !== "undefined" && (window as any).va) {
      (window as any).va("event", {
        name: event,
        ...data,
      });
    }

    console.info("[analytics]", event, data);
  } catch {
    // Analytics should never interrupt the user experience.
  }
}

export default function Home() {
  const [showFloatingWA, setShowFloatingWA] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const contact = document.getElementById("contact");
      setShowFloatingWA(
        window.scrollY > 240 &&
          !!contact &&
          contact.getBoundingClientRect().top > window.innerHeight,
      );
    };

    onScroll();
    window.addEventListener("resize", onScroll);

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <MotionConfig reducedMotion="user">
        <main className="hub-home">
          {/* 01 — HERO */}
          <Hero />

          {/* 02 — CORE SERVICES */}
          <WhatWeBuild />

          {/* 03 — PROBLEM → SOLUTION */}
          <ProblemSolution />
          <FlagshipSolutions />
          <Industries />

          {/* 04 — HOW WE WORK */}
          <HowWeWork />

          {/* 05 — WHY AI AUTOMATIONHUB */}
          <WhyAIHub />

          <TechStackMarquee />

          {/* 06 — SELECTED PROJECTS */}
          <section
            id="selected-work"
            aria-labelledby="portfolio-title"
            style={{ scrollMarginTop: 116 }}
            className="container mx-auto max-w-[1280px] scroll-mt-24 px-5 py-16 sm:px-7 sm:py-20 lg:px-8 lg:py-24"
          >
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Selected Work
              </p>

              <h2
                id="portfolio-title"
                style={{
                  fontFamily: "DM Serif Display, serif",
                  fontWeight: 400,
                }}
                className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl"
              >
                Explore our{" "}
                <span className="text-primary">work & innovation.</span>
              </h2>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                Explore our client projects, intelligent digital solutions and
                research initiatives designed around real-world business
                challenges.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-7xl grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {homepageProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={project.href || "/work"}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_16px_45px_rgba(0,0,0,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transform-none motion-reduce:transition-none"
                >
                  {/* Actual Project Cover */}

                  {project.image && (
                    <div className="relative aspect-video overflow-hidden border-b border-border bg-background">
                      <OptimizedImage
                        src={project.image}
                        alt={`${project.title} project preview`}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    </div>
                  )}

                  {/* Project Information */}

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground">
                        PROJECT {project.number}
                      </span>

                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="text-xs font-medium text-primary">
                        {project.category}
                        {" · "}
                        {project.status}
                      </p>

                      <h3 className="mt-3 text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                        {project.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-auto pt-6">
                      {/* Project Technologies */}

                      <div className="mb-5 flex flex-wrap gap-2">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#f6e9de] px-2 py-1 text-xs text-[#853012]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="border-t border-border pt-4">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold transition-colors group-hover:text-primary">
                          {project.category === "Research & Innovation"
                            ? "Explore Research"
                            : project.category === "Product Prototype"
                              ? "Explore Prototype"
                              : "View Case Study"}

                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* One main CTA for the complete portfolio */}
            <div className="mt-9 flex justify-center">
              <Link
                href="/work"
                onClick={() =>
                  track("explore_all_projects_click", {
                    location: "homepage_selected_work",
                  })
                }
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Explore All Projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </section>

          {/* 07 — BUSINESS GROWTH */}
          <BusinessGrowth />

          {/* 08 — COMPANY & CREDIBILITY */}
          <AboutSection />

          {/* 09 — LONG-TERM PRODUCT VISION */}
          <FutureVision />

          {/* 10 — FINAL CONVERSION */}
          <FinalCTA />

          {/* 11 — CONTACT & LEAD GENERATION */}
          <ContactSection />
        </main>
      </MotionConfig>

      {/* Floating WhatsApp */}
      {showFloatingWA && (
        <a
          href={WA_BASE}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open WhatsApp chat"
          title="Chat on WhatsApp"
          onClick={() =>
            track("whatsapp_click", {
              location: "floating_button",
            })
          }
          className="
      fixed bottom-5 right-5 z-50
      flex h-14 w-14
      items-center justify-center
      rounded-full
      bg-white
      shadow-[0_8px_30px_rgba(0,0,0,0.28)]
      transition-all duration-300
      hover:-translate-y-1
      hover:scale-110
      hover:shadow-[0_10px_36px_rgba(0,0,0,0.34)]
      focus:outline-none
      focus-visible:ring-2
      focus-visible:ring-[#25D366]
      focus-visible:ring-offset-2
      focus-visible:ring-offset-background
      sm:bottom-6 sm:right-6
      sm:h-16 sm:w-16
    "
        >
          <img
            src="/images/brands/whatsapp-icon.svg"
            alt=""
            width={40}
            height={40}
            className="block h-10 w-10 object-contain"
            aria-hidden="true"
            draggable={false}
          />
        </a>
      )}
    </div>
  );
}
