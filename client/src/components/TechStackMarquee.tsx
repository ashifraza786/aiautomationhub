import { motion, useReducedMotion } from "framer-motion";

import BrandLogo from "@/components/technology/BrandLogo";
import { marqueeTools as tools } from "@/data/technologyData";

const palette = {
  background: "#202722",
  text: "#F4F0E8",
  muted: "#B7C0B4",
  border: "rgba(183, 197, 181, 0.22)",
};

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
                        color: palette.background,
                        backgroundColor: "#FFFFFF",
                        borderRadius: "10px",
                      }}
                    >
                      <BrandLogo brand={tool} size={28} />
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
