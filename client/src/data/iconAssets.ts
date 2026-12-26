/**
 * AI Automation Hub
 * Centralized SVG Asset Registry
 */

const ICON_PATH = "/images/icons";
const BRAND_PATH = "/images/brands";
const APP_PATH = "/images/apps";

// ==========================================
// 01. BUSINESS SERVICES
// ==========================================

export const serviceAssets = {
  ai: `${ICON_PATH}/artificial-intelligence.svg`,
  websites: `${ICON_PATH}/digital-experience.svg`,
  software: `${ICON_PATH}/business-software.svg`,
  erp: `${ICON_PATH}/business-system.svg`,
  crm: `${ICON_PATH}/crm.svg`,
  iot: `${ICON_PATH}/iot.svg`,
  analytics: `${ICON_PATH}/analytics.svg`,
  consulting: `${ICON_PATH}/consulting.svg`,
  growth: `${ICON_PATH}/dashboard.svg`,
  automation: `${ICON_PATH}/automation.svg`,
  workflow: `${ICON_PATH}/workflow.svg`,
  database: `${ICON_PATH}/database.svg`,
  billing: `${ICON_PATH}/billing.svg`,
  inventory: `${ICON_PATH}/inventory.svg`,
} as const;

// ==========================================
// 02. BUSINESS SOLUTIONS
// ==========================================

export const solutionAssets = {
  reception: `${ICON_PATH}/ai-receptionist.svg`,
  payments: `${ICON_PATH}/payment-recovery.svg`,
  access: `${ICON_PATH}/smart-monitoring.svg`,
  energy: `${ICON_PATH}/energy-monitoring.svg`,
  inventory: `${ICON_PATH}/inventory-management.svg`,
  custom: `${ICON_PATH}/automation.svg`,
} as const;

// ==========================================
// 03. TECHNOLOGY & PLATFORM BRANDS
// ==========================================

export const brandAssets = {
  react: `${BRAND_PATH}/react.svg`,
  typescript: `${BRAND_PATH}/typescript.svg`,
  tailwind: `${BRAND_PATH}/tailwindcss.svg`,
  vite: `${BRAND_PATH}/vite.svg`,
  nodejs: `${BRAND_PATH}/nodejs.svg`,
  express: `${BRAND_PATH}/expressjs.svg`,
  python: `${BRAND_PATH}/python.svg`,
  fastapi: `${BRAND_PATH}/fastapi.svg`,
  postgresql: `${BRAND_PATH}/postgresql.svg`,
  redis: `${BRAND_PATH}/redis.svg`,
  docker: `${BRAND_PATH}/docker.svg`,
  github: `${BRAND_PATH}/github.svg`,
  vercel: `${BRAND_PATH}/vercel.svg`,
  openai: `${BRAND_PATH}/openai.svg`,
  langchain: `${BRAND_PATH}/langchain.svg`,
  ollama: `${BRAND_PATH}/ollama_light.svg`,
  n8n: `${BRAND_PATH}/n8n.svg`,
  make: `${BRAND_PATH}/make.svg`,
  zapier: `${BRAND_PATH}/zapier.svg`,
  shopify: `${BRAND_PATH}/shopify.svg`,
  hubspot: `${BRAND_PATH}/hubspot-1.svg`,
  notion: `${BRAND_PATH}/notion-2.svg`,
  airtable: `${BRAND_PATH}/airtable-2.svg`,
  slack: `${BRAND_PATH}/slack-new-logo.svg`,
  googleAnalytics: `${BRAND_PATH}/google-analytics.svg`,
  googleSheets: `${BRAND_PATH}/google-sheets-logo-icon.svg`,
} as const;

// ==========================================
// 04. CONTACT & SOCIAL MEDIA
// ==========================================

export const contactAssets = {
  whatsapp: `${BRAND_PATH}/whatsapp-icon.svg`,
  instagram: `${BRAND_PATH}/instagram-2016-5.svg`,
  linkedin: `${BRAND_PATH}/linkedin-icon.svg`,
  facebook: `${BRAND_PATH}/facebook-4.svg`,
  email: `${BRAND_PATH}/gmail.svg`,
  phone: `${BRAND_PATH}/phone-call.svg`,
  location: `${BRAND_PATH}/location.svg`,
} as const;

// ==========================================
// 05. APPLICATION & WORKFLOW ARTWORK
// ==========================================

export const appAssets = {
  aiAssistant: `${APP_PATH}/aiassistant.svg`,
  analytics: `${APP_PATH}/analytics.svg`,
  automation: `${APP_PATH}/automation.svg`,
  crmErp: `${APP_PATH}/crm-erp.svg`,
  dataEntry: `${APP_PATH}/dataentry.svg`,
  deployment: `${APP_PATH}/deploy.svg`,
  excel: `${APP_PATH}/excel.svg`,
  instagram: `${APP_PATH}/instagram.svg`,
  linkedin: `${APP_PATH}/linkedin.svg`,
  reports: `${APP_PATH}/reports.svg`,
  website: `${APP_PATH}/website.svg`,
  whatsapp: `${APP_PATH}/whatsapp.svg`,
  workflow: `${APP_PATH}/workflow.svg`,
} as const;

export const processAssets = {
  discover: serviceAssets.consulting,
  design: serviceAssets.erp,
  deploy: appAssets.deployment,
  optimize: serviceAssets.analytics,

  requirements: appAssets.reports,
  challenges: serviceAssets.workflow,
  opportunities: serviceAssets.ai,

  database: serviceAssets.database,
  workflow: serviceAssets.workflow,
  architecture: serviceAssets.erp,

  development: serviceAssets.software,
  integration: serviceAssets.iot,
  quality: solutionAssets.access,

  performance: serviceAssets.growth,
  improvements: serviceAssets.consulting,
  roadmap: appAssets.workflow,
} as const;

export type ProcessAssetKey = keyof typeof processAssets;

// ==========================================
// 06. CENTRAL ASSET REGISTRY
// ==========================================

export const iconAssets = {
  services: serviceAssets,
  solutions: solutionAssets,
  brands: brandAssets,
  contact: contactAssets,
  apps: appAssets,
  industries: industryAssets,
  process: processAssets,
} as const;

// ==========================================
// 07. TYPE-SAFE ASSET KEYS
// ==========================================

export type ServiceAssetKey = keyof typeof serviceAssets;
export type SolutionAssetKey = keyof typeof solutionAssets;
export type BrandAssetKey = keyof typeof brandAssets;
export type ContactAssetKey = keyof typeof contactAssets;
export type AppAssetKey = keyof typeof appAssets;

const INDUSTRY_PATH = "/images/industries";

export const industryAssets = {
  retail: `${INDUSTRY_PATH}/retail.svg`,
  healthcare: `${INDUSTRY_PATH}/healthcare.svg`,
  manufacturing: `${INDUSTRY_PATH}/manufacturing.svg`,
  "real-estate": `${INDUSTRY_PATH}/real-estate.svg`,
  hospitality: `${INDUSTRY_PATH}/hospitality.svg`,
  logistics: `${INDUSTRY_PATH}/logistics.svg`,
  professional: `${INDUSTRY_PATH}/professional-services.svg`,
} as const;

export type IndustryAssetKey = keyof typeof industryAssets;
