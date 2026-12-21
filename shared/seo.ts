type Entry = [
  title: string,
  description: string,
  kind?: "service" | "article" | "private",
];
export const pages: Record<string, Entry> = {
  "/": [
    "AI Automation & Custom Software Services",
    "AI Automation Hub builds AI agents, custom software and ERP systems to help teams follow up on missed calls, track payments and manage inventory.",
  ],
  "/solutions": [
    "Business Automation Solutions",
    "Find a solution for missed calls, overdue invoices, inventory losses or equipment issues. Compare five workflows and the services behind them.",
  ],
  "/solutions/ai-automation": [
    "AI Agents & Workflow Automation Services",
    "Build AI agents that capture enquiries, summarise documents and assign follow-ups. Decide which tasks run automatically and when your team steps in.",
    "service",
  ],
  "/solutions/custom-software": [
    "Custom Software Development Services",
    "Replace manual handoffs with custom business software. Connect approvals, internal dashboards and reporting around the way your team works.",
    "service",
  ],
  "/solutions/erp-business-systems": [
    "Custom ERP & CRM Development",
    "Connect sales, stock and billing with custom ERP and CRM software. Follow an order from the first enquiry to the final invoice.",
    "service",
  ],
  "/solutions/websites-digital-solutions": [
    "Website & Web App Development Services",
    "Build a business website, online store or customer portal with clear steps for visitors to request a quote, place an order or get support.",
    "service",
  ],
  "/solutions/business-growth": [
    "Digital Marketing & Lead Management",
    "Track enquiries from campaign to follow-up. Connect marketing forms, sales tasks and reporting so your team can see which leads need attention.",
    "service",
  ],
  "/services/ai-iot": [
    "AI & IoT Integration Services",
    "Connect equipment sensors to your maintenance workflow. See how an unusual reading can trigger an alert, a supervisor review and a service task.",
    "service",
  ],
  "/services/analytics": [
    "Business Intelligence & Data Analytics",
    "Compare invoices, payments and returns in a business intelligence dashboard. Help finance teams spot gaps and trace unmatched transactions.",
    "service",
  ],
  "/services/consulting": [
    "Technology Consulting for Businesses",
    "Identify manual bottlenecks, compare software options and plan a small pilot with clear success criteria before investing in a new system.",
    "service",
  ],
  "/solutions/reception": [
    "AI Receptionist for Missed Calls",
    "See how an AI receptionist could handle after-hours calls, check appointment availability and pass complex requests to your team.",
    "service",
  ],
  "/solutions/payments": [
    "Automated Invoice & Payment Reminders",
    "See how to automate overdue invoice reminders while checking partial payments and outstanding balances before contacting customers.",
    "service",
  ],
  "/solutions/access": [
    "After-Hours Access Monitoring",
    "Compare entry records with staff schedules to flag unexpected access. Follow an example from an after-hours alert to a manager’s review.",
    "service",
  ],
  "/solutions/energy": [
    "Energy & Equipment Monitoring",
    "See how a facility team could spot unusual energy use, identify equipment that needs attention and assign a maintenance check.",
    "service",
  ],
  "/solutions/inventory": [
    "Inventory & Expiry Date Tracking",
    "Track batches, expiry dates and incoming deliveries. See how stock alerts can help your team decide what to sell first and when to reorder.",
    "service",
  ],
  "/technology": [
    "Software Technology Stack & Integrations",
    "Review the tools behind our AI agents, websites and business software, and see how we choose integrations for existing systems.",
  ],
  "/process": [
    "Our Software Development Process",
    "See how we map a workflow, agree on scope, build a prototype and test the software with your team before launch.",
  ],
  "/about": [
    "About AI Automation Hub",
    "Meet the business technology team behind AI Automation Hub and learn how we turn everyday workflow problems into software projects.",
  ],
  "/work": [
    "Software Prototypes & Research Portfolio",
    "Explore ERP, online store and AI automation prototypes alongside academic research. Each project outlines its scope and how it could be tested.",
  ],
  "/work/erp-management-system": [
    "ERP Management System Prototype",
    "Follow a sample order through sales, inventory and billing. Review the ERP prototype’s design and a proposed test for stock accuracy.",
    "article",
  ],
  "/work/business-website-digital-store": [
    "Online Store & Website Design Concept",
    "Follow a proposed online shopping experience from product discovery to checkout and review the plan for testing it on mobile devices.",
    "article",
  ],
  "/work/ai-automation-case-study": [
    "AI Lead Management Prototype",
    "See how an AI assistant could summarise a new enquiry for human review. Explore a proposed test for missed sales handoffs.",
    "article",
  ],
  "/work/ai-based-early-detection-of-medication-non-adherence": [
    "AI for Medication Adherence Research",
    "Read an academic proposal on detecting changes in medication routines with AI, including its limitations and the need for independent evaluation.",
    "article",
  ],
  "/start-project": [
    "Free AI & Software Consultation",
    "Request a free consultation with AI Automation Hub. Share your current tools, the problem you want to solve and your project priorities.",
  ],
  "/privacy-policy": [
    "Privacy Policy",
    "Review how enquiries, contact information and website activity are handled.",
    "private",
  ],
  "/terms-and-conditions": [
    "Terms & Conditions",
    "Read the draft terms for website use, enquiries and project agreements.",
    "private",
  ],
  "/admin": ["Admin Login", "Private administration area.", "private"],
  "/leads": ["Lead Dashboard", "Private administration area.", "private"],
  "/404": ["Page Not Found", "This page could not be found.", "private"],
};
export const indexable = (path: string) =>
  Object.hasOwn(pages, path) && pages[path][2] !== "private";
