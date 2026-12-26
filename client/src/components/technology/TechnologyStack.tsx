import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import BrandLogo from "@/components/technology/BrandLogo";
import {
  technologyBrands as brands,
  type TechnologyBrand,
} from "@/data/technologyData";
import {
  ArrowUpRight,
  Code2,
  Server,
  Bot,
  Workflow,
  Database,
  Cloud,
  Network,
  GitBranch,
  Layers3,
} from "lucide-react";

/* ========================================
   TECHNOLOGY CONFIGURATION
======================================== */

const technologyGroups = [
  {
    id: "frontend",
    title: "Frontend Development",
    icon: Code2,
    description: "Responsive, accessible and modern digital experiences.",
    technologies: [
      {
        name: "React",
        logo: "react.svg",
        url: "https://react.dev/",
      },
      {
        name: "TypeScript",
        logo: "typescript.svg",
        url: "https://www.typescriptlang.org/",
      },
      {
        name: "Tailwind CSS",
        logo: "tailwindcss.svg",
        url: "https://tailwindcss.com/",
      },
      {
        name: "Vite",
        logo: "vite.svg",
        url: "https://vite.dev/",
      },
    ],
  },

  {
    id: "backend",
    title: "Backend Development",
    icon: Server,
    description: "Reliable APIs, application logic and business services.",
    technologies: [
      {
        name: "Python",
        logo: "python.svg",
        url: "https://www.python.org/",
      },
      {
        name: "Node.js",
        logo: "nodejs.svg",
        url: "https://nodejs.org/",
      },
      {
        name: "FastAPI",
        logo: "fastapi.svg",
        url: "https://fastapi.tiangolo.com/",
      },
      {
        name: "Express.js",
        logo: "expressjs.svg",
        url: "https://expressjs.com/",
      },
    ],
  },

  {
    id: "ai",
    title: "Artificial Intelligence",
    icon: Bot,
    description:
      "AI assistants, intelligent workflows and language model integrations.",
    technologies: [
      {
        name: "OpenAI",
        logo: "openai.svg",
        url: "https://openai.com/",
      },
      {
        name: "Ollama",
        logo: "ollama.svg",
        url: "https://ollama_light.com/",
      },
      {
        name: "LangChain",
        logo: "langchain.svg",
        url: "https://www.langchain.com/",
      },
    ],
  },

  {
    id: "automation",
    title: "Workflow Automation",
    icon: Workflow,
    description: "Connected applications and automated business processes.",
    technologies: [
      {
        name: "n8n",
        logo: "n8n.svg",
        url: "https://n8n.io/",
      },
      {
        name: "Make",
        logo: "make.svg",
        url: "https://www.make.com/",
      },
      {
        name: "Zapier",
        logo: "zapier.svg",
        url: "https://zapier.com/",
      },
    ],
  },

  {
    id: "database",
    title: "Database & Data Management",
    icon: Database,
    description: "Structured business records, persistent data and caching.",
    technologies: [
      {
        name: "PostgreSQL",
        logo: "postgresql.svg",
        url: "https://www.postgresql.org/",
      },
      {
        name: "Redis",
        logo: "redis.svg",
        url: "https://redis.io/",
      },
    ],
  },

  {
    id: "infrastructure",
    title: "Cloud & Infrastructure",
    icon: Cloud,
    description: "Application deployment and containerized environments.",
    technologies: [
      {
        name: "Docker",
        logo: "docker.svg",
        url: "https://www.docker.com/",
      },
      {
        name: "Vercel",
        logo: "vercel.svg",
        url: "https://vercel.com/",
      },
    ],
  },

  {
    id: "integrations",
    title: "Business Integrations",
    icon: Network,
    description:
      "Connect business applications, communication and operational data.",
    technologies: [
      {
        name: "WhatsApp",
        logo: "whatsapp-icon.svg",
        url: "https://www.whatsapp.com/business/",
      },
      {
        name: "Shopify",
        logo: "shopify.svg",
        url: "https://www.shopify.com/",
      },
      {
        name: "HubSpot",
        logo: "hubspot-1.svg",
        url: "https://www.hubspot.com/",
      },
      {
        name: "Google Sheets",
        logo: "google-sheets-logo-icon.svg",
        url: "https://workspace.google.com/products/sheets/",
      },
    ],
  },

  {
    id: "engineering",
    title: "Engineering & Collaboration",
    icon: GitBranch,
    description: "Version control and structured software development.",
    technologies: [
      {
        name: "GitHub",
        logo: "github.svg",
        url: "https://github.com/",
      },
    ],
  },
];

/* ========================================
   TECHNOLOGY TYPE
======================================== */

type TechnologyItem = TechnologyBrand;

/* ========================================
   REUSABLE TECHNOLOGY LOGO

   Local SVG asset with fallback.
======================================== */

