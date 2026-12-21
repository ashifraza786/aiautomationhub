import AboutSection, { profile, steps } from "@/components/home/AboutSection";
const roles = [
  ["AI", "AI automation", "Enquiries and follow-ups"],
  ["UX", "Design", "Websites and customer journeys"],
  ["SW", "Software development", "Internal tools and dashboards"],
  ["DB", "Systems integration", "ERP, CRM and inventory"],
  ["QA", "Testing", "Workflow and release checks"],
];
export default function About() {
  const named = profile.members.length > 0;
  const rows = named
    ? profile.members.map((m) => [
        m.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase(),
        m.name,
        m.role,
      ])
    : roles;
  return (
    <main className="ahPage">
      <AboutSection full />
      <section id="team" className="ahTeam">
        <div>
          <small>{named ? "Our team" : "How we work together"}</small>
          <h2>
            {named
              ? "The people behind the work."
              : "The skills behind each project."}
          </h2>
          <p>
            From the first form a customer fills out to the last check before
            launch, each part of a project needs a clear owner.
          </p>
          <ul>
            {rows.map(([initials, name, role], i) => (
              <li key={i}>
                <span>{initials}</span>
                <b>{name}</b>
                <div>{role}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="ahTeam ahPurpose">
        <div>
          <small>Our mission</small>
          <h2>Give teams time to answer customers.</h2>
          <p>
            We connect everyday tools so people can spend less time copying
            information and more time making decisions.
          </p>
          <small>Our vision</small>
          <p>
            We want small businesses to be able to trace every request from
            first contact to delivery, even as their teams grow.
          </p>
          <h3>From enquiry to quote</h3>
          {steps.map(([title, text]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{text}</p>
            </details>
          ))}
          <div className="ahLinks">
            <a href="/solutions">Explore solutions ↗</a>
            <a href="/start-project">Request a free consultation ↗</a>
          </div>
        </div>
      </section>
    </main>
  );
}
