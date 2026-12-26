import { brandAssets, contactAssets } from "@/data/iconAssets";

/* ========================================
   TECHNOLOGY BRAND INTERFACE
======================================== */

export interface TechnologyBrand {
  name: string;
  logo: string;
  url: string;
}

/* ========================================
   REUSABLE BRAND FACTORY
======================================== */

const brand = (name: string, logo: string, url: string): TechnologyBrand => ({
  name,
  logo,
  url,
});

/* ========================================
   CENTRALIZED TECHNOLOGY REGISTRY
======================================== */

export const technologyBrands = {
  react: brand("React", brandAssets.react, "https://react.dev/"),

  typescript: brand(
    "TypeScript",
    brandAssets.typescript,
    "https://www.typescriptlang.org/",
  ),

  tailwind: brand(
    "Tailwind CSS",
    brandAssets.tailwind,
    "https://tailwindcss.com/",
  ),

  vite: brand("Vite", brandAssets.vite, "https://vite.dev/"),

  python: brand("Python", brandAssets.python, "https://www.python.org/"),

  nodejs: brand("Node.js", brandAssets.nodejs, "https://nodejs.org/"),

  fastapi: brand(
    "FastAPI",
    brandAssets.fastapi,
    "https://fastapi.tiangolo.com/",
  ),

  express: brand("Express.js", brandAssets.express, "https://expressjs.com/"),

  openai: brand("OpenAI", brandAssets.openai, "https://openai.com/"),

  ollama: brand("Ollama", brandAssets.ollama, "https://ollama.com/"),

  langchain: brand(
    "LangChain",
    brandAssets.langchain,
    "https://www.langchain.com/",
  ),

  n8n: brand("n8n", brandAssets.n8n, "https://n8n.io/"),

  make: brand("Make", brandAssets.make, "https://www.make.com/"),

  zapier: brand("Zapier", brandAssets.zapier, "https://zapier.com/"),

  postgresql: brand(
    "PostgreSQL",
    brandAssets.postgresql,
    "https://www.postgresql.org/",
  ),

  redis: brand("Redis", brandAssets.redis, "https://redis.io/"),

  docker: brand("Docker", brandAssets.docker, "https://www.docker.com/"),

  vercel: brand("Vercel", brandAssets.vercel, "https://vercel.com/"),

  github: brand("GitHub", brandAssets.github, "https://github.com/"),

  whatsapp: brand(
    "WhatsApp",
    contactAssets.whatsapp,
    "https://www.whatsapp.com/business/",
  ),

  shopify: brand("Shopify", brandAssets.shopify, "https://www.shopify.com/"),

  hubspot: brand("HubSpot", brandAssets.hubspot, "https://www.hubspot.com/"),

  analytics: brand(
    "Analytics",
    brandAssets.googleAnalytics,
    "https://analytics.google.com/",
  ),

  slack: brand("Slack", brandAssets.slack, "https://slack.com/"),

  telegram: brand("Telegram", brandAssets.telegram, "https://telegram.org/"),

  notion: brand("Notion", brandAssets.notion, "https://www.notion.com/"),

  airtable: brand("Airtable", brandAssets.airtable, "https://airtable.com/"),

  googleSheets: brand(
    "Google Sheets",
    brandAssets.googleSheets,
    "https://workspace.google.com/products/sheets/",
  ),
} satisfies Record<string, TechnologyBrand>;

/* ========================================
   HOMEPAGE TECHNOLOGY MARQUEE
======================================== */

export const marqueeTools = [
  technologyBrands.make,
  technologyBrands.zapier,
  technologyBrands.shopify,
  technologyBrands.analytics,
  technologyBrands.whatsapp,
  technologyBrands.slack,
  technologyBrands.telegram,
  technologyBrands.hubspot,
  technologyBrands.notion,
  technologyBrands.airtable,
  technologyBrands.googleSheets,
];
