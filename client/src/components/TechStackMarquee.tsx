import { motion, useReducedMotion } from "framer-motion";

const palette = {
  background: "#202722",
  text: "#F4F0E8",
  muted: "#B7C0B4",
  border: "rgba(183, 197, 181, 0.22)",
};

const tools = [
  {
    name: "Make",
    logo: "/images/brands/make.svg",
  },
  {
    name: "Zapier",
    logo: "/images/brands/zapier.svg",
  },
  {
    name: "Shopify",
    logo: "/images/brands/shopify.svg",
  },
  {
    name: "Analytics",
    logo: "/images/brands/google-analytics.svg",
  },
  {
    name: "WhatsApp",
    logo: "/images/brands/whatsapp-icon.svg",
  },
  {
    name: "Slack",
    logo: "/images/brands/slack-new-logo.svg",
  },
  {
    name: "Telegram",
    logo: "https://cdn.simpleicons.org/telegram/2AABEE",
  },
  {
    name: "HubSpot",
    logo: "/images/brands/hubspot-1.svg",
  },
  {
    name: "Notion",
    logo: "/images/brands/notion-2.svg",
  },
  {
    name: "Airtable",
    logo: "/images/brands/airtable-2.svg",
  },
  {
    name: "Google Sheets",
    logo: "/images/brands/google-sheets-logo-icon.svg",
  },
];

export default function TechStackMarquee() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Technology tools we work with"
      className="tech-stack-section"
      style={{
        backgroundColor: "transparent",
        color: palette.text,
        fontFamily: '"Geist", sans-serif',
      }}
    >
      <div
        className="tech-stack-panel"
        style={{
          position: "relative",
          overflow: "hidden",
          backgroundColor: palette.background,
          color: palette.text,
          border: `1px solid ${palette.border}`,
          borderRadius: "20px",
          boxShadow: "0 18px 45px rgba(32, 39, 34, 0.12)",
        }}
      >
        <p
          className="tech-stack-label"
          style={{
            color: palette.text,
            letterSpacing: "0.16em",
            fontWeight: 600,
          }}
        >
          THE STACK WE BUILD WITH
        </p>

        <div className="tech-stack-viewport">
          <motion.div
            className="tech-stack-track"
            animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={
              reduceMotion
                ? undefined
                : {
                    duration: 32,
                    ease: "linear",
                    repeat: Infinity,
                  }
            }
          >
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="tech-stack-group"
                aria-hidden={copy === 1}
              >
                {tools.map((tool) => (
                  <div
                    className="tech-stack-tool"
                    key={tool.name}
                    title={tool.name}
                  >
                    <span
                      className="tech-stack-mark"
                      aria-hidden="true"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "42px",
                        height: "42px",
                        color: palette.text,
                      }}
                    >
                      <img
                        src={tool.logo}
                        alt=""
                        loading="lazy"
                        draggable={false}
                        style={{
                          display: "block",
                          width: "36px",
                          height: "36px",
                          objectFit: "contain",
                        }}
                      />
                    </span>

                    <span
                      className="tech-stack-name"
                      style={{ color: palette.muted }}
                    >
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
