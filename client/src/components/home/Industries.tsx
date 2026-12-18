import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { industries } from "../layout/navigation";

const examples = {
  retail: {
    title: "Can we promise pickup today?",
    problem:
      "An online order arrives while the last item on the shelf is already reserved. The store needs to check availability before confirming pickup.",
    steps: [
      "Check stock at the selected store.",
      "Subtract items held for other orders.",
      "Reserve the item or offer another location.",
    ],
    measure: "Pickup orders cancelled because stock was unavailable",
  },
  healthcare: {
    title: "Can we fill a cancelled appointment?",
    problem:
      "When a patient cancels at short notice, reception has little time to call everyone on the waiting list.",
    steps: [
      "Check the calendar for the released slot.",
      "Offer the time to an opted-in patient without sharing clinical details.",
      "Recheck availability before confirming the booking.",
    ],
    measure: "Cancelled slots rebooked before the appointment time",
  },
  manufacturing: {
    title: "Can the next batch start on time?",
    problem:
      "A delayed shipment can leave a production line waiting for parts. The planner needs to know which jobs are affected.",
    steps: [
      "Read the material list for the next batch.",
      "Compare requirements with stock and confirmed deliveries.",
      "Flag shortages for the planner to review before releasing the job.",
    ],
    measure: "Production starts delayed by missing materials",
  },
  "real-estate": {
    title: "Who will handle this site visit?",
    problem:
      "A buyer asks about a listing after hours. Two agents may follow up while another enquiry goes unanswered.",
    steps: [
      "Match the enquiry to the listing and check for an existing lead.",
      "Assign one agent using the team roster.",
      "Offer available viewing times and record the buyer’s choice.",
    ],
    measure: "Time from enquiry to first follow-up",
  },
  hospitality: {
    title: "Is the room ready for early arrival?",
    problem:
      "A guest requests early check-in while housekeeping is still preparing the room. Reception needs a reliable status before replying.",
    steps: [
      "Match the request to the reservation.",
      "Check the room status with housekeeping.",
      "Ask reception to confirm early access or suggest a later time.",
    ],
    measure: "Time to respond to early check-in requests",
  },
  logistics: {
    title: "Which deliveries need attention?",
    problem:
      "A missed depot scan can leave dispatchers unaware of a delay until the customer calls.",
    steps: [
      "Compare shipment scans with scheduled checkpoints.",
      "Flag overdue scans on the dispatch dashboard.",
      "Ask the dispatcher to verify the delay before updating the customer.",
    ],
    measure: "Time from a missed checkpoint to dispatcher review",
  },
  professional: {
    title: "What’s missing before work can start?",
    problem:
      "An engagement is signed, but client documents arrive across several email threads. The team needs one reliable checklist.",
    steps: [
      "Create an onboarding checklist for the agreed scope.",
      "Match received documents to outstanding requests.",
      "Send a reminder for the missing items after staff review.",
    ],
    measure: "Time from signed agreement to project kickoff",
  },
};
export default function Industries() {
  const [selected, select] = useState(0);
  useEffect(() => {
    function sync() {
      const i = industries.findIndex(
        (x) => location.hash === "#industry-" + x.id,
      );
      if (i >= 0 || location.hash === "#industries") {
        select(Math.max(i, 0));
        requestAnimationFrame(() =>
          document
            .getElementById("industries")
            ?.scrollIntoView({ block: "start" }),
        );
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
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
          What could you automate{" "}
          <span className="text-[#b83e18]">in your industry?</span>
        </h2>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Choose an industry"
        >
          {industries.map(({ id, icon: Icon, name }, i) => (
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
              <Icon aria-hidden size={16} />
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
              <item.icon aria-hidden size={24} />
              {item.name}
            </div>
            <h3
              className="my-5 text-3xl lg:text-4xl tracking-tight"
              style={{ fontFamily: "DM Serif Display, serif", fontWeight: 400 }}
            >
              {example.title}
            </h3>
            <p className="leading-7 text-[#54534f]">{example.problem}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
              <a
                href="/start-project"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#b83e18] px-4 text-white hover:bg-[#963111]"
              >
                Discuss your workflow <ArrowRight size={16} />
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
            <p className="border-t border-[#d8beaa] pt-4 text-sm">
              <strong className="block mb-1">What to measure</strong>
              {example.measure}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
