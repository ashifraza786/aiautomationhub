import { useState } from "react";
import { ArrowUpRight, Mail, PackageCheck, UserRoundCheck } from "lucide-react";
import "./company.css";

const stages = [
  {
    icon: Mail,
    title: "Customer enquiry",
    text: "A customer emails to ask whether 40 units can arrive by Friday.",
  },
  {
    icon: PackageCheck,
    title: "Stock check",
    text: "The software checks available stock and incoming deliveries against the requested quantity.",
  },
  {
    icon: UserRoundCheck,
    title: "Team approval",
    text: "A sales rep reviews the suggested delivery date and price before sending the quote.",
  },
];

export default function AboutSection() {
  const [active, setActive] = useState(0);
  return (
    <section id="about" className="hub-intro" aria-labelledby="intro-title">
      <div className="intro-grid">
        <div>
          <span className="intro-label">About AI Automation Hub</span>
          <h2 id="intro-title">
            Software built around <em>how you work.</em>
          </h2>
          <p>
            We’re an AI automation and software development agency. We work with
            business owners and their teams to find where work slows down, from
            a crowded inbox to a spreadsheet that only one person understands.
          </p>
          <p>
            Then we connect your website, CRM and business tools so information
            moves between them and your team stays in control of key decisions.
          </p>
          <div className="intro-links">
            <a href="/about">
              About us <ArrowUpRight size={17} />
            </a>
            <a href="#contact">
              Talk to our team <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <div className="intro-example">
          <span className="intro-label">Example workflow</span>
          <h3>From enquiry to quote</h3>
          {stages.map(({ icon: Icon, title, text }, i) => (
            <div className="intro-stage" key={title}>
              <button
                type="button"
                aria-expanded={active === i}
                aria-controls={"intro-step-" + i}
                onClick={() => setActive(active === i ? -1 : i)}
              >
                <Icon size={20} aria-hidden="true" />
                {title}
                <span aria-hidden="true">{active === i ? "−" : "+"}</span>
              </button>
              <p hidden={active !== i} id={"intro-step-" + i}>
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
