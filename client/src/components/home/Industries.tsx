import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { industries } from "../layout/navigation";
import ServiceImage from "@/components/shared/ServiceImage";
import { industryAssets } from "@/data/iconAssets";

const examples = {
  retail: {
    title: "Prevent Lost Sales From Inventory Gaps.",

    problem:
      "Disconnected inventory records can lead to stock shortages, cancelled orders and inaccurate product availability across physical stores and online channels.",

    impact:
      "Lost sales opportunities, additional administrative work and reduced customer satisfaction.",

    solution: "Smart Inventory & Order Management",

    steps: [
      "Connect inventory, sales and incoming order data.",
      "Check available stock, reserved items and expected deliveries.",
      "Flag shortages and suggest replenishment for staff review.",
    ],

    value:
      "Improve stock visibility, reduce avoidable cancellations and support better purchasing decisions.",

    measure: "Stockout frequency and inventory-related order cancellations",
  },

  healthcare: {
    title: "Reduce Missed Appointments and Enquiries.",

    problem:
      "Busy reception teams may struggle to answer every enquiry, manage appointment changes and follow up with patients on time.",

    impact:
      "Unused appointment capacity, additional administrative work and delayed patient communication.",

    solution: "AI Receptionist & Appointment Automation",

    steps: [
      "Capture incoming enquiries and check appointment availability.",
      "Offer suitable appointment times to opted-in patients without sharing clinical details.",
      "Confirm availability and route exceptions to reception staff.",
    ],

    value:
      "Improve appointment utilization and reduce repetitive reception work.",

    measure:
      "Appointment booking rate and cancelled slots successfully rebooked",
  },

  manufacturing: {
    title: "Keep Production Moving Without Unexpected Delays.",

    problem:
      "Disconnected inventory, procurement and production records make it difficult to identify material shortages before manufacturing begins.",

    impact:
      "Production downtime, delayed deliveries and increased operating costs.",

    solution: "Intelligent Manufacturing ERP",

    steps: [
      "Connect production schedules, inventory and procurement records.",
      "Compare material requirements with available stock and confirmed deliveries.",
      "Flag potential shortages for production planners to review.",
    ],

    value:
      "Improve production visibility and support more reliable operational planning.",

    measure: "Production starts delayed by material shortages",
  },

  "real-estate": {
    title: "Turn More Property Enquiries Into Opportunities.",

    problem:
      "Property enquiries arrive through websites, calls, campaigns and messaging platforms. Without centralized tracking, leads may receive delayed or duplicate follow-ups.",

    impact:
      "Missed sales opportunities, inefficient marketing expenditure and inconsistent customer communication.",

    solution: "AI Lead Recovery & Real Estate CRM",

    steps: [
      "Capture enquiries and check for existing customer records.",
      "Qualify requirements and assign an available sales representative.",
      "Coordinate property visits and track follow-up activities.",
    ],

    value:
      "Improve lead visibility, response times and sales team coordination.",

    measure: "Lead response time and enquiry-to-site-visit conversion rate",
  },

  hospitality: {
    title: "Deliver Faster and More Connected Guest Experiences.",

    problem:
      "Booking enquiries, guest requests and room availability information may be spread across multiple systems and departments.",

    impact:
      "Delayed responses, missed booking opportunities and inconsistent guest experiences.",

    solution: "Guest Service & Booking Automation",

    steps: [
      "Connect reservation records and incoming guest requests.",
      "Check room availability and operational status.",
      "Send relevant responses or route requests to the responsible staff.",
    ],

    value: "Improve guest communication and coordination between departments.",

    measure: "Guest enquiry response time and booking conversion rate",
  },

  logistics: {
    title: "Identify Delivery Problems Before Customers Complain.",

    problem:
      "Manual shipment tracking and disconnected operational records can make delivery delays difficult to identify in time.",

    impact:
      "Additional support work, delayed deliveries and reduced customer confidence.",

    solution: "Intelligent Logistics & Operations Dashboard",

    steps: [
      "Connect shipment records and scheduled delivery checkpoints.",
      "Identify overdue scans and potential delivery exceptions.",
      "Notify dispatchers to verify issues before updating customers.",
    ],

    value: "Improve shipment visibility and support faster exception handling.",

    measure: "Time from delivery exception to operational review",
  },

  professional: {
    title: "Spend Less Time Managing Repetitive Client Work.",
    problem:
      "Client documents, approvals, onboarding tasks and follow-ups are often distributed across emails, spreadsheets and messaging applications.",

    impact:
      "Delayed project starts, unnecessary administrative work and inconsistent client experiences.",
    solution: "Client Onboarding & Workflow Automation",
    steps: [
      "Create a centralized onboarding checklist for the agreed scope.",
      "Track received documents, approvals and outstanding requirements.",
      "Prepare reminders and assign pending tasks for staff review.",
    ],

    value:
      "Reduce administrative effort and improve consistency across client engagements.",
    measure: "Time from signed agreement to project kickoff",
  },
};

