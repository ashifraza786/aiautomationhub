export type ProjectCategory =
  | "Client Project"
  | "Product Prototype"
  | "Research & Innovation"
  | "In-house Development";

export type ProjectStatus =
  | "Completed"
  | "In Progress"
  | "Prototype"
  | "Research"
  | "Experimental";

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectVideo {
  src: string;
  poster?: string;
  title: string;
  captionsSrc?: string;
  transcript?: string;
}

export interface ProjectData {
  slug: string;
  number: string;
  title: string;
  shortTitle?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  description: string;
  problem: string;
  system: string;
  technology: string;
  outcome: string;
  featured: boolean;
  tags: string[];
  href?: string;
  image?: string;
  industry?: string;
  clientName?: string;
  liveUrl?: string;
  techStack?: string[];
  screenshots?: ProjectScreenshot[];
  video?: ProjectVideo;
  completionYear?: string;
  outcomeVerified?: boolean;
}

export const projectData: ProjectData[] = [
  {
    slug: "intelligent-skincare-ecommerce",
    number: "06",

    title: "Intelligent Skincare E-commerce Platform",
    shortTitle: "Skincare E-commerce",

    category: "Client Project",
    status: "Completed",

    industry: "Beauty, Skincare & E-commerce",

    description:
      "A premium skincare e-commerce platform combining modern digital shopping experiences, organized product discovery and AI-powered beauty assistance.",

    problem:
      "Skincare customers often face challenges when discovering suitable products, understanding product information and navigating skincare routines.",

    system:
      "A customer-focused e-commerce experience featuring organized product presentation, skincare discovery, routine-focused features and AI-powered beauty assistance.",

    technology:
      "Modern web development, responsive interface design, e-commerce architecture and AI integration.",

    techStack: [
      "Web Development",
      "E-commerce",
      "AI Integration",
      "Responsive Design",
      "UI/UX Engineering",
    ],

    outcome:
      "A digital shopping experience designed to simplify skincare product discovery, strengthen brand presentation and improve customer engagement.",
    outcomeVerified: false,
    featured: true,
    tags: [
      "E-commerce",
      "Artificial Intelligence",
      "Skincare",
      "Web Development",
      "Digital Experience",
      "AI Shopping Assistant",
    ],

    href: "/work/intelligent-skincare-ecommerce",
    image: "/projects/skincare-ecommerce/homepage.webp",

    screenshots: [
      {
        src: "/projects/skincare-ecommerce/homepage.webp",
        alt: "Skincare e-commerce homepage",
        caption: "Premium Digital Storefront",
      },
      {
        src: "/projects/skincare-ecommerce/products.webp",
        alt: "Skincare product collection",
        caption: "Organized Product Discovery",
      },
      {
        src: "/projects/skincare-ecommerce/details.webp",
        alt: "Skincare product information",
        caption: "Product Details Experience",
      },
      {
        src: "/projects/skincare-ecommerce/ai-assistant.webp",
        alt: "AI-powered beauty assistant",
        caption: "Intelligent Beauty Assistance",
      },
      {
        src: "/projects/skincare-ecommerce/makeup-category.webp",
        alt: "Skincare routine interface",
        caption: "Skincare Routine Experience",
      },
    ],

    video: {
      src: "/projects/skincare-ecommerce/demo.mp4",
      poster: "/projects/skincare-ecommerce/homepage.webp",
      title: "Intelligent Skincare E-commerce — Platform Demonstration",
    },
  },

  {
    slug: "automotive-retail-platform",
    number: "05",

    title: "Automotive Retail & Digital Business Platform",
    shortTitle: "Aahil Tyre Works",
    category: "Client Project",
    status: "Completed",
    industry: "Automobile & Tyre Retail",
    clientName: "Aahil Tyre Works",
    description:
      "A professional business website designed for an automobile tyre retailer, showcasing tyre products, automotive services, brand collections and customer enquiry options.",

    problem:
      "Customers need an accessible way to discover available tyre brands, understand automotive services and contact the business without relying entirely on offline enquiries.",

    system:
      "A responsive digital business platform featuring tyre product collections, automotive service information, brand showcases, customer contact options and location-focused website content.",

    technology:
      "React, TypeScript, Vite, Tailwind CSS and responsive web development.",

    techStack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Responsive Web Design",
      "Local SEO",
    ],

    outcome:
      "A digital platform designed to improve business visibility, product discovery and access to customer enquiry channels. Measured traffic, conversion and revenue improvements have not yet been verified.",

    outcomeVerified: false,

    featured: true,

    tags: [
      "Web Development",
      "Automobile",
      "Business Website",
      "Local SEO",
      "Responsive Design",
    ],

    href: "/work/automotive-retail-platform",
    liveUrl: "https://aahiltyreworks.com/",
    image: "/projects/aahil-tyre-works/cover.webp",
    screenshots: [
      {
        src: "/projects/aahil-tyre-works/homepage.webp",
        alt: "Aahil Tyre Works website homepage",
        caption: "Professional Business Homepage",
      },
      {
        src: "/projects/aahil-tyre-works/products.webp",
        alt: "Aahil Tyre Works tyre product collection",
        caption: "Tyre Products & Collection",
      },
      {
        src: "/projects/aahil-tyre-works/service.webp",
        alt: "Aahil Tyre Works automotive services",
        caption: "Automotive Services Showcase",
      },
      {
        src: "/projects/aahil-tyre-works/brand-products.webp",
        alt: "Aahil Tyre Works tyre brand collection",
        caption: "Multi-Brand Tyre Showcase",
      },
      {
        src: "/projects/aahil-tyre-works/cover.webp",
        alt: "Aahil Tyre Works website overview",
        caption: "Digital Business Experience",
      },
    ],
    video: {
      src: "/projects/aahil-tyre-works/demo.mp4",
      poster: "/projects/aahil-tyre-works/cover.webp",
      title: "Automotive Retail Platform — Website Demonstration",
    },
  },

  {
    slug: "ai-based-early-detection-of-medication-non-adherence",
    number: "01",
    title: "MedAdhere — AI Healthcare Platform",
    shortTitle: "MedAdhere",
    category: "Research & Innovation",
    status: "Research",
    industry: "Healthcare",
    description:
      "An AI-powered healthcare research initiative exploring early detection of medication non-adherence risks through intelligent data analysis and predictive modelling.",
    problem:
      "Medication non-adherence can be difficult to identify early, creating challenges for proactive patient monitoring and informed healthcare decisions.",
    system:
      "A research-oriented healthcare platform exploring predictive risk analysis, patient data intelligence, healthcare visualization and AI-assisted decision support.",
    technology:
      "Artificial intelligence, machine learning, predictive analytics and healthcare software engineering.",
    outcome:
      "A research and innovation initiative exploring intelligent approaches to medication adherence monitoring. Clinical effectiveness and measured healthcare outcomes have not yet been verified.",
    outcomeVerified: false,
    featured: true,
    tags: [
      "Artificial Intelligence",
      "Healthcare",
      "Machine Learning",
      "Predictive Analytics",
      "Research & Innovation",
    ],

    href: "/work/ai-based-early-detection-of-medication-non-adherence",

    image: "/projects/medhere/risk-prediction.webp",

    screenshots: [
      {
        src: "/projects/medhere/risk-prediction.webp",
        alt: "MedAdhere AI risk detection interface",
        caption: "AI-Powered Medication Risk Detection",
      },
      {
        src: "/projects/medhere/patient-managementlogin.webp",
        alt: "MedAdhere login page",
        caption: "User Login & Authentication",
      },
      {
        src: "/projects/medhere/csv-analysis.webp",
        alt: "MedAdhere CSV healthcare data analysis",
        caption: "CSV-Based Healthcare Data Analysis",
      },
      {
        src: "/projects/medhere/workflow.webp",
        alt: "MedAdhere system workflow",
        caption: "System Architecture & Workflow",
      },
    ],

    video: {
      src: "/projects/medhere/demo.mp4",
      poster: "/projects/medhere/risk-prediction.webp",
      title: "MedAdhere — AI Healthcare Platform Demonstration",
    },
  },

  {
    slug: "erp-management-system",
    number: "02",
    title: "ERP Management System",
    shortTitle: "ERP Business Systems",
    category: "Product Prototype",
    status: "Prototype",
    description:
      "An ERP workflow showcase connecting sales, inventory, billing, HR, and reporting concepts.",
    problem:
      "Business functions can become difficult to coordinate when workflows are disconnected.",
    system:
      "A conceptual ERP showcase representing connected workflows across core business functions.",
    technology:
      "React, TypeScript, Framer Motion, and Lucide icons for the visual showcase.",
    outcome:
      "Interactive ERP workflow concept. Production deployment and measured business outcomes have not been verified.",
    featured: true,
    tags: ["ERP", "Business Systems", "Workflow"],
    href: "/work/erp-management-system",
    image: "/images/erp-system.png",
  },
  {
    slug: "business-website-digital-store",
    number: "03",
    title: "Business Website & Digital Store",
    shortTitle: "Business Website",
    category: "Product Prototype",
    status: "Prototype",
    description:
      "A digital experience concept focused on business presentation, website usability, and customer journeys.",
    problem:
      "Businesses need a clear digital presence that helps visitors understand their offerings and navigate relevant information.",
    system:
      "A website and digital-store showcase exploring the structure of a business-focused digital experience.",
    technology:
      "Implementation technologies and production details should be confirmed against the actual project.",
    outcome:
      "Digital experience concept. Verified business results and production deployment have not been provided.",
    featured: true,
    tags: ["Website", "Digital Experience", "Web Development"],
    href: "/work/business-website-digital-store",
    image: "/images/bussiness-system.png",
  },
  {
    slug: "ai-automation-case-study",
    number: "04",
    title: "AI Automation Workflow",
    shortTitle: "AI Automation",
    category: "Product Prototype",
    status: "Prototype",
    description:
      "An illustrative automation concept showing how information capture, AI-assisted tasks, and connected tools can work together.",
    problem:
      "Repeated manual tasks and disconnected tools can make business workflows harder to manage.",
    system:
      "A conceptual workflow illustrating information capture, AI-assisted understanding, rule-based decisions, and subsequent actions.",
    technology:
      "Conceptual showcase. Specific integrations and production implementation details have not been verified.",
    outcome:
      "Illustrative workflow concept. Measured time savings, business impact, and production deployment have not been verified.",
    featured: true,
    tags: ["AI", "Automation", "Integrations", "Workflow"],
    href: "/work/ai-automation-case-study",
    image: "/images/ai-automation.png",
    screenshots: [
      {
        src: "/projects/medadhere/dashboard.webp",
        alt: "MedAdhere Dashboard",
        caption: "Healthcare Intelligence Dashboard",
      },
      {
        src: "/projects/medadhere/patient-management.webp",
        alt: "Patient Management",
        caption: "Patient Management System",
      },
      {
        src: "/projects/medadhere/risk-prediction.webp",
        alt: "AI Risk Prediction",
        caption: "Medication Adherence Risk Prediction",
      },
    ],

    video: {
      src: "/projects/medadhere/demo.mp4",
      poster: "/projects/medadhere/video-poster.webp",
      title: "MedAdhere Platform Demonstration",
    },
  },
];

