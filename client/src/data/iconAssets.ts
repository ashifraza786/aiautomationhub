const ICON_PATH = "/images/icons";
const BRAND_PATH = "/images/brands";

// SERVICE IMAGE ASSETS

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
} as const;

// BUSINESS SOLUTION IMAGE ASSETS

export const solutionAssets = {
  reception: `${ICON_PATH}/ai-receptionist.svg`,
  payments: `${ICON_PATH}/payment-recovery.svg`,
  access: `${ICON_PATH}/smart-monitoring.svg`,
  energy: `${ICON_PATH}/energy-monitoring.svg`,
  inventory: `${ICON_PATH}/inventory-management.svg`,
  custom: `${ICON_PATH}/automation.svg`,
} as const;

// SOCIAL MEDIA & CONTACT ASSETS

export const contactAssets = {
  whatsapp: `${BRAND_PATH}/whatsapp-icon.svg`,
  instagram: `${BRAND_PATH}/instagram-2016-5.svg`,
  linkedin: `${BRAND_PATH}/linkedin-icon.svg`,
  facebook: `${BRAND_PATH}/facebook-4.svg`,
  email: `${BRAND_PATH}/gmail.svg`,
  phone: `${BRAND_PATH}/phone-call.svg`,
  location: `${BRAND_PATH}/location.svg`,
} as const;
