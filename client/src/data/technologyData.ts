export interface TechnologyBrand {
  name: string;
  logo: string;
  url: string;
}

const brand = (
  name: string,
  filename: string,
  url: string,
): TechnologyBrand => ({
  name,
  logo: `/images/brands/${filename}`,
  url,
});

export const technologyBrands = {
  react: brand("React", "react.svg", "https://react.dev/"),

  typescript: brand(
    "TypeScript",
    "typescript.svg",
    "https://www.typescriptlang.org/",
  ),

  tailwind: brand(
    "Tailwind CSS",
    "tailwindcss.svg",
    "https://tailwindcss.com/",
  ),

  vite: brand("Vite", "vite.svg", "https://vite.dev/"),

  python: brand("Python", "python.svg", "https://www.python.org/"),

  nodejs: brand("Node.js", "nodejs.svg", "https://nodejs.org/"),

  fastapi: brand("FastAPI", "fastapi.svg", "https://fastapi.tiangolo.com/"),

  express: brand("Express.js", "expressjs.svg", "https://expressjs.com/"),

  openai: brand("OpenAI", "openai.svg", "https://openai.com/"),

  ollama: brand("Ollama", "ollama_light.svg", "https://ollama.com/"),
  langchain: brand("LangChain", "langchain.svg", "https://www.langchain.com/"),
  n8n: brand("n8n", "n8n.svg", "https://n8n.io/"),
  make: brand("Make", "make.svg", "https://www.make.com/"),
  zapier: brand("Zapier", "zapier.svg", "https://zapier.com/"),

  postgresql: brand(
    "PostgreSQL",
    "postgresql.svg",
    "https://www.postgresql.org/",
  ),

  redis: brand("Redis", "redis.svg", "https://redis.io/"),
  docker: brand("Docker", "docker.svg", "https://www.docker.com/"),
  vercel: brand("Vercel", "vercel.svg", "https://vercel.com/"),
  github: brand("GitHub", "github.svg", "https://github.com/"),
  whatsapp: brand(
    "WhatsApp",
    "whatsapp-icon.svg",
    "https://www.whatsapp.com/business/",
  ),

  shopify: brand("Shopify", "shopify.svg", "https://www.shopify.com/"),
  hubspot: brand("HubSpot", "hubspot-1.svg", "https://www.hubspot.com/"),

  analytics: brand(
    "Analytics",
    "google-analytics.svg",
    "https://analytics.google.com/",
  ),

  slack: brand("Slack", "slack-new-logo.svg", "https://slack.com/"),
  telegram: brand("Telegram", "telegram.svg", "https://telegram.org/"),
  notion: brand("Notion", "notion-2.svg", "https://www.notion.com/"),
  airtable: brand("Airtable", "airtable-2.svg", "https://airtable.com/"),
  googleSheets: brand(
    "Google Sheets",
    "google-sheets-logo-icon.svg",
    "https://workspace.google.com/products/sheets/",
  ),
} satisfies Record<string, TechnologyBrand>;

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
