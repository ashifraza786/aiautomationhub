import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import "./company.css";

/* ========================================
   COMPANY & FOUNDER PROFILE
======================================== */

export const profile = {
  name: "",
  role: "Founder",
  photo: "/images/founder.jpg",

  instagram: "https://www.instagram.com/aiautomationhub_03",
  linkedin: "https://www.linkedin.com/company/YOUR-COMPANY-SLUG/",
  youtube: "",
  members: [] as {
    name: string;
    role: string;
  }[],
};

/* ========================================
   LOCAL SOCIAL MEDIA ASSETS
======================================== */

const networks = [
  {
    label: "Instagram",
    url: profile.instagram,
    logo: "/images/brands/instagram-2016-5.svg",
  },
  {
    label: "YouTube",
    url: profile.youtube,
    logo: "/images/brands/youtube.svg",
  },
  {
    label: "LinkedIn",
    url: profile.linkedin,
    logo: "/images/brands/linkedin-icon.svg",
  },
] as const;

/* ========================================
   EXAMPLE BUSINESS WORKFLOW
======================================== */

export const steps = [
  [
    "Customer enquiry",
    "A customer asks if 40 units can arrive by Friday. The website sends the quantity and deadline to the sales team.",
  ],
  [
    "Stock check",
    "The system compares available stock with reserved units and confirmed deliveries.",
  ],
  [
    "Team approval",
    "A sales rep checks the proposed delivery date and price before sending the quote.",
  ],
];

/* ========================================
   REUSABLE SOCIAL MEDIA ICON
======================================== */

function SocialIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden="true"
      className="
        inline-flex h-9 w-9 shrink-0
        items-center justify-center
        overflow-hidden
        rounded-lg bg-white
        transition-transform duration-300
        motion-safe:group-hover:scale-105
      "
    >
      <img
        src={src}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        decoding="async"
        draggable={false}
        style={{
          display: "block",
          width: "24px",
          height: "24px",
          maxWidth: "24px",
          objectFit: "contain",
          objectPosition: "center",
        }}
      />
    </span>
  );
}

/* ========================================
   EXISTING ARTWORK FALLBACK
======================================== */

function Print() {
  return (
    <svg viewBox="0 0 400 500" aria-hidden="true">
      <defs>
        <linearGradient id="ahPaper" x2="1" y2="1">
          <stop stopColor="#e9e9e0" />
          <stop offset="1" stopColor="#b9bdb6" />
        </linearGradient>

        <linearGradient id="ahArch">
          <stop stopColor="#162720" />
          <stop offset="1" stopColor="#68736b" />
        </linearGradient>
      </defs>

      <rect width="400" height="500" fill="url(#ahPaper)" />

      <text x="24" y="37" fontSize="11" letterSpacing="2" fill="#192720">
        AI AUTOMATION HUB
      </text>

      <circle cx="290" cy="151" r="68" fill="#fffef4" />

      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (i * 40 - 108) +
            " " +
            (i * 17 + 95) +
            ") scale(" +
            (1 - i * 0.078) +
            ")"
          }
        >
          <path
            d="M0 520V200a200 200 0 0 1 400 0v320h-54V200a146 146 0 0 0-292 0v320Z"
            fill="url(#ahArch)"
          />

          <path
            d="M0 520V200a200 200 0 0 1 400 0v320h-32V200a168 168 0 0 0-336 0v320Z"
            fill="#f8f7ef"
          />
        </g>
      ))}

      <path d="M0 500L313 345H400V500" fill="#24362f" />

      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            (315 - i * i * 2.9) +
            " " +
            (344 + i * i * 1.45) +
            ")"
          }
          d={"M0 0H400v" + (1 + i * 1.2) + "H0Z"}
          fill="#fffdf2"
        />
      ))}
    </svg>
  );
}

/* ========================================
   MAIN ABOUT SECTION
======================================== */

export default function AboutSection({ full = false }: { full?: boolean }) {
  const [failed, setFailed] = useState(false);

  const Heading = full ? "h1" : "h2";

  const activeNetworks = networks.filter(({ url }) => /^https:\/\//.test(url));

  return (
    <section id="about" className="ahNote" aria-labelledby="ahTitle">
      <div className="ahGrid">
        {/* ========================================
            FOUNDER IMAGE
        ======================================== */}

        <div className="ahPrint">
          {!failed && profile.photo ? (
            <img
              src={profile.photo}
              alt={profile.name || "AI Automation Hub founder"}
              onError={() => setFailed(true)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Print />
          )}
        </div>

        {/* ========================================
            ABOUT CONTENT
        ======================================== */}

        <div className="ahWords">
          <small>
            {full
              ? "About AI Automation Hub"
              : profile.name
                ? "A note from the founder"
                : "A note from AI Automation Hub"}
          </small>

          <Heading id="ahTitle">
            The work behind
            <br />
            <em>every enquiry.</em>
          </Heading>

          <p>
            A customer asks, “Can you deliver by Friday?” It takes a few seconds
            to ask. Getting an answer can take three phone calls and a search
            through two spreadsheets.
          </p>

          <p>
            That gap is where we start. At <strong>AI Automation Hub</strong>,
            we build websites, AI agents and custom software that connect the
            people who take the order with the people who fulfil it.
          </p>

          {full && (
            <p>
              We follow a real request through your business, from the inbox to
              the warehouse. Then we decide together what software can handle
              and where someone on your team should make the call.
            </p>
          )}

          {/* ========================================
              FOUNDER SIGNATURE
          ======================================== */}

          <div className="ahSign">{profile.name || "AI Automation Hub"}</div>

          <div className="ahRole">
            {profile.name
              ? profile.role + " · AI Automation Hub"
              : "AI automation & software development"}
          </div>

          {/* ========================================
              SOCIAL MEDIA — LOCAL SVG LOGOS
          ======================================== */}

          {activeNetworks.length > 0 && (
            <div
              className="ahSocial"
              aria-label="Social media links"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "12px",
              }}
            >
              {activeNetworks.map(({ label, url, logo }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow AI Automation Hub on ${label}`}
                  className="group"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <SocialIcon src={logo} />

                  <span>{label}</span>

                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="
                        shrink-0
                        transition-transform
                        duration-300
                        motion-safe:group-hover:-translate-y-0.5
                        motion-safe:group-hover:translate-x-0.5
                      "
                  />
                </a>
              ))}
            </div>
          )}

          {/* ========================================
              ABOUT & CONTACT LINKS
          ======================================== */}

          <div className="ahLinks">
            <a href={full ? "#team" : "/about"}>
              {full ? "Explore our team" : "About us"}{" "}
              <ArrowUpRight size={17} />
            </a>

            <a href={full ? "/#contact" : "#contact"}>
              Talk to our team <ArrowUpRight size={17} />
            </a>
          </div>

          {/* ========================================
              BUSINESS WORKFLOW
          ======================================== */}

          {!full && (
            <details>
              <summary>Example workflow · From enquiry to quote</summary>

              {steps.map(([title, text]) => (
                <p key={title}>
                  <strong>{title}. </strong>
                  {text}
                </p>
              ))}
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