/*
 * Keep homepage selection separate from the complete
 * Work page collection.
 */

/*
 * Centralized portfolio categories.
 */

export const projectCategories = [
  "All Work",
  "Client Project",
  "Product Prototype",
  "Research & Innovation",
  "In-house Development",
] as const;

export type ProjectFilter = (typeof projectCategories)[number];

/*
 * Category-based project collections.
 */

export const clientProjects = projectData.filter(
  (project) => project.category === "Client Project",
);

export const researchProjects = projectData.filter(
  (project) => project.category === "Research & Innovation",
);

export const prototypeProjects = projectData.filter(
  (project) => project.category === "Product Prototype",
);

export const internalProjects = projectData.filter(
  (project) => project.category === "In-house Development",
);

/*
 * Featured projects.
 */

export const featuredProjects = projectData.filter(
  (project) => project.featured,
);

/*
 * Explicit homepage project selection.
 */

export const homepageProjectSlugs = [
  "automotive-retail-platform",
  "intelligent-skincare-ecommerce",
  "ai-based-early-detection-of-medication-non-adherence",
] as const;

export const homepageProjects = homepageProjectSlugs
  .map((slug) =>
    projectData.find((project) => project.slug === slug && project.featured),
  )
  .filter((project): project is ProjectData => project !== undefined);

/*
 * Reusable project lookup.
 */

export function getProjectBySlug(slug: string): ProjectData | undefined {
  return projectData.find((project) => project.slug === slug);
}

/*
 * Dynamic portfolio statistics.
 */

export const portfolioStats = {
  total: projectData.length,
  clientProjects: clientProjects.length,
  completedClientProjects: clientProjects.filter(
    (project) => project.status === "Completed",
  ).length,
  researchProjects: researchProjects.length,
  prototypes: prototypeProjects.length,
  internalProjects: internalProjects.length,
};
