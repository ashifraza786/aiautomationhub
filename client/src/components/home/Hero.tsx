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
export default function Hero() {
  const [index, setIndex] = useState(0);
  const item = examples[index];
  return (
    <section className="wf" aria-labelledby="wf-title">
      <div className="wf-wrap">
        <div className="wf-copy">
          <small>AI Automation Hub</small>
          <h1 id="wf-title">
            Less busywork.
            <br />
            More time for <em>customers.</em>
          </h1>
          <p>
            We build AI agents and custom software that follow up on missed
            calls, chase overdue payments and flag problems before they disrupt
            your day.
          </p>
          <div className="wf-links">
            <a href="/start-project">
              Start your project <ArrowRight size={18} />
            </a>
            <a href="/solutions">Explore solutions</a>
          </div>
        </div>
        <div className="wf-demo" role="group" aria-label="Example workflows">
          <Desk />
          <div
            aria-live="polite"
            aria-atomic="true"
            key={index}
            className="wf-story"
          >
            <div className="wf-in">
              <item.icon size={19} />
              {item.event}
            </div>
            <div className="wf-out">
              <small>
                Example 0{index + 1} / 05 · {item.name}
              </small>
              <h2>{item.action}</h2>
              <p>{item.result}</p>
            </div>
          </div>
          <div className="wf-controls">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                aria-label={(dir < 0 ? "Previous" : "Next") + " example"}
                onClick={() =>
                  setIndex((index + dir + examples.length) % examples.length)
                }
              >
                {dir < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