function TechnologyLogo({ technology }: { technology: TechnologyItem }) {
  const [failed, setFailed] = useState(false);

  return (
    <a
      href={technology.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${technology.name} website`}
      className="
        group relative flex min-w-0 flex-col
        items-center justify-center gap-3
        rounded-xl border border-[#E2DBD0]
        bg-[#F3EAE1] px-2 py-5
        transition-colors duration-300
        hover:border-[#00452F]/40
        hover:bg-[#E2DBD0]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[#00452F]
      "
    >
      {/* External link indicator */}

      <ArrowUpRight
        size={12}
        aria-hidden="true"
        className="
          absolute right-2 top-2
          text-[#625F56] opacity-0
          transition-opacity
          group-hover:opacity-100
          group-focus-visible:opacity-100
        "
      />

      {/* Authentic local logo */}

      <div
        className="
          flex h-14 w-14 shrink-0
          items-center justify-center
          overflow-hidden rounded-xl
          bg-white p-2.5
          transition-transform duration-300
          motion-safe:group-hover:scale-105
        "
        aria-hidden="true"
      >
        {!failed ? (
          <img
            src={`/images/brands/${technology.logo}`}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setFailed(true)}
            className="
              block h-9 w-9
              object-contain object-center
            "
          />
        ) : (
          <span
            className="
              text-xl font-bold
              text-[#E2DBD0]
            "
          >
            {technology.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>

      {/* Technology name */}

      <span
        className="
          max-w-full break-words
          text-center text-xs
          font-medium leading-5
          text-[#242420]
        "
      >
        {technology.name}
      </span>
    </a>
  );
}

/* ========================================
   MAIN TECHNOLOGY STACK COMPONENT
======================================== */

export default function TechnologyStack() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="technology-stack"
      aria-labelledby="technology-stack-heading"
      className="
        scroll-mt-24
        border-y border-[#E2DBD0]
        bg-[#F5F0E7]
      "
    >
      <div
        className="
          mx-auto max-w-[1280px]
          px-5 py-[72px]
          sm:px-7 sm:py-24
          lg:px-8 lg:py-[120px]
        "
      >
        {/* ========================================
            SECTION HEADER
        ======================================== */}

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{
            once: true,
            amount: 0.15,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.55,
          }}
          className="max-w-[780px]"
        >
          <div
            className="
              mb-5 inline-flex items-center
              gap-2 rounded-full
              border border-[#E2DBD0]
              bg-[#FFFDF9]
              px-3 py-2
            "
          >
            <Layers3 size={14} className="text-[#00452F]" aria-hidden="true" />

            <span
              className="
                text-[10px] font-semibold
                uppercase tracking-[0.14em]
                text-[#625F56]
              "
            >
              OUR TECHNOLOGY ECOSYSTEM
            </span>
          </div>

          <h2
            id="technology-stack-heading"
            className="
              text-3xl font-bold
              leading-[1.1]
              tracking-[-0.025em]
              !text-[#242420]
              sm:text-4xl lg:text-5xl
            "
          >
            Modern technology.
            <br />
            <span className="text-[#00452F]">
              Practical business solutions.
            </span>
          </h2>

          <p
            className="
              mt-5 max-w-[700px]
              text-base leading-[1.7]
              text-[#625F56] sm:text-lg
            "
          >
            We select frameworks, automation platforms, AI capabilities and
            infrastructure around the actual requirements of each project.
          </p>
        </motion.div>

        {/* ========================================
            TECHNOLOGY GROUPS
        ======================================== */}

        <div
          className="
            mt-12 grid gap-5
            lg:grid-cols-2
          "
        >
          {technologyGroups.map((group, index) => {
            const Icon = group.icon;

            return (
              <motion.article
                key={group.id}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.12,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.45,
                  delay: reduceMotion ? 0 : (index % 2) * 0.06,
                }}
                className="
                  min-w-0 rounded-2xl
                  border border-[#E2DBD0]
                  bg-[#FFFDF9]
                  p-5 sm:p-7
                  transition-colors
                  hover:border-[#00452F]/25
                "
              >
                {/* Category header */}

                <div
                  className="
                    flex items-start
                    justify-between gap-4
                  "
                >
                  <div
                    className="
                      flex h-11 w-11 shrink-0
                      items-center justify-center
                      rounded-xl
                      border border-[#00452F]/20
                      bg-[#00452F]/10
                      text-[#00452F]
                    "
                  >
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </div>

                  <span
                    className="
                      text-[11px] font-semibold
                      tracking-widest
                      text-[#625F56]
                    "
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3
                  className="
                    mt-5 text-xl font-semibold
                    !text-[#242420]
                  "
                >
                  {group.title}
                </h3>

                <p
                  className="
                    mt-2 text-sm leading-6
                    text-[#625F56]
                  "
                >
                  {group.description}
                </p>

                {/* Authentic brand assets */}

                <div
                  className="
                    mt-6 grid grid-cols-2
                    gap-3 border-t
                    border-[#E2DBD0] pt-5
                    sm:grid-cols-4
                  "
                >
                  {group.technologies.map((technology) => (
                    <TechnologyLogo
                      key={technology.name}
                      technology={technology}
                    />
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* ========================================
            TECHNOLOGY SELECTION NOTE
        ======================================== */}

        <div
          className="
            mt-8 flex items-start gap-3
            rounded-xl border border-[#E2DBD0]
            bg-[#FFFDF9] p-5
          "
        >
          <Layers3
            size={20}
            className="mt-0.5 shrink-0 text-[#00452F]"
            aria-hidden="true"
          />

          <p
            className="
              text-sm leading-6
              text-[#625F56]
            "
          >
            Technology selection depends on project requirements, integration
            availability, security, performance and long-term maintainability.
            Product names and logos belong to their respective owners.
          </p>
        </div>
      </div>
    </section>
  );
}
