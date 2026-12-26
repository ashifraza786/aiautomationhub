import {
  Bot,
  PanelsTopLeft,
  Blocks,
  Database,
  Radio,
  ChartColumn,
  Compass,
  PhoneCall,
  Receipt,
  Camera,
  Zap,
  Boxes,
  Workflow,
  ShoppingBag,
  HeartPulse,
  Factory,
  Building,
  Hotel,
  Truck,
  BriefcaseBusiness,
  FolderOpen,
  BookOpen,
  Globe,
  Users,
  Route,
  Cpu,
  MessageCircleQuestion,
  type LucideIcon,
} from "lucide-react";
import {
  serviceAssets,
  solutionAssets,
  appAssets,
  industryAssets,
} from "@/data/iconAssets";
type Item = [
  icon: LucideIcon,
  label: string,
  description: string,
  url?: string,
  image?: string,
];
type Group = {
  title: string;
  intro: string;
  items: Item[];
  action?: [string, string];
};

// ==========================================
// CORE SERVICE ROUTES
// ==========================================

const ai = "/solutions/ai-automation";
const erp = "/solutions/erp-business-systems";
const software = "/solutions/custom-software";
const web = "/solutions/websites-digital-solutions";

// ==========================================
// CONSOLIDATED BUSINESS SOLUTION ROUTES
// ==========================================

const solutions = "/solutions";

const solutionLinks = {
  reception: `${solutions}#solution-reception`,
  payments: `${solutions}#solution-payments`,
  access: `${solutions}#solution-access`,
  energy: `${solutions}#solution-energy`,
  inventory: `${solutions}#solution-inventory`,
};

// ==========================================
// INDUSTRIES
// ==========================================

export const industries = [
  {
    id: "retail",
    icon: ShoppingBag,
    name: "Retail & e-commerce",
    summary: "Online stores and order capture",
    url: web,
    service: "Web development",
  },
  {
    id: "healthcare",
    icon: HeartPulse,
    name: "Healthcare",
    summary: "Appointment enquiries and reminders",
    url: ai,
    service: "AI automation",
  },
  {
    id: "manufacturing",
    icon: Factory,
    name: "Manufacturing",
    summary: "Production schedules and inventory",
    url: erp,
    service: "ERP systems",
  },
  {
    id: "real-estate",
    icon: Building,
    name: "Real estate",
    summary: "Lead routing and site visits",
    url: ai,
    service: "AI automation",
  },
  {
    id: "hospitality",
    icon: Hotel,
    name: "Hospitality",
    summary: "Guest enquiries and bookings",
    url: ai,
    service: "AI automation",
  },
  {
    id: "logistics",
    icon: Truck,
    name: "Logistics",
    summary: "Dispatch and shipment dashboards",
    url: software,
    service: "Custom software",
  },
  {
    id: "professional",
    icon: BriefcaseBusiness,
    name: "Professional services",
    summary: "Client onboarding and reporting",
    url: software,
    service: "Custom software",
  },
] as const;

// ==========================================
// FUTURE PRODUCT ROADMAP
// Preserved for homepage and future launch.
// Not included in public navigation.
// ==========================================

export const productIdeas = [
  {
    id: "revenue",
    icon: PhoneCall,
    title: "Revenue recovery",
    summary: "Missed calls and appointment follow-ups",
    audience: "Reception teams",
    example:
      "A missed call could open a callback task. The receptionist could offer a time, record the reply and close the task when the customer books.",
    features: ["Callback queue", "Calendar sync", "Booking history"],
  },
  {
    id: "payments",
    icon: Receipt,
    title: "Payment recovery",
    summary: "Invoice reminders and reconciliation",
    audience: "Accounts teams",
    example:
      "Before a reminder goes out, the system would check the latest balance. Staff could pause disputed invoices and review partial payments.",
    features: ["Balance checks", "Reminder rules", "Dispute review"],
  },
  {
    id: "inventory",
    icon: Boxes,
    title: "Inventory protection",
    summary: "Batch tracking and expiry alerts",
    audience: "Retail and warehouse teams",
    example:
      "A buyer could see which batches expire soon and check incoming deliveries before approving a reorder.",
    features: ["Batch records", "Expiry alerts", "Reorder review"],
  },
  {
    id: "monitoring",
    icon: Camera,
    title: "Business monitoring",
    summary: "Compatible cameras and sensors",
    audience: "Site managers",
    example:
      "A door opening after hours could trigger a check against approved shifts. A manager could review the event before escalating it.",
    features: ["Access events", "Shift checks", "Review log"],
  },
  {
    id: "energy",
    icon: Zap,
    title: "Energy monitoring",
    summary: "Meter data and equipment alerts",
    audience: "Maintenance teams",
    example:
      "If a machine keeps drawing power after shutdown, the system could flag the reading and send a technician the equipment ID and usage history.",
    features: ["Meter readings", "Idle limits", "Service tickets"],
  },
] as const;

// ==========================================
// PUBLIC NAVIGATION
// ==========================================

