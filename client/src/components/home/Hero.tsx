import { useState } from "react";

import {
  ArrowRight,
  ArrowLeft,
  PhoneCall,
  Receipt,
  ShieldCheck,
  Zap,
  Boxes,
} from "lucide-react";

import "./workflow.css";

/* ========================================
   BUSINESS WORKFLOW EXAMPLES
======================================== */

const examples = [
  {
    icon: PhoneCall,
    name: "AI receptionist",
    event: "Missed call",
    action: "Send a booking link",
    result: "The caller can pick a time without waiting for a callback.",
  },
  {
    icon: Receipt,
    name: "Payment recovery",
    event: "Invoice overdue",
    action: "Check the balance",
    result: "Only customers with an unpaid balance receive a reminder.",
  },
  {
    icon: ShieldCheck,
    name: "Business monitoring",
    event: "After-hours entry",
    action: "Check the shift roster",
    result: "The manager gets an alert if no one is scheduled.",
  },
  {
    icon: Zap,
    name: "Energy monitoring",
    event: "Idle machine drawing power",
    action: "Compare normal usage",
    result: "Maintenance gets a ticket when excess usage persists.",
  },
  {
    icon: Boxes,
    name: "Inventory protection",
    event: "Stock running low",
    action: "Check incoming orders",
    result:
      "The buyer sees a reorder suggestion that accounts for stock in transit.",
  },
];

/* ========================================
   EXISTING ANIMATED DESK

   Design and animation preserved.
======================================== */

function Desk() {
  return (
    <div className="wf-mini" aria-hidden="true">
      <div className="wf-room">
        <div className="wf-tabletop" />
        <div className="wf-foot" />
        <div className="wf-stem" />

        <div className="wf-monitor">
          <div>
            {Array.from({ length: 25 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    8 +
                    Math.abs(Math.sin(i * 0.68)) *
                      Math.sin((i * Math.PI) / 25) *
                      65 +
                    "%",
                  animationDelay: -i * 0.12 + "s",
                }}
              />
            ))}
          </div>
        </div>

        <div className="wf-keys">
          {Array.from({ length: 44 }, (_, i) => (
            <i key={i} />
          ))}
        </div>

        <div className="wf-mouse" />

        <div className="wf-pot">
          {Array.from({ length: 7 }, (_, i) => (
            <i
              key={i}
              style={{
                transform: "rotate(" + (i - 3) * 21 + "deg)",
                height: 60 - (i % 3) * 9,
              }}
            />
          ))}
        </div>

        <div className="wf-books" />
      </div>
    </div>
  );
}

/* ========================================
   MAIN HERO COMPONENT
======================================== */

export default function Hero() {
  const [index, setIndex] = useState(0);

  const item = examples[index];
  const Icon = item.icon;

  const currentExample = String(index + 1).padStart(2, "0");
  const totalExamples = String(examples.length).padStart(2, "0");

  function changeExample(direction: number) {
    setIndex(
      (previousIndex) =>
        (previousIndex + direction + examples.length) % examples.length,
    );
  }

  return (
    <section className="wf" aria-labelledby="wf-title">
      <div className="wf-wrap">
        {/* ========================================
            BUSINESS POSITIONING
        ======================================== */}

        <div className="wf-copy">
          <small>AI Automation Hub</small>

          <h1 id="wf-title">
            Intelligent technology
            <br />
            for <em>growing businesses.</em>
          </h1>

          <p>
            We build AI automation, custom software, ERP systems and digital
            solutions that help businesses reduce manual work, improve
            operations and scale efficiently.
          </p>

          {/* Existing conversion actions */}

          <div className="wf-links">
            <a href="/start-project">
              Request a free consultation
              <ArrowRight size={18} aria-hidden="true" />
            </a>

            <a href="/solutions">Explore solutions</a>
          </div>
        </div>

        {/* ========================================
            INTERACTIVE WORKFLOW EXPERIENCE
        ======================================== */}

        <div
          className="wf-demo"
          role="group"
          aria-label="Illustrative business automation workflows"
        >
          <Desk />

          <div className="wf-story" aria-live="polite" aria-atomic="true">
            <div className="wf-in">
              <Icon size={19} aria-hidden="true" />

              {item.event}
            </div>

            <div className="wf-out">
              <small>
                Example {currentExample} / {totalExamples}
                {" · "}
                {item.name}
              </small>

              <h2>{item.action}</h2>

              <p>{item.result}</p>
            </div>
          </div>

          {/* ========================================
              CAROUSEL NAVIGATION
          ======================================== */}

          <div className="wf-controls">
            {[-1, 1].map((direction) => (
              <button
                key={direction}
                type="button"
                aria-label={
                  direction < 0
                    ? "Previous workflow example"
                    : "Next workflow example"
                }
                onClick={() => changeExample(direction)}
              >
                {direction < 0 ? (
                  <ArrowLeft size={18} aria-hidden="true" />
                ) : (
                  <ArrowRight size={18} aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
