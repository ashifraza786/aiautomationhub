export const roles = [
  "Admin",
  "Sales Manager",
  "Project Manager",
  "Accountant",
  "Employee",
] as const;
export type TeamRole = (typeof roles)[number];
export type Role = TeamRole | "Founder";
export const modules = [
  "Overview",
  "Notifications",
  "CRM",
  "Clients",
  "Projects",
  "Invoices",
  "Finance",
  "Team",
  "Project summary",
] as const;
export type Area = (typeof modules)[number];
export const actions = ["View", "Create", "Edit", "Delete"] as const;
export type Action = (typeof actions)[number];
const read: Action[] = ["View"],
  write: Action[] = ["View", "Create", "Edit"];
const operational: Partial<Record<Area, Action[]>> = {
  Overview: read,
  Notifications: read,
  CRM: write,
  Clients: ["View", "Edit"],
  Projects: write,
  Invoices: ["View", "Create"],
  Finance: write,
  "Project summary": read,
};
const policy: Record<Role, Partial<Record<Area, Action[]>>> = {
  Founder: { ...operational, Clients: write, Team: [...actions] },
  Admin: operational,
  "Sales Manager": { CRM: write, Clients: read },
  "Project Manager": { Clients: read, Projects: write },
  Accountant: {
    "Project summary": read,
    Invoices: ["View", "Create"],
    Finance: write,
  },
  Employee: { "Project summary": read },
};
export function allows(role: Role, area: Area, action: Action = "View") {
  return policy[role]?.[area]?.includes(action) === true;
}