export const groups: Group[] = [
  // 01 — SERVICES

  {
    title: "Services",
    intro: "Choose what you need built, or tell us where work slows down.",
    action: ["Explore capabilities", "/solutions"],
    items: [
      [
        Bot,
        "AI automation & agents",
        "Voice, chat and workflow automation",
        ai,
        serviceAssets.ai,
      ],
      [
        PanelsTopLeft,
        "Web & app development",
        "Websites, stores and customer portals",
        web,
        serviceAssets.websites,
      ],
      [
        Blocks,
        "Custom software",
        "Internal tools and tailored applications",
        software,
        serviceAssets.software,
      ],
      [
        Database,
        "ERP & CRM development",
        "Sales, inventory and operations",
        erp,
        serviceAssets.erp,
      ],
      [
        Radio,
        "AI & IoT integration",
        "Sensors and connected equipment",
        "/services/ai-iot",
        serviceAssets.iot,
      ],
      [
        ChartColumn,
        "Data analytics & BI",
        "Reporting and business dashboards",
        "/services/analytics",
        serviceAssets.analytics,
      ],
      [
        Compass,
        "Technology consulting",
        "Review your current process",
        "/services/consulting",
        serviceAssets.consulting,
      ],
    ],
  },

  // 02 — BUSINESS SOLUTIONS

  {
    title: "Solutions",
    intro:
      "Explore practical solutions to everyday business challenges, from missed enquiries to operational inefficiencies.",
    action: ["Explore all solutions", solutions],
    items: [
      [
        PhoneCall,
        "AI revenue recovery & receptionist",
        "Follow up on missed calls and offer appointment slots.",
        solutionLinks.reception,
        solutionAssets.reception,
      ],
      [
        Receipt,
        "Smart payment recovery",
        "Check balances before sending invoice reminders.",
        solutionLinks.payments,
        solutionAssets.payments,
      ],
      [
        Camera,
        "Smart business monitoring",
        "Alert authorised staff to after-hours access.",
        solutionLinks.access,
        solutionAssets.access,
      ],
      [
        Zap,
        "Energy & equipment monitoring",
        "Flag unusual power use for maintenance.",
        solutionLinks.energy,
        solutionAssets.energy,
      ],
      [
        Boxes,
        "Inventory & profit protection",
        "Spot expiring stock and review reorder quantities.",
        solutionLinks.inventory,
        solutionAssets.inventory,
      ],
      [
        Workflow,
        "Custom business automation",
        "Tell us about a different workflow.",
        "/start-project",
        solutionAssets.custom,
      ],
    ],
  },

  // 03 — INDUSTRIES
  {
    title: "Industries",
    intro:
      "Explore example workflows by industry. Choose an industry to see a practical example.",
    action: ["Discuss your industry", "/start-project"],
    items: industries.map(
      ({ icon, name, summary, id }): Item => [
        icon,
        name,
        summary,
        "/#industry-" + id,
        industryAssets[id],
      ],
    ),
  },

  // 04 — OUR WORK
  {
    title: "Our Work",
    intro:
      "Explore client projects, product prototypes and research initiatives.",
    action: ["Explore all projects", "/work"],
    items: [
      [
        FolderOpen,
        "Project portfolio",
        "Explore our software projects and innovations",
        "/work",
        appAssets.reports,
      ],
      [
        Database,
        "Business systems",
        "ERP and connected business applications",
        "/work/erp-management-system",
        serviceAssets.erp,
      ],
      [
        Bot,
        "AI & research",
        "Intelligent automation and research initiatives",
        "/work/ai-based-early-detection-of-medication-non-adherence",
        serviceAssets.ai,
      ],
      [
        Globe,
        "Digital experiences",
        "Websites and digital business platforms",
        "/work/business-website-digital-store",
        appAssets.website,
      ],
    ],
  },

  // 05 — COMPANY
  {
    title: "Company",
    intro: "Meet AI Automation Hub and discover how we approach a project.",

    items: [
      [
        Users,
        "About us",
        "Our company and approach",
        "/about",
        serviceAssets.consulting,
      ],
      [
        Compass,
        "Vision & mission",
        "Where we are heading",
        "/#future-vision",
        serviceAssets.growth,
      ],
      [
        Route,
        "Our process",
        "From discovery to delivery",
        "/process",
        serviceAssets.workflow,
      ],
    ],
  },

  // 06 — RESOURCES
  {
    title: "Resources",
    intro: "Useful starting points for planning your next project.",

    items: [
      [
        Cpu,
        "Technology",
        "Tools and capabilities",
        "/technology",
        serviceAssets.iot,
      ],
      [
        BookOpen,
        "Workflow examples",
        "Explore our business solution areas",
        solutions,
        appAssets.workflow,
      ],
      [
        MessageCircleQuestion,
        "What should I prepare?",
        "Bring a description of the problem, the tools you use and your ideal outcome.",
        undefined,
        appAssets.reports,
      ],
      [
        MessageCircleQuestion,
        "Can I request a consultation?",
        "Yes. Share your needs in the project form and the team can follow up.",
        "/start-project",
        serviceAssets.consulting,
      ],
    ],
  },
];