export const publicPaths = Object.keys(pages).filter(indexable);
export function siteOrigin(value?: string) {
  const u = new URL(value || "https://aiautomationhub.vercel.app");
  if (
    u.protocol !== "https:" ||
    u.pathname !== "/" ||
    u.search ||
    u.hash ||
    u.username ||
    u.password
  )
    throw Error("VITE_SITE_URL must be a public HTTPS origin");
  return u.origin;
}
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function head(path: string, origin: string, preview = false) {
  const [label, description, kind] =
    pages[Object.hasOwn(pages, path) ? path : "/404"];
  const brand = "AI Automation Hub";
  const title = label.includes(brand) ? label : label + " | " + brand;
  const url = origin + path;
  const logo = origin + "/brand.webp";
  const tags = [
    "<title data-hub>" + escape(title) + "</title>",
    '<meta data-hub name="description" content="' + escape(description) + '">',
    '<meta data-hub name="robots" content="' +
      (preview || kind === "private"
        ? "noindex,nofollow"
        : "index,follow,max-image-preview:large") +
      '">',
  ];
  if (kind === "private") return tags.join("\n");
  tags.push('<link data-hub rel="canonical" href="' + escape(url) + '">');
  for (const [key, value] of Object.entries({
    "og:title": title,
    "og:description": description,
    "og:url": url,
    "og:type": kind === "article" ? "article" : "website",
    "og:image": logo,
    "og:image:alt": brand,
    "og:site_name": brand,
    "twitter:card": "summary",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": logo,
  })) {
    tags.push(
      "<meta data-hub " +
        (key.startsWith("og:") ? "property" : "name") +
        '="' +
        key +
        '" content="' +
        escape(value) +
        '">',
    );
  }
  const org = { "@id": origin + "/#organization" };
  const graph: object[] = [
    {
      ...org,
      "@type": "Organization",
      name: brand,
      url: origin + "/",
      logo,
      email: "helloaiautomationhub@gmail.com",
      telephone: "+919262838454",
    },
    {
      "@type": "WebSite",
      "@id": origin + "/#website",
      name: brand,
      url: origin + "/",
      publisher: org,
    },
    {
      "@type":
        kind === "article"
          ? "CreativeWork"
          : path === "/about"
            ? "AboutPage"
            : "WebPage",
      name: label,
      url,
      description,
      isPartOf: { "@id": origin + "/#website" },
      publisher: org,
    },
  ];
  if (kind === "service")
    graph.push({
      "@type": "Service",
      name: label,
      description,
      url,
      provider: org,
    });
  if (path !== "/") {
    const parent = path.startsWith("/work/")
      ? "/work"
      : kind === "service"
        ? "/solutions"
        : null;
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: ["/", ...(parent ? [parent] : []), path].map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p === "/" ? "Home" : pages[p][0],
        item: origin + p,
      })),
    });
  }
  tags.push(
    '<script data-hub type="application/ld+json">' +
      JSON.stringify({
        "@context": "https://schema.org",
        "@graph": graph,
      }).replaceAll("<", "\\u003c") +
      "</script>",
  );
  return tags.join("\n");
}