export default function Industries() {
  const [selected, select] = useState(0);
  useEffect(() => {
    let frame = 0;

    function sync() {
      const hash = window.location.hash;

      const index = industries.findIndex(
        (industry) => hash === "#industry-" + industry.id,
      );

      if (index >= 0 || hash === "#industries") {
        select(Math.max(index, 0));

        window.cancelAnimationFrame(frame);

        frame = window.requestAnimationFrame(() => {
          document
            .getElementById("industries")
            ?.scrollIntoView({ block: "start" });
        });
      }
    }

    sync();

    window.addEventListener("hashchange", sync);

    return () => {
      window.removeEventListener("hashchange", sync);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  const item = industries[selected],
    example = examples[item.id];
  return (
    <section
      id="industries"
      aria-labelledby="industries-title"
      className="border-y border-[#ddd6ca] bg-[#faf6ef] text-[#242524] py-14 lg:py-20"
      style={{ scrollMarginTop: 116 }}
    >
      <div className="mx-auto w-[90%] max-w-[1320px]">
        <p className="text-xs uppercase font-bold tracking-[.15em] text-[#ac3916]">
          Industries we serve
        </p>
        <h2
          id="industries-title"
          className="mt-3 mb-8 text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight"
          style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
        >
          Technology solutions{" "}
          <span className="text-[#b83e18]">built for your industry.</span>
        </h2>
        <p className="mb-8 max-w-3xl text-sm leading-7 text-[#54534f] sm:text-base">
          Every industry has different operational challenges. Explore how
          intelligent automation, custom software and connected business systems
          could help address the problems your business faces.
        </p>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Choose an industry"
        >
          {industries.map(({ id, name }, i) => (
            <button
              type="button"
              key={id}
              aria-controls="industry-example"
              aria-pressed={selected === i}
              onClick={() => {
                select(i);
                history.replaceState(history.state, "", "#industry-" + id);
              }}
              className={
                "inline-flex items-center gap-2 rounded-xl border min-h-11 px-3 text-xs sm:text-sm font-semibold cursor-pointer transition-colors hover:border-[#b83e18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83e18] " +
                (selected === i
                  ? "bg-[#b83e18] border-[#b83e18] text-white"
                  : "border-[#ddd6ca] bg-white text-[#242524]")
              }
            >
              <ServiceImage
                src={industryAssets[id]}
                alt=""
                size={16}
                style={{
                  filter: selected === i ? "brightness(0) invert(1)" : "none",
                }}
              />
              {name}
            </button>
          ))}
        </div>
        <article
          id="industry-example"
          aria-live="polite"
          aria-atomic="true"
          className="grid lg:grid-cols-2 items-center gap-7 lg:gap-14 mt-6 rounded-3xl bg-white border border-[#ddd6ca] p-5 sm:p-9 lg:p-12"
        >
          <div>
            <div className="flex items-center gap-3 text-[#a63512] font-bold text-sm">
              <ServiceImage src={industryAssets[item.id]} alt="" size={24} />
              {item.name}
            </div>
            <h3
              className="my-5 text-3xl lg:text-4xl tracking-tight"
              style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
            >
              {example.title}
            </h3>

            <p className="leading-7 text-[#54534f]">{example.problem}</p>

            {/* Business impact */}

            <div className="mt-5 border-l-2 border-[#b83e18] pl-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#a63512]">
                Business impact
              </p>

              <p className="mt-2 text-sm leading-6 text-[#54534f]">
                {example.impact}
              </p>
            </div>

            {/* Proposed technology solution */}

            <div className="mt-5 rounded-xl border border-[#ddd6ca] bg-[#faf6ef] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#a63512]">
                Proposed solution
              </p>

              <p className="mt-2 text-base font-semibold text-[#242524]">
                {example.solution}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
              <a
                href={`/start-project?topic=${encodeURIComponent(
                  example.solution,
                )}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#b83e18] px-4 text-white hover:bg-[#963111]"
              >
                Discuss your requirements <ArrowRight size={16} />
              </a>
              <a
                href={item.url}
                className="inline-flex min-h-11 items-center gap-1 text-[#a63512] hover:underline"
              >
                {item.service}
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <div className="rounded-2xl bg-[#f6e9de] p-5 sm:p-8">
            <p className="text-xs uppercase tracking-widest font-bold text-[#963111]">
              Example workflow
            </p>
            <ol className="my-5 grid gap-4">
              {example.steps.map((step, i) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-sm leading-6"
                >
                  <span className="grid place-items-center shrink-0 size-7 rounded-full bg-white text-xs font-bold text-[#a63512]">
                    0{i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <div className="space-y-4 border-t border-[#d8beaa] pt-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#963111]">
                  Expected business value
                </p>

                <p className="mt-2 text-sm leading-6 text-[#242524]">
                  {example.value}
                </p>
              </div>

              <div className="border-t border-[#d8beaa] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#963111]">
                  What to measure
                </p>

                <p className="mt-2 text-sm leading-6 text-[#54534f]">
                  {example.measure}
                </p>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

